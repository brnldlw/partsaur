# Partsaur phone app (Expo)

A native shell around https://partsaur.com. The website does the work; the app adds:

- WebView with `PartsaurApp` in the user agent → the site's "app mode" hides plan prices, checkout and Boost
- Native camera / photo library for listing photos (bridged to the Sell page)
- Push notifications (Expo push service) for messages, Wanted matches, Just listed
- Native share sheet, pull-to-refresh, Android back button, offline screen
- Universal Links / App Links for partsaur.com pages and login emails

The website side of the bridge is `lib/native-app.ts`; message format is in `src/bridge.ts`.

## Commands (run inside `mobile/`)

```bash
npm install
npx tsc --noEmit                                   # typecheck
npx expo-doctor                                    # config check
npx eas-cli@latest build --profile preview --platform ios       # test build for your iPhone
npx eas-cli@latest build --profile preview --platform android   # test APK for Android
npx eas-cli@latest build --profile production --platform all    # store builds
npx eas-cli@latest submit --platform ios --latest
npx eas-cli@latest submit --platform android --latest
```

## Icons

`node mobile/scripts/make-icons.mjs` (from the repo root) regenerates everything in `assets/`.

## Files you add yourself (never generated)

- `google-services.json` — Firebase Android app config, needed for Android push. Safe to commit.
- `google-play-service-account.json` — Play Console upload key for `eas submit`. **Gitignored, never commit.**
