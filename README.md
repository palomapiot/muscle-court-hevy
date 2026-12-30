# Muscle Court

Your neglected muscles take you to court, with your real Hevy log as evidence.

Independent companion app for Hevy. Not made or endorsed by Hevy.

| | | |
|---|---|---|
| ![](docs/1.png) | ![](docs/2.png) | ![](docs/3.png) |

[Watch the demo (1 minute, no sound)](docs/demo.mp4)

## What it does
The app reads your workouts and finds cases: a muscle without a direct set in four weeks, a chest that gets twice the sets of your back, the same dumbbell since March, an RPE 10 followed by more reps. You hear the evidence and choose a plea. A true defence can win: if bench press really did train your triceps, you walk free.

The sentence is a few sets of one exercise. Add it to your new routine, put in more exercises, sets and rest times if you like, and create the routine in Hevy when it is ready. Once you have trained that muscle, the case closes by itself. You can share each verdict as an image.

- Every number comes from your log. Fixed rules, no AI.
- "This one has a good reason" drops a case for eight weeks. The app never asks why.
- Studies guide which exercise the court suggests first. The expert witness links them under each verdict.
- The Gallery shows how 17 muscle groups, and your heart, feel about your past four weeks.

## Try it
You need [Node](https://nodejs.org) 22.13 or newer. There is nothing else to install.

```bash
npm start
```

Open http://localhost:4174 and choose **Try it with sample data**. No Hevy account is needed for that.

## Connect your Hevy account
1. Sign in at [developers.hevy.com/apps](https://developers.hevy.com/apps) and create an app.
2. Set the redirect address to `http://localhost:4174/oauth/callback`. If you host it, use your own https address.
3. Give it these permissions: `read-workout`, `read-exercise`, `modify-routine`.
4. Copy `.env.example` to `.env`. Fill in the Client ID and the secret, and set `BASE_URL` to `http://localhost:4174`. Never share that file.
5. Start it again, then press **Connect Hevy**:

```bash
npm start
```

If you host it, also set the webhook to `https://your-address/hevy-webhook`. [VERCEL.md](VERCEL.md) explains how to host it on Vercel, and [DEPLOY.md](DEPLOY.md) on your own computer.

## Subscriptions
Muscle Court is free. Check the current [developer terms](https://developers.hevy.com/terms) to see whether creating your own Hevy app needs Hevy Pro.

## Your data
Workouts are stored encrypted, without notes, descriptions or photos. The app cannot change a workout. It adds the routine you prepared only when you press the button. "Disconnect and delete my data" in Profile removes everything. More in the [privacy page](public/privacy.html).

## Feedback
Found a problem or have an idea? Open an issue in this repository. Please leave out private workout data.

## How it is built
- `public/court.js`: finds cases, judges pleas, checks sentences
- `public/routine.js` and `public/builder.js`: the routine editor and its limits
- `public/poster.js`: the image to share
- `public/lines.js`: the jokes
- `public/science.js`: the 23 papers, and what each one supports
- `public/art.js`: the characters, drawn in SVG
- `public/ui.js`, `server/`: shared parts for sign-in, sync, encrypted storage (SQLite, or Redis on Vercel) and sample data

Run the tests with `npm test`. They use a stand-in for Hevy, so they never touch a real account.

Bundled: Preact and htm (MIT, Apache 2.0), Figtree font (OFL). Their licences are in [licenses](licenses).
