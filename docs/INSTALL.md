# Installing Kids Home on the LG TV

Setup takes about 15 minutes the first time. Afterward, installing an update
is one command.

You need a computer (Windows, Mac or Linux) on the same home network as the TV.

## 1. Turn on Developer Mode on the TV

1. On your computer, create a free account at
   <https://webostv.developer.lge.com> (click **Sign In**, then **Create Account**).
2. On the TV, open the **LG Content Store**, search for **Developer Mode**, and
   install it.
3. Open **Developer Mode** on the TV and sign in with the LG developer account.
4. Turn **Dev Mode Status** on. The TV restarts.
5. Open Developer Mode again and turn **Key Server** on. Note the **IP address**
   it shows. Leave this screen open for step 3.

## 2. Install the tools on your computer

1. Install Node.js (the LTS version) from <https://nodejs.org>.
2. Get this repo onto your computer (`git clone`, or download the ZIP from GitHub).
3. In a terminal, in the repo folder:

   ```bash
   npm install
   ```

## 3. Connect your computer to the TV

```bash
npx ares-setup-device
```

Choose **add**, then answer:

| Question | Answer |
|---|---|
| Device name | `tv` (the npm scripts expect this name) |
| IP address | the IP shown in the Developer Mode app |
| Port | `9922` |
| SSH user | `prisoner` |
| Description, password | leave blank |

Then fetch the TV's key. When asked for a passphrase, type the 6-character
code shown in the Developer Mode app (it's case-sensitive):

```bash
npx ares-novacom --device tv --getkey
```

Check that it worked:

```bash
npx ares-device --device tv --system-info
```

## 4. Build and install

```bash
npm run package
npm run tv:install
npm run tv:launch
```

**Kids Home** now appears in the TV's app list. Use the TV's **Edit** mode on
the home bar to move it to the first spot.

## 5. Check the app IDs (important)

The app IDs in `kids-home/js/config.js` came from community lists, not from LG,
and **the PBS KIDS ID is missing entirely**. For each app:

1. Open the app on the TV normally (e.g. PBS KIDS).
2. On the computer, run `npm run tv:apps`. It prints the running apps' IDs.
3. Put the ID in `config.js`, then run `npm run package && npm run tv:install`.

If a tile is wrong, pressing it shows "Uh oh! … didn't open" along with the
ID it tried.

## 6. Lock everything else (LG app locks)

Kids Home only *shows* approved apps. The Home button still reaches everything
else, so lock the rest with LG's own parental controls:

1. **Settings → General → Safety** (on some firmware: **Settings → Safety**).
2. Turn **Safety** on and set a PIN. Use a different PIN from Kids Home's if
   you like.
3. **Application Locks**: lock every app *except* Kids Home, YouTube Kids,
   Disney+, PBS KIDS, Netflix and Spotify. Lock the **Web Browser**,
   **LG Channels**, **Apps / LG Content Store**, YouTube (the regular one) and
   **Developer Mode** as well.
4. Optional: **Input Locks** for HDMI inputs such as a game console.

Inside the approved apps:

- **Netflix:** create a **Kids profile** and set a **profile lock** on the adult
  profiles (done on netflix.com, under Profile & Parental Controls).
- **Disney+:** add a **Junior Mode** profile and a profile PIN on the adult ones.
- **YouTube Kids:** set the profile to **Preschool** (ages 4 and under) or
  **Approved content only** (the strictest option).
- **Spotify:** turn off **Allow explicit content** in the account’s
  settings. There's no Spotify Kids app on TVs.

## 7. Keep Developer Mode alive

Developer Mode switches itself off after about **50 hours**. When it does, Kids
Home stops opening. Pick one:

- **Manual:** open the Developer Mode app on the TV and press **Extend**
  every day or two.
- **Automatic:** run `scripts/keep-devmode-alive.sh` once a day from a computer
  that's always on. The setup notes are at the top of the script. It uses a
  community-documented method, not an official LG one, so it may break after an
  LG update.
- **Permanent:** publish Kids Home to the LG Content Store. That's free, but LG
  reviews every app and the listing is public. Or root the TV to install the
  Homebrew Channel, which only works on some firmware versions. Check yours at
  <https://cani.rootmy.tv>.

## Updating

Change anything, then:

```bash
npm run lint && npm run package && npm run tv:install
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `ares-install` can't connect | Make sure the TV is on and Developer Mode shows **Dev Mode Status: ON**; re-run `--getkey` if the TV's IP changed. Giving the TV a fixed IP in your router helps. |
| Kids Home icon is gone or won't open | Developer Mode expired. Turn it back on in the Developer Mode app, then reinstall. |
| A tile says it didn't open | Wrong or missing app ID; see step 5. |
| Something looks broken | `npm run tv:debug` opens Chrome DevTools connected to the app on the TV. |
