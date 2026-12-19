# Snicker

Private, end-to-end encrypted chat on a server you own.

Snicker is an Android messaging app built on one idea: your conversations shouldn't live on someone else's servers. You, or a friend, set up a small database (Supabase, Firebase, MongoDB, or a Raspberry Pi at home) and everyone joins it with a code. Every message, photo and video is encrypted on the phone before it leaves, so the server only ever stores data it can't read.

Version 0.15 is a beta. Expect a few rough edges, and if something seems off, say so in [Discussions](../../discussions).

[Download snicker.apk](../../releases/latest) · [Server setup page](setup-page/index.html) · [Discussions](../../discussions)

## What's new in 0.15

QR codes are easier to scan, especially from another phone's screen or a computer. The screen turns to full brightness while it shows a code, and the camera reads at a higher resolution, zooms in a little and focuses where you tap. There are also minor bug fixes.

Your server doesn't need updating. To update, install the new snicker.apk over the old one. Your account and chats stay as they are.

## New in 0.14

You can now use Snicker on your computer. Install [Solutions Hub](https://github.com/Project-Solutions-2026/Solutions-Hub) on Windows or Linux, choose Link phone, and scan the code it shows with Settings, Link to computer. Your accounts and chats move to the computer, over your Wi-Fi or over the internet through your own server. While it's linked the phone is paused, so only one device uses your account at a time. Disconnect from either side with one tap and everything comes back to the phone. If the computer is lost or stolen, Emergency disconnect on the phone gives your accounts new keys so the computer can't read anything new.

You can record voice notes up to 5 minutes long. They're cleaned of metadata and encrypted like photos, and stored only on the phones.

You can block someone. Their messages are dropped without being shown, in chats and in groups, and they aren't told. If someone's safety number changes, for example because they reinstalled Snicker, you now see a notice in the chat.

Server owners can shadow ban someone from their server. To that person the server just goes quiet: nothing they send reaches anyone, and nothing reaches them. They aren't told, and the owner can lift it any time. The ban list is signed by the owner, so nobody else can change it.

Your server doesn't need updating. The setup page and relay server work exactly as before.

To update, install the new snicker.apk over the old one. Your account and chats stay as they are. Earlier changes are listed under [Version history](#version-history).

## Who owns it

Nobody, apart from you. Snicker is free and public: anyone can download it from this page, and there's nothing to buy or sign up for. Your chats live on a server you or your friends run, encrypted so that even that server can't read them.

There's no Snicker company, no central server and no account with us. The app only talks to the server you choose, and once it's on your phone we have no way to change it or switch it off. There are no analytics, ads or trackers. Screenshots and screen recording are blocked inside the app, and its content is hidden in the recent apps view.

## Videos

Promo (2 min 17 s):

https://github.com/user-attachments/assets/54364686-51f5-4d53-88c4-f2930c3e4185

Full setup tutorial (4 min, recorded for 0.14). It covers downloading the app, getting the setup page, setting up Supabase, Firebase, MongoDB and a Raspberry Pi, the owner QR, joining more than one server, notifications, using Snicker on your computer, Emergency disconnect, voice notes, blocking and shadow bans:

https://github.com/user-attachments/assets/56265bbd-f893-47a6-86ce-1e4f13889def

Relay server setup for the Raspberry Pi and MongoDB options (2 min 34 s). It covers preparing the Pi, installing the relay, Cloudflare Tunnel, hosting with MongoDB Atlas and Render, updates, backups and troubleshooting. The written version is in [relay-server/README.md](relay-server/README.md).

https://github.com/user-attachments/assets/63368c16-dc4a-477c-9d3f-0e8e785be614

If you'd rather download them: [promo](media/snicker-promo.mp4?raw=true), [setup tutorial](media/snicker-setup-tutorial.mp4?raw=true), [relay setup](media/snicker-relay-setup.mp4?raw=true).

## Contents

- [Features](#features)
- [Download and install](#download-and-install)
- [Setting up a server](#setting-up-a-server)
- [Using Snicker](#using-snicker)
- [How the encryption works](#how-the-encryption-works)
- [How photos and videos are cleaned](#how-photos-and-videos-are-cleaned)
- [What the server can and can't see](#what-the-server-can-and-cant-see)
- [Known limitations](#known-limitations)
- [What's in this repository](#whats-in-this-repository)
- [Relay server reference](#relay-server-reference)
- [FAQ](#faq)
- [Support the project](#support-the-project)
- [Feedback](#feedback)
- [Version history](#version-history)

## Features

Messages, photos, videos and voice notes are end-to-end encrypted (P-256 ECDH and AES-256-GCM, signed with ECDSA). You don't need a phone number or email, just a username. Before a photo or video is sent, its metadata is removed: GPS location, phone model, dates, serial numbers and hidden thumbnails. Media is saved only on the phones, and everything Snicker stores on a phone is encrypted with a key kept in the Android Keystore. Cloud backup is turned off, so your chats are never copied to Google Drive.

You can check you're talking to the right person by comparing safety numbers, and you can set an app password that locks Snicker after a minute in the background. There are no calls, ads or trackers.

For chatting there are one-to-one and group chats, photos and videos up to 25 MB, voice notes up to 5 minutes, and self-destructing messages (1 hour up to a week, applied to everyone in the chat). You can delete a chat just for yourself, or for everyone, and block anyone you don't want to hear from.

Anyone can start a group. The person who creates it is the owner and can appoint moderators. Owners and moderators can add, remove and ban people, and only the owner can choose moderators or lift a ban. Groups can have invite codes with a QR code, valid for 7 days, which you can switch off at any time. Every change to a group is signed, and every phone checks it was made by someone allowed to make it.

Your account has its own QR code (tap your username in Settings) so people on your server can add you. Settings also shows whether your server is live or offline. You can join as many servers as you like and switch between them from the top of your chats, each with its own username. Snicker checks your servers in the background and shows a notification when a message arrives, and instant notifications are available through a UnifiedPush app such as ntfy. You can move to a new phone with a QR code and your password, bringing every server, contact, chat and photo with you, or wipe the phone and delete your accounts. You can also link your phone to [Solutions Hub](https://github.com/Project-Solutions-2026/Solutions-Hub) and use Snicker on your computer.

## Download and install

1. Download snicker.apk from the [latest release](../../releases/latest). It's under Assets at the bottom of the release.
2. Open it on your Android phone. If Android asks, allow your browser or file manager to install unknown apps.
3. Open Snicker and tap Join a server.

You need Android 8.0 or newer.

If you use [Obtainium](https://github.com/ImranR98/Obtainium), you can add this page's address (`https://github.com/Project-Solutions-2026/Snicker-App`) and it will tell you when a new version comes out. It never updates anything unless you choose to.

This beta is signed with a development key. A future version signed with a release key may need you to uninstall this one first. If you want to keep your chats when that happens, use Settings, then Move to a new phone, to carry them across.

## Setting up a server

Someone in your group needs to do this once. The [setup tutorial](#videos) walks through every option. Open the setup page (`setup-page/index.html` in this repo) straight from the file in a browser, or host it anywhere as a static page. Then:

1. Pick where your data will live.
2. Follow the steps shown for that option. The SQL, rules or commands you need are on the page, ready to copy.
3. Name your server, pick your own username, and press Test connection.
4. Scan the owner QR (it starts `SNKO-`) on your own phone first. It joins the server, signs you up with that username and makes you the owner. Keep this one to yourself.
5. Hand out the join code. You get a text code starting `SNK1-`, a QR code, and a button that saves the QR as a printable image. If you lose it, it's in your Settings under My server.

| Option | Cost | Time | Needs the relay server? | Notes |
|---|---|---|---|---|
| Supabase | Free tier | About 5 min | No | Recommended. Hosted Postgres with one SQL snippet to run |
| Firebase | Free tier | About 7 min | No | Google Cloud Firestore with one set of security rules to paste |
| MongoDB | Free tier (Atlas) | About 15 min | Yes | Phones can't safely talk to MongoDB directly, so the relay sits in between. [Guide](relay-server/README.md#option-b-mongodb-atlas--an-online-host) |
| Raspberry Pi | Your hardware | About 20 min | Yes | Data stays at home in a single SQLite file. Use Cloudflare Tunnel for HTTPS. [Guide](relay-server/README.md#option-a-raspberry-pi) |

Treat the join code like a house key. Anyone who has it can create an account on your server and message people there, though they still can't read anyone else's messages. To lock everyone out, change the key (a new Supabase publishable key, a new Firebase web app, or a new `SNICKER_TOKEN`) and hand out a new code.

## Using Snicker

### Joining

Tap Join a server, then paste the `SNK1-` code or tap Scan QR. If you set the server up, scan your owner QR instead and your username will already be filled in. Snicker connects and shows the server's name. Pick a username (3 to 20 letters, numbers or underscores) that isn't already taken on that server.

You can also set an app password. It locks the app and you'll need it to move to a new phone. If you forget it, it can't be recovered.

Each phone is its own identity, so a new phone means a new username unless you move your account across.

### More than one server

Tap the server name at the top of your chats. Your servers slide up, with any new messages on each. Tap one to switch, or tap Join another server and paste or scan its join code. You pick a new username for each server, and Snicker makes new keys for it, so nobody can tell it's the same phone. One app password covers all your servers.

To leave a server, switch to it and go to Settings, Your servers, Leave. That erases its chats, contacts and photos from your phone and leaves your other servers alone. You can also delete your account on it at the same time, which frees your username there.

### Notifications

Snicker checks all your servers in the background and shows a notification when a message arrives, saying which server it came from. Android shows a small "Checking for messages" notification while this is on, which you can hide by long-pressing it. You can turn background checking off in Settings, Notifications.

Notifications only say how many messages arrived and on which server, unless you turn on Show names and message text.

For messages that arrive straight away, install a UnifiedPush app such as ntfy and tap Turn on instant notifications in Settings. When someone messages you, their phone sends an empty wake-up through your push app. It has no text, names or sender in it, just a nudge to check your server. The ntfy server can see when a wake-up arrives, but nothing else, and you can run ntfy yourself if you'd rather.

Some phones, especially Xiaomi, Samsung and Huawei, stop apps in the background to save battery. If messages only arrive when you open Snicker, go to Settings, Notifications, open Snicker's battery and app settings, then allow Autostart and set Battery to No restrictions.

### Chatting

To add someone, go to the Contacts tab, tap Add contact and type their username, or tap the QR icon on the home screen and scan their code. Your own code is in Settings: tap your username and a QR code appears that anyone on your server can scan.

To send a photo or video, tap the photo button in a chat. Snicker removes the metadata, encrypts the file and sends it, showing "Stripping metadata & encrypting…" while it works.

The bottom of Settings shows whether your server is live or offline, checked every 10 seconds.

To make sure nobody is intercepting your chats, open a contact's info and compare the 30-digit safety number with what their phone shows under Settings, My safety number. If they match, you're talking directly to each other.

### Voice notes

Tap the microphone in a chat to start recording, then tap send, or cancel to throw it away. A voice note can be up to 5 minutes long. Like photos, it's cleaned of metadata and encrypted before it leaves the phone, and saved only on the phones. Snicker asks for the microphone the first time.

### Blocking

Open a contact's info and tap Block. Their messages are dropped without being shown, in one-to-one chats and in groups, and you can't message them. They aren't told. Tap Unblock any time to undo it.

If someone's safety number changes, the chat shows a notice. That's normal if they've reinstalled Snicker or moved to a new phone. If you weren't expecting it, check the number with them.

### Shadow banning (server owners)

If you set up the server, you can shadow ban someone from it. Open their contact info and tap Shadow ban from server. To them the server just goes quiet: nothing they send reaches anyone, and nothing reaches them. They aren't told. Everyone's Snicker follows a ban list signed by the owner, so nobody else can add to it or remove from it. Lift the ban from the same place.

### Using Snicker on your computer

Snicker works in [Solutions Hub](https://github.com/Project-Solutions-2026/Solutions-Hub), a free desktop app for Windows and Linux.

1. On the computer, open Solutions Hub, add Snicker from Home, and choose Link phone. Pick Over Wi-Fi if both are on the same network, or Via internet to go through your own server.
2. On the phone, go to Settings, Link to computer, and scan the code.

Your accounts, contacts and chats move to the computer, encrypted with a one-time key from the code. While it's linked, the phone is paused and shows who it's linked to, so only one device uses your account at a time. To come back, tap Disconnect on the phone with the hub open, or choose Disconnect phone in the hub. Everything comes back to the phone, including anything you sent from the computer.

If the computer is lost, stolen or broken, use Emergency disconnect on the phone. Your accounts get new keys on every server, so the computer can't read anything new. People you talk to will see that your safety number changed.

### Self-destructing messages

Tap the timer icon at the top of a chat and pick a time: 1 hour, 8 hours, 1 day or 1 week. The setting applies to everyone in the chat, and everyone sees a note when it changes. Your own messages start counting down when you send them. Messages you receive start counting down when you first open the chat, so nothing vanishes before you've seen it. When the time runs out, the message and any photo or video with it are deleted from the phone.

### Deleting chats

In a chat's menu, Delete chat for me removes it from your phone only. Delete chat for everyone removes it from your phone straight away and from everyone else's the next time their Snicker connects. In groups, only the owner can delete for everyone.

### Groups

Create a group from the Chats tab with New group, then name it and pick members. The creator is the owner, and the owner can make members moderators.

| | Owner | Moderator | Member |
|---|:-:|:-:|:-:|
| Chat, send media, leave | Yes | Yes | Yes |
| Add people, make invite codes | Yes | Yes | |
| Remove or ban members | Yes | Yes, except other moderators | |
| Make or remove moderators | Yes | | |
| Lift a ban | Yes | | |
| Delete the group chat for everyone | Yes | | |

Removing someone stops them receiving new messages, and anything they post is ignored. Their phone tells them they've been removed. Banning does the same, and they can't be added back unless the owner lifts the ban.

### Group invite codes

Owners and moderators can open a group's info and tap Invite with a code to get a QR code and a code to copy (it starts `SNKG-`). Anyone on the same server can tap the QR icon on the home screen and scan or paste it. Their phone sends an encrypted join request to whoever made the code, and that person's Snicker adds them the next time it's open. Codes last 7 days, banned people can't use them, and turning off invite codes stops every code for that group straight away.

### Moving to a new phone

1. Set an app password if you haven't already (Settings, App password).
2. On the old phone, go to Settings, Move to a new phone, Create transfer code. A QR code appears.
3. On the new phone, install Snicker, tap Move from my old phone, scan the code and enter your password.
4. Once your chats appear on the new phone, tap "Transfer done – wipe this phone" on the old one.

Every server on the phone comes across together. The transfer is encrypted with both a one-time secret in the QR code and your password, so neither one alone can unlock it. It sits on the server you're using only until the new phone collects it, then it's deleted. Up to 40 MB of photos and videos come across in total; anything beyond that stays on the old phone.

### The different codes

| Code | Starts with | What it's for |
|---|---|---|
| Join code | `SNK1-` | Gets a new person onto your server. Reusable. Made by the setup page and shown in the owner's Settings |
| Owner code | `SNKO-` | For the owner's own phone. Joins, signs up with the username from the setup page and makes you the owner. Keep it private |
| Contact code | `SNKU-` | Lets someone on your server add you. Tap your username in Settings |
| Group invite | `SNKG-` | Lets someone on the server join a group. Expires after 7 days |
| Transfer code | `SNKT-` | Moves your account to a new phone. One-off, and needs your password |
| Link code | `SNKL-` | Shown by Solutions Hub to link your phone to a computer. One-off |
| Disconnect code | `SNKD-` | Shown by Solutions Hub to give your chats back to the phone. One-off |

## How the encryption works

Every phone makes its own keys: two P-256 key pairs, one for encryption (ECDH) and one for signing (ECDSA). The private keys never leave the phone, except inside a password-protected transfer. The public keys are published to your server's directory so other people can find you.

Every message gets a fresh lock. For each recipient, the sender's phone creates a one-time key, combines it with the recipient's public key using ECDH, derives an AES key with HKDF-SHA256, and encrypts the message with AES-256-GCM. The sender signs the message, and who sent it is sealed inside the encryption.

The server only sees scrambled data addressed to a user ID. It can't read the content and can't tell who sent it. Only the recipient's phone can open it, and the signature proves who sent it and that it wasn't changed on the way. The copy on the server is then deleted.

Group messages are encrypted separately for each member. Contacts' keys are pinned the first time you talk, so if a tampered server later swapped a key, the signature checks would fail. Safety numbers let you confirm keys in person.

On the phone itself, your keys, messages, photos and videos are encrypted with a random 256-bit key, which is in turn wrapped by a key in the Android Keystore that can't be exported.

## How photos and videos are cleaned

An ordinary photo carries hidden details: where it was taken, which phone took it, when, the camera's serial number, and often a hidden preview of the original image. Videos carry similar information.

Voice notes are rewritten into a fresh audio file the same way, keeping only the sound.

Photos are decoded to raw pixels and redrawn as a brand-new JPEG, so nothing from the original file comes along. The rotation is applied to the pixels first so the picture stays the right way up, and large photos are resized to a maximum of 2048 px. Videos have their video and audio tracks copied into a fresh MP4, leaving the original's location, device, date and camera app behind. Only the rotation hint is kept so the video plays the right way round.

Everything is then encrypted with a one-time key before upload, sent in encrypted chunks, and saved only on the phones.

## What the server can and can't see

| The server can see | The server can't see |
|---|---|
| Usernames and public keys | Message text |
| That someone has encrypted items waiting | Who sent a message |
| The rough size and time of items | Photos, videos or their metadata |
| Encrypted transfer data, briefly | Group names, members or roles |
| | Your contacts |

Delivered messages are deleted from the server, and one-to-one media is deleted as soon as it's received. On the relay server, anything undelivered expires after 14 days. Supabase users can set up the same thing with the optional cron job on the setup page.

## Known limitations

These are the honest limits of 0.14:

- Without a UnifiedPush app, notifications rely on Snicker checking every 30 seconds in the background, which Android slows down when the phone is asleep. With the app open, the server you're on is checked every 3 seconds and your other servers every 5.
- When someone uses a group invite code, they're added the next time the person who made the code opens Snicker.
- Group media stays on the server, encrypted, until it expires, because there's no single moment when every member has downloaded it.
- Forward secrecy comes from per-message one-time keys on the sender's side. It isn't a full Signal-style double ratchet.
- Delete for everyone relies on everyone's Snicker following the instruction. It can't erase something someone has already captured outside the app, like a photo of their screen.
- One phone per account. If two phones share an account, they compete for incoming messages.
- Videos are limited to 25 MB and voice notes to 5 minutes.
- Blocking and shadow bans work because everyone's Snicker follows them. Someone using a modified app could still try to send things; their messages are just never shown.
- Linking to a computer moves up to 40 MB of your newest photos, videos and voice notes. Older media stays on the phone.
- It's a beta and hasn't had an independent security audit.

## What's in this repository

| Path | What it is |
|---|---|
| `README.md` | This file |
| `setup-page/index.html` | The server setup page, a single HTML file that runs entirely in your browser |
| `relay-server/` | The small Node.js mailbox server used by the Raspberry Pi and MongoDB options, with its own [setup guide](relay-server/README.md) |
| `media/` | The promo, setup tutorial and relay setup videos |
| [Releases](../../releases) | snicker.apk, the Android app |

## Relay server reference

The relay is a single Node.js file. For the Raspberry Pi (SQLite) option it has no dependencies to install. Full setup, updates, backups and troubleshooting are in [relay-server/README.md](relay-server/README.md). The short version:

```bash
cd relay-server

# Raspberry Pi / SQLite (Node 22.13+, Node 24 LTS recommended)
SNICKER_TOKEN=<key from the setup page> node server.js

# MongoDB
npm install
STORE=mongo MONGODB_URI='mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net' SNICKER_TOKEN=<key> node server.js
```

| Variable | Default | Meaning |
|---|---|---|
| `SNICKER_TOKEN` | (required) | Shared server key from the join code, at least 24 characters |
| `PORT` | `8787` | Port to listen on |
| `HOST` | `0.0.0.0` | Interface to bind |
| `STORE` | `sqlite` | `sqlite` or `mongo` |
| `SQLITE_PATH` | `./data/snicker.db` | Where the SQLite file lives |
| `MONGODB_URI` | | MongoDB connection string |
| `MONGODB_DB` | `snicker` | MongoDB database name |
| `EXPIRE_DAYS` | `14` | Undelivered messages and media are deleted after this many days |

`snicker-relay.service` is a ready-made systemd unit for starting it on a Pi at boot. To reach it from outside your home, use Cloudflare Tunnel, which gives you HTTPS without port forwarding and hides your home IP. The setup page has the commands.

Every endpoint except `/health` needs `Authorization: Bearer <SNICKER_TOKEN>`:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Liveness check |
| `PUT` | `/v1/items/:col/:id` | Store an item `{owner, ts, data}` |
| `GET` | `/v1/items/:col/:id` | Fetch one item |
| `GET` | `/v1/items/:col?owner=…` | List items for an owner |
| `DELETE` | `/v1/items/:col/:id` | Delete an item |

The collections are `users`, `inbox` and `blobs`. Request bodies are limited to about 1.2 MB, and the token is compared in constant time.

## FAQ

**Can the person running the server read my messages?**
No. They can see usernames, public keys, and that encrypted items exist. Message content, senders, photos and videos are all end-to-end encrypted.

**What happens if I forget my app password?**
It can't be recovered. You can erase Snicker from the lock screen and start again with a new username.

**Can I use Snicker on an iPhone?**
Not yet. It's Android only for now.

**Why are there no voice or video calls?**
That's deliberate. Snicker is text, photos, videos and voice notes only.

**Can I use Snicker on my computer?**
Yes, with [Solutions Hub](https://github.com/Project-Solutions-2026/Solutions-Hub) for Windows and Linux. You link your phone to it, and the phone is paused until you disconnect.

**Can people on different servers talk to each other?**
No. Each server is its own private network, so everyone you want to talk to needs to join the same one. You can join as many servers as you like and switch between them, though.

**Does Snicker use Google to send notifications?**
No. It checks your servers itself, and the optional instant notifications go through a UnifiedPush app such as ntfy, which you can host yourself.

**Is it free?**
Yes. Download the APK from Releases and it's yours. The setup page and relay server are in this repository for anyone to use.

**I set up the server and lost the join code. What now?**
If you signed up with your owner QR, go to Settings, My server, Show join code & QR, where you can copy it, share it, or let people scan it from your screen. If you set up on an older version, scan your owner QR from the setup page with the Scan a code button on the home screen first.

**Who controls Snicker?**
Nobody. There's no company or central server behind it. Each group runs its own server and the app only talks to that. Once you've downloaded it, it's yours.

**Can people screenshot my chats?**
Not inside Snicker, which blocks screenshots and screen recording. Nothing can stop someone photographing their screen with another device, so only chat with people you trust.

## Support the project

Snicker is free, with no ads, no tracking and no account. If you'd like to help keep it going, you can [donate in Bitcoin](https://github.com/Project-Solutions-2026/.github/blob/main/DONATE.md), or use the Sponsor button at the top of this page. It's always optional, and nothing in the app is locked behind paying.

## Feedback

Questions, ideas and bug reports go in [Discussions](../../discussions), which has sections for ideas, FAQ and bug reports. If you're reporting a bug, it helps to include your Android version and phone model, which kind of server you use, and what you did, what you expected and what actually happened.

Please never post your join code, server keys or transfer codes publicly.

## Version history

**A note on this repository:** this repository was started fresh in December 2026 to clean up its history. Older releases are no longer available here, and the newest version includes everything listed below.

### 0.15 (beta)
- QR codes are easier to scan from another phone's screen or a computer: full brightness while a code is shown, a sharper camera picture, a little zoom, and tap to focus.
- Minor bug fixes.

### 0.14 (beta)

- Link your phone to Solutions Hub and use Snicker on your computer, over Wi-Fi or the internet. The phone is paused while linked.
- Disconnect with one tap from the phone or the computer, and Emergency disconnect if the computer is lost.
- Voice notes up to 5 minutes, cleaned and encrypted.
- Block people, and see a notice when someone's safety number changes.
- Server owners can shadow ban people from their server.

### 0.13 (beta)

- Join more than one server and switch between them from the top of your chats. Each server has its own username, keys, contacts and chats.
- Background checking and notifications that say which server a message came from. Names and text are hidden unless you turn them on.
- Optional instant notifications through a UnifiedPush app such as ntfy.
- Settings has a Your servers section, with switching, joining and leaving a server.
- Moving to a new phone brings every server across.
- Disappearing messages start at 1 hour.

### 0.12 (beta)
- The setup page lets you pick your username and gives you an owner QR that signs you up as the server owner in one scan.
- The owner's Settings has a My server section with the join code and QR, and options to copy, share or save it.
- Click a QR code on the setup page to open it full size.
- Owner status comes with you when you move your account to a new phone.

### 0.1.1 (beta)
- The Settings footer no longer says "open source". Snicker is a free, public app.

### 0.1 (beta)
- Snicker is a free, public app: nobody owns it, nobody controls it once it's downloaded, and screenshots are blocked inside the app.
- Tap your username in Settings to show your own QR code so people on your server can add you.
- The QR scanner on the home screen handles contact codes as well as group invites.
- Settings shows whether your server is live or offline.
- Settings and the join screen no longer show which database your server uses.
- Fixed the Raspberry Pi Cloudflare Tunnel steps on the setup page.

### 0.09 (beta), the first public test release
- End-to-end encrypted one-to-one and group chats.
- Supabase, Firebase, MongoDB and Raspberry Pi servers, with a setup page that makes join codes and QR codes.
- Photo and video metadata removal, with media stored only on phones.
- Self-destructing messages and delete chat for everyone.
- Group owners and moderators, with remove, ban and lift ban.
- Group invite codes with QR.
- Moving to a new phone with a QR code and password.
- App password lock, screenshot blocking and encrypted storage on the phone.
