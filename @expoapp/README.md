# Neup News Expo app

An Expo Router news management client styled with the locally available NeupEstate Expo design tokens and setup conventions.

## Start

1. Install dependencies from this directory: `cd @expoapp && npm install`.
2. Set `EXPO_PUBLIC_NEWS_API_URL` to the deployed Neup.News origin (see `.env.example`).
3. Run `npm start`, then choose a simulator or device in Expo.

The Expo `setup.sh` installs the standard Neup `expo.core`, `expo.components`, `expo.logica`, and `expo.auth` modules under this app's `@neup` folder and runs auth route setup. It needs GitHub network access the first time it runs.

## News API

The app uses `GET /bridge/api/v1/manage/news?status=draft|published&limit=30&offset=0` for the management feed, plus the existing `POST /bridge/api/v1/news` and `PUT`/`DELETE /bridge/api/v1/news/:id` routes. Feed responses use `{ success, result }` or `{ success, error }`. Existing write routes are retained for compatibility.

The app presents create/publish/draft/delete controls. Existing edit support is available through the API client; a dedicated edit screen can be added without changing the server contract.
