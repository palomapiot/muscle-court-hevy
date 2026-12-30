# Put Muscle Court on Vercel

Allow about half an hour. Do the steps in order. Passwords, secrets and tokens go straight into the websites, never into a chat or into the code.

## 1. Put the code on GitHub
The folder is already a git repository with a first commit. You need a [GitHub](https://github.com/signup) account.

Sign in from the terminal. It opens your browser:

```bash
gh auth login --web --git-protocol https
```

Then, from inside this folder, create the public repository and upload the code:

```bash
gh repo create muscle-court --public --source . --push
```

`.env` and `data` stay on your computer, because `.gitignore` leaves them out.

## 2. Create the project
1. On [vercel.com/new](https://vercel.com/new), import the repository.
2. Framework preset: **Other**. Leave the build settings empty.
3. Press **Deploy**. The page will open, but the sample button cannot work until step 4.
4. Note your address, for example `https://muscle-court.vercel.app`.

## 3. Add the database
1. In the project, open **Storage** and create an **Upstash for Redis** database. The free plan is enough to start.
2. Choose Frankfurt if it is offered, because the app runs there too.
3. Connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you. Leave the prefix empty if it asks for one.

## 4. Add the settings
In **Settings, Environment Variables**, for Production:

| Name | Value |
|---|---|
| `BASE_URL` | your address, with https and without a slash at the end |
| `HEVY_CLIENT_ID` | from the Hevy portal |
| `HEVY_CLIENT_SECRET` | from the Hevy portal. Mark it as sensitive. |
| `DATA_KEY` | a new random key (below). Mark it as sensitive and keep a copy in your password manager. Without it, stored data cannot be read. |
| `CRON_SECRET` | another random key. It protects the daily check. |

Run this once for each random key:

```bash
openssl rand -hex 32
```

Then open **Deployments** and choose **Redeploy**. New settings only count after that.

## 5. Tell Hevy the address
In your app at [developers.hevy.com/apps](https://developers.hevy.com/apps):
- Redirect address: add `https://your-address/oauth/callback`
- Webhook: `https://your-address/hevy-webhook`

## 6. Check it
- [ ] Open the address in a private window, without being signed in to Vercel. If it asks for a Vercel login, change that in **Settings, Deployment Protection**.
- [ ] "Try it with sample data" opens the docket.
- [ ] "Connect Hevy" shows your own cases.
- [ ] "Add to new routine", then "Create routine", puts the routine in the Hevy app.
- [ ] `/privacy` shows your GitHub name and the link to the issues page.
- [ ] "Disconnect and delete my data" works. Then connect again.

If something fails, open **Logs** in the project. The app never writes tokens or workouts there.
