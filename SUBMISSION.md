# Submit Muscle Court to Hevy Labs

Entries close on 17 January 2027 at 08:59 Spanish time. Entries are judged as submitted, so send the form when everything works.

## Before the form
- [ ] The site is online ([VERCEL.md](VERCEL.md)) and tested with your own account
- [x] Your GitHub contact is on the privacy page
- [ ] The repository is public, without `.env` or `data`, and has Issues turned on for feedback
- [ ] You asked for review in the Hevy portal. Until Hevy approves it, only 10 accounts can connect.

## Copy these answers
**Form:** https://form.typeform.com/to/CEbSAyiA

**Project name:** Muscle Court

**One-line pitch (max 100 characters):**
Your neglected muscles take you to court, with your real Hevy log as evidence.

**What does it do, and who is it for?**
Muscle Court reads your Hevy log and puts you on trial. Calves you have not trained in 114 days, a chest that gets twice the sets of your back, an RPE 10 followed by more reps: each becomes a case with evidence from your own workouts. You choose a plea, and an honest one can win. If you are guilty, the sentence is a few sets for a routine you build in the app and send to Hevy. Training that muscle closes the case. Studies guide which exercise it suggests, with links. It is for Hevy users who skip things and can laugh about it.

**How does it use the Hevy API?**
People sign in with Hevy (OAuth). The app reads workouts and exercise templates to count sets per muscle, find imbalances and check later whether a sentence was served. It uses workout events to stay up to date and the workout.created webhook for new sessions. When the person confirms the routine they prepared, it creates that routine. It never changes a workout. Permissions: read-workout, read-exercise, modify-routine.

**Category:** Funniest

**New or existing project:** New, built for Hevy Labs

**Built with:** JavaScript, Node, Preact, Vercel, Upstash Redis

**Does it store user data?** Yes. Workouts are stored encrypted, without notes, descriptions or photos. Disconnecting deletes everything.

**Screenshots:** `docs/1.png` (the docket), `docs/2.png` (a verdict), `docs/3.png` (the gallery)

**Video (max 2 minutes):** `docs/demo.mp4`, 66 seconds, no sound, sample data only. If the form wants a link, upload it to YouTube as unlisted.

## Only you can fill in
- Your name, email, country and Hevy username
- The app name in the Hevy portal and its public Client ID (never the secret)
- The live link, and the privacy link: `https://your-address/privacy`
- The confirmations at the end
