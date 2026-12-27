# Ordinals Wrapped 2026

A year-in-review for Bitcoin Ordinals collectors. Enter a public Taproot address to turn confirmed 2026 activity and current inscription holdings into a shareable visual recap. No wallet connection or signing required. The background fields and collector stamps are drawn locally with Canvas.

[Live app](https://www.ordinalswrapped.com/) | [Try the example](https://www.ordinalswrapped.com/?example=1)

## Run

Requires Node.js 20+; no npm dependencies are required.

```sh
npm run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Enter a mainnet Taproot address to retrieve live confirmed activity. An in-app example lets you see the inscription and collector chapters without supplying an address.

The Node server uses mempool.space for 2026 activity. The built-in example and public Bitcoin activity lookup do not require API keys. For richer inscription holdings, copy `.env.example` to `.env` and set your own optional `XVERSE_API_KEY`, `ORDISCAN_API_KEY` or `UNISAT_API_KEY`. Never commit credentials. The public address is sent to the configured blockchain data providers for the lookup and is omitted from generated PNGs and share links.

The recap uses UTC, includes up to the most recent 1,000 confirmed transactions, and labels incomplete history. Fees count the full network fee of each transaction that spent from the address. Holdings are current snapshots.

The share dialog downloads or copies a 1080 × 1920 PNG. Desktop supports keyboard arrows and Escape. Mobile supports horizontal swipes, progress buttons, and explicit navigation. Automatic chapter playback is optional, and reduced-motion preferences disable the moving backgrounds, reveals, and count-ups.

## Source release

This source-only edition excludes the production soundtrack and analytics tracking. It runs without a music file and never sends analytics to the production account. The included Archivo and Space Grotesk fonts retain their respective SIL Open Font License notices in `public/assets/`.

## License

Project source code is MIT-licensed. Bundled fonts have their own SIL Open Font License notices.
