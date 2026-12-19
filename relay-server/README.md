# Snicker relay server

The relay is a small front door for the Raspberry Pi and MongoDB server options. Supabase and Firebase don't need it, so if you're using either of those you can skip this folder. There's also a [video version](#video) of this guide.

## Contents
- [What it is and why it's needed](#what-it-is-and-why-its-needed)
- [Video](#video)
- [Option A: Raspberry Pi (from a blank SD card)](#option-a-raspberry-pi)
- [Option B: MongoDB Atlas + an online host](#option-b-mongodb-atlas--an-online-host)
- [Updating the relay](#updating-the-relay)
- [Backups](#backups)
- [Troubleshooting](#troubleshooting)
- [Settings reference](#settings-reference)
- [API reference](#api-reference)
- [What's in this folder](#whats-in-this-folder)

## What it is and why it's needed

```
 Phones  ──HTTPS──▶  Snicker relay  ──▶  SQLite file (Pi)  or  MongoDB
          (server key)
```

Supabase and Firebase come with a safe, built-in web address that phones can use. A Raspberry Pi is just a computer and MongoDB is just a database, and letting phones talk to MongoDB directly would mean putting your database password in every copy of the app. So the relay sits in between. Phones talk to the relay, and only the relay talks to the database.

It only lets in phones that know your server key (the `SNICKER_TOKEN`, which ends up inside your join code), and it only allows what Snicker needs: storing, fetching, listing and deleting items in three collections (`users`, `inbox` and `blobs`). Undelivered messages and media are deleted after 14 days. Like every Snicker server, it only ever sees usernames, public keys and end-to-end encrypted data, so it can't read anyone's messages.

## Video

The relay setup video is in the [main README](../README.md#videos), or you can [download it](../media/snicker-relay-setup.mp4?raw=true).

## Option A: Raspberry Pi

You'll need a Raspberry Pi 3, 4 or 5 (or any Linux computer that stays on), a microSD card of 16 GB or more, and a network cable or Wi-Fi. It takes about 20 minutes.

### 1. Prepare the Pi
1. On your computer, install [Raspberry Pi Imager](https://www.raspberrypi.com/software/).
2. Choose your Pi model, Raspberry Pi OS Lite (64-bit), and your SD card.
3. Click Edit settings before writing: set a username and password, your Wi-Fi (if not using a cable), and on the Services tab tick Enable SSH.
4. Write the card, put it in the Pi, power it on, and wait a couple of minutes.

### 2. Connect to it
From your computer's terminal (PowerShell on Windows works too):
```bash
ssh YOUR_USERNAME@raspberrypi.local
```
(Use the hostname you chose in Imager, or the Pi's IP address from your router.)

### 3. Install Node.js 24 and git
```bash
sudo apt-get update && sudo apt-get install -y git
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs
node --version      # should print v24.x
```

### 4. Get the relay
```bash
git clone https://github.com/Project-Solutions-2026/Snicker-App.git
cp -r Snicker-App/relay-server ~/snicker-relay
cd ~/snicker-relay
```

### 5. Create your server key
Either press Generate server key on the setup page and copy it, or make one here:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```
Save it into a private settings file (replace `YOUR_KEY`):
```bash
echo "SNICKER_TOKEN=YOUR_KEY" > .env
chmod 600 .env
```
Treat this key like a password. Anyone with your join code has it, so only give the join code to people you want on your server.

### 6. Start it automatically at boot
The included service file assumes the user `pi`. This line adjusts it for your username:
```bash
sed -i "s#/home/pi#$HOME#g; s#User=pi#User=$USER#" snicker-relay.service
sudo cp snicker-relay.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now snicker-relay
```
Check it's running:
```bash
curl http://localhost:8787/health
# {"ok":true,"app":"snicker-relay"}
journalctl -u snicker-relay -f     # live log (Ctrl+C to exit)
```

### 7. Make it reachable from anywhere (Cloudflare Tunnel)
Phones need to reach the Pi when they're not on your Wi-Fi. A free Cloudflare Tunnel gives you a secure `https://` address without opening ports on your router, and hides your home IP.

For a quick test, with no account and a temporary address:
```bash
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64.deb
sudo dpkg -i cloudflared.deb
cloudflared tunnel --url http://localhost:8787
```
It prints an address like `https://something-random.trycloudflare.com`. That's fine for trying things out, but it changes every time, which breaks join codes.

For a permanent address (recommended), you need a domain on a free Cloudflare account:
1. In the Cloudflare dashboard go to Zero Trust → Networks → Tunnels → Create a tunnel (type *Cloudflared*), and name it `snicker`.
2. Choose Debian / arm64. Cloudflare shows a command starting with `sudo cloudflared service install …`. Run it on the Pi (after installing `cloudflared` as above).
3. Add a public hostname, such as `chat.yourdomain.com`, with service HTTP → `localhost:8787`.
4. Test it from your computer: `https://chat.yourdomain.com/health`

Tailscale Funnel works too. Port-forwarding plain HTTP on your router also works, but I wouldn't, because your server key would travel unencrypted.

### 8. Get your join code
Open the setup page (`setup-page/index.html`), choose Raspberry Pi, and enter:
- Public URL of your Pi: `https://chat.yourdomain.com`
- Server key: your `SNICKER_TOKEN`

Press Test connection, then copy the join code or download the QR. That's it.

## Option B: MongoDB Atlas + an online host

Use this if you'd rather not run hardware at home. The relay runs on a hosting service and stores data in MongoDB Atlas (free tier). About 15 minutes.

### 1. Create the database (MongoDB Atlas)
1. Sign up at [cloud.mongodb.com](https://cloud.mongodb.com) and create a free (M0) cluster.
2. Database Access → Add New Database User: choose a username and a strong password. Give it *Read and write to any database*.
3. Network Access → Add IP Address: allow the IP address of wherever the relay will run. Most free hosts (like Render) don't have a fixed IP, so you'll need Allow access from anywhere (`0.0.0.0/0`). Your database is then protected only by the strong password, so make it a long random one.
4. Connect → Drivers: copy the connection string, which looks like
   `mongodb+srv://USER:<password>@cluster0.abcde.mongodb.net/`, and put your password in place of `<password>`.

### 2. Host the relay (example: Render)
Any service that runs Node.js works (Render, Railway, Fly.io, a small VPS…). Here's Render:

1. Sign in at [render.com](https://render.com) and choose New → Web Service.
2. Connect a GitHub repo containing Snicker (fork this repo first, or use *Public Git repository* with `https://github.com/Project-Solutions-2026/Snicker-App`).
3. Settings:

   | Field | Value |
   |---|---|
   | Root Directory | `relay-server` |
   | Runtime | Node |
   | Build Command | `npm install` |
   | Start Command | `node server.js` |

4. Add these environment variables:

   | Key | Value |
   |---|---|
   | `STORE` | `mongo` |
   | `MONGODB_URI` | your Atlas connection string |
   | `SNICKER_TOKEN` | your server key (generate one on the setup page) |

5. Create the service. Render gives you an address like `https://snicker-relay.onrender.com`. Check `https://snicker-relay.onrender.com/health` shows `{"ok":true,...}`.

Free instances go to sleep when they've been idle for a while. The first request after that can take up to a minute, so messages may seem slow at first. A paid instance stays awake.

### 3. Get your join code
On the setup page choose MongoDB, enter the relay URL and server key, press Test connection, and share the code.

### Running the MongoDB relay yourself instead
On any machine with Node.js 22.13+:
```bash
cd relay-server
npm install
STORE=mongo MONGODB_URI='mongodb+srv://…' SNICKER_TOKEN='your-key' node server.js
```
Then make it reachable over HTTPS (for example with a Cloudflare Tunnel, as in Option A, step 7).

## Updating the relay

On a Raspberry Pi:
```bash
cd ~/Snicker-App && git pull
cp relay-server/server.js relay-server/package.json ~/snicker-relay/
sudo systemctl restart snicker-relay
```
Your `.env` key and `data/` folder are left untouched.

On Render, it redeploys automatically when the connected repo changes, or you can press Manual Deploy.

## Backups

- On a Raspberry Pi everything is in one file, `~/snicker-relay/data/snicker.db` (plus `-wal`/`-shm` files while running). To back up, stop the relay briefly and copy the folder:
  ```bash
  sudo systemctl stop snicker-relay
  cp -r ~/snicker-relay/data ~/snicker-backup-$(date +%F)
  sudo systemctl start snicker-relay
  ```
- With MongoDB Atlas, use Atlas's own backup options.

The server only holds public keys and encrypted messages that haven't been delivered yet. Chats live on the phones, so if you lose the server people need to join a new one, but nobody loses their chat history.

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Setup page says "couldn't reach the server" | The URL is wrong, the tunnel isn't running, or the relay is down. Open `YOUR_URL/health` in a browser. If that fails on the Pi itself, run `curl http://localhost:8787/health`. |
| "the relay rejected the server key" / HTTP 401 | The key on the setup page doesn't match `SNICKER_TOKEN`. On a Pi, check `cat ~/snicker-relay/.env`, then restart with `sudo systemctl restart snicker-relay`. |
| Relay exits with "no built-in SQLite" | Node is too old. Install Node 24 (step 3). |
| Relay exits with "SNICKER_TOKEN must be set" | `.env` is missing or the key is shorter than 24 characters. |
| "Run npm install" with `STORE=mongo` | The MongoDB driver isn't installed. Run `npm install` in the relay folder (on Render, set the Build Command to `npm install`). |
| MongoDB connection timeout | Atlas Network Access doesn't allow the relay's IP. Add it (or `0.0.0.0/0` for hosts without a fixed IP). |
| Join code stopped working after a Pi restart | You used a temporary `trycloudflare.com` address. Set up a permanent tunnel (step 7). |
| See what the relay is doing | Pi: `journalctl -u snicker-relay -f` · Render: the service's Logs tab |

## Settings reference

Set these as environment variables (on a Pi, put them in `~/snicker-relay/.env`, one per line):

| Variable | Default | Meaning |
|---|---|---|
| `SNICKER_TOKEN` | *(required)* | Server key, at least 24 characters. Goes into the join code |
| `PORT` | `8787` | Port to listen on (hosts like Render set this for you) |
| `HOST` | `0.0.0.0` | Network interface to listen on |
| `STORE` | `sqlite` | `sqlite` (single file, good for a Pi) or `mongo` |
| `SQLITE_PATH` | `./data/snicker.db` | Where the SQLite file lives |
| `MONGODB_URI` | | MongoDB connection string (`STORE=mongo`) |
| `MONGODB_DB` | `snicker` | MongoDB database name |
| `EXPIRE_DAYS` | `14` | Undelivered messages and media are deleted after this many days |

You need Node.js 22.13 or newer (Node 24 LTS is recommended). SQLite mode has no dependencies, and MongoDB mode needs `npm install`.

## API reference

Everything except `/health` requires `Authorization: Bearer <SNICKER_TOKEN>`. Responses are JSON with CORS enabled, so the setup page can test the connection.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Liveness check, no key needed |
| `PUT` | `/v1/items/:col/:id` | Store an item. Body `{ "owner", "ts", "data" }` |
| `GET` | `/v1/items/:col/:id` | Fetch one item (404 if missing) |
| `GET` | `/v1/items/:col?owner=…` | List up to 500 items for an owner, oldest first |
| `DELETE` | `/v1/items/:col/:id` | Delete an item |

- `col` must be `users`, `inbox` or `blobs`. IDs and owners are limited to `A-Z a-z 0-9 . _ -` (max 100 characters).
- Request bodies are capped at about 1.5 MB, and `data` at 1.2 MB.
- The key is compared in constant time.

## What's in this folder

| File | What it is |
|---|---|
| `server.js` | The relay itself: one file, about 200 lines, no dependencies for SQLite |
| `package.json` | Project info, plus the optional `mongodb` driver for MongoDB mode |
| `snicker-relay.service` | systemd unit so the relay starts at boot on a Pi |
| `README.md` | This guide |

Questions or problems? Ask in [Discussions](../../../discussions), and please never post your server key or join code publicly.
