# Run Muscle Court on your own computer, safely

## The idea
Your computer calls out to Cloudflare and keeps that line open. Visitors talk to Cloudflare, never to your home address. **You open no port on your router.** If a guide tells you to forward a port, stop: you do not need it.

The app runs in a container with a read-only system, no privileges, limited memory, and no view of your files.

## What this does and does not protect
- It hides your home address, and there is nothing at home to scan or connect to.
- A bug in the app could still be attacked through the website. The container limits the damage, but no setup is risk free.
- A container can still reach other devices at home. Put this computer on your router's **guest network** so it cannot.
- Cloudflare handles the encryption for visitors, so it can technically see the traffic. The privacy page says so.

If you want no risk at home at all, rent a small server. The same steps work there.

## Prepare the computer
1. Use one without personal files, passwords or a signed-in browser. A clean install is best.
2. Turn on automatic updates and disk encryption, and give it a password you use nowhere else.
3. Turn off remote desktop, file sharing and SSH unless you need them.
4. Connect it to the guest network. Stop it from going to sleep.
5. Install [Docker](https://docs.docker.com/get-started/get-docker/).

## Set it up
You need a domain on Cloudflare (the free plan is enough).

1. In Cloudflare, turn on two-step sign-in. Whoever has that account controls the site.
2. In Cloudflare's Zero Trust pages, create a tunnel. Copy its token. Add a public hostname, such as `muscle-court.yourdomain.com`, that points to `http://app:4174`.
3. In the Hevy developer portal, create the app. The addresses and permissions are in [README.md](README.md).
4. Copy this folder to the computer. Copy `.env.example` to `.env` and fill it in. Never share that file.
5. Start it:

```bash
docker compose up -d --build
```

6. Open your address. Then connect your own Hevy account.

## Keep it safe
- Once a month, update everything:

```bash
docker compose build --pull && docker compose pull tunnel && docker compose up -d
```

- Keep a copy of `DATA_KEY` in your password manager. Without it, the database cannot be read.
- To take the site offline at once:

```bash
docker compose down
```

- If something looks wrong: take it offline, make a new client secret in the Hevy portal, and make a new tunnel token in Cloudflare.
