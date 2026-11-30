# When is Baro?

A Windows 95–style web app that tells you when **Baro Ki'Teer**, Warframe's Void Trader, arrives next, which relay he's going to, and when he leaves.

**Live site:** https://whenbaro.jallison.co.uk

> This site is not affiliated with Digital Extremes.

## Features

- **Baro Bot messenger.** Click "WHEN BARO" in the chat window and the bot replies with Baro's next (or current) relay, arrival date and departure time.
- **Times in your locale.** Dates and times use your browser's language settings and update if you change them.
- **Arrival notifications.** Turn on browser notifications under *Start → My Profile* and you'll get one when Baro arrives (the tab has to stay open).
- **Retro desktop.** Built with [react95](https://react95.io/). Windows can be dragged and resized, and there's a Start menu and a taskbar clock.
- **Themes.** Pick from nine react95 themes: Original, Eggplant, Pamela Anderson, Counter Strike, Maple, Matrix, Vapor Teal, Vistaesque Midnight and Too Sexy.
- **Saved settings.** Your username, theme and notification preference are stored in `localStorage`.
- **Cached data.** Baro's schedule is cached in `localStorage` until he departs, so the API isn't called again on every visit.
- **Installable.** Ships a web app manifest so it can be installed as a PWA.

## Tech stack

- [React 19](https://react.dev/) + TypeScript
- [Vite](https://vite.dev/)
- [react95](https://react95.io/) + [styled-components](https://styled-components.com/)
- [react-rnd](https://github.com/bokuweb/react-rnd) for draggable, resizable windows
- [usehooks-ts](https://usehooks-ts.com/) for persisted settings
- Hosted on [Cloudflare](https://www.cloudflare.com)

## Getting started

### Prerequisites

- Node.js (a current LTS release)
- npm

### Install

```bash
git clone https://github.com/JohnAllis0n/when-is-baro.git
cd when-is-baro
npm install
```

### Configure

Create a `.env` file in the project root with the URL of the API that serves Baro's schedule:

```env
VITE_API_ENDPOINT=https://your-api.example.com/baro
```

The endpoint must return JSON in this shape:

```json
{
  "relay": "Strata Relay",
  "arrival": "2026-12-04T13:00:00Z",
  "departure": "2026-12-06T13:00:00Z"
}
```

`arrival` and `departure` must be date strings that JavaScript's `Date` can parse (ISO 8601 recommended).

### Scripts

| Command           | Description                                       |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server with hot reload         |
| `npm run build`   | Type-check and build for production into `dist/`  |
| `npm run preview` | Serve the production build locally                |
| `npm run lint`    | Run ESLint                                        |

## Project structure

```
src/
├── App.tsx                 # Desktop, taskbar, Start menu, notifications
├── components/
│   ├── Chatbot.tsx         # "Baro Bot" messenger window
│   ├── Profile.tsx         # Username, notification and theme settings
│   ├── Clock.tsx           # Taskbar clock
│   └── messages/           # Canned chat replies
├── data/
│   ├── Themes.ts           # Available react95 themes
│   ├── SettingsData.ts     # Settings shape and defaults
│   └── TennoConRelay.ts    # Optional TennoCon Relay event config
├── hooks/
│   ├── BaroHook.ts         # Fetches and caches Baro data
│   ├── LocaleHook.ts       # Tracks the browser locale
│   └── SettingsHook.ts     # Settings persisted in localStorage
└── interfaces/             # Shared TypeScript types
```

### TennoCon Relay

During TennoCon, Baro also appears at the TennoCon Relay. To announce it, set the dates in `src/data/TennoConRelay.ts` and set `ShowTennoConRelay` to `true`. Baro Bot will then include the TennoCon Relay schedule in its replies.

## Related

- [Void Trader Observer](https://voidtrader.observer/), another project by the same author.

## License

Licensed under the [Apache License 2.0](LICENSE).

Warframe and Baro Ki'Teer are trademarks of Digital Extremes Ltd. This project is a fan-made tool and is not endorsed by or affiliated with Digital Extremes.
