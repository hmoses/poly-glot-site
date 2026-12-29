# Four-card Work media integration gate

This is a **staged source-only patch**, not a production release. It requires the complete actual browser capture for web source `1d52907516c8ac95d0b1e3a614a7ccf9fcd5bdce`. No prior/current native app demo is modified. Existing public product copy remains coming soon, no sign-in or AI request is promised. Old recordings remain marked historical.

After capture supervisor exits successfully, use the isolated site worktree and verify source, all 38 locales, sample-only disclosure and zero provider requests, exact complete manifest, SHA-256, PNG dimensions, MP4 dimensions/duration, per-locale receipts and source-frame references:

```
CAPTURE="$HOME/PolyGlotReleaseWork/ai-work-four-card-localized-web-capture-20261229/capture"
node scripts/import-four-card-work-media.cjs "$CAPTURE"
node scripts/import-four-card-work-media.cjs "$CAPTURE" --install
node scripts/build-localized-landings.cjs
node scripts/test-four-card-work-media.cjs
```

The importer verifies all files before switching the directory and keeps the previous version outside the site checkout; never stage the backup, raw WebM, per-locale receipts, logs or partial media. Only manifest-listed PNG/MP4 files enter public source. If a locale needs an extra screenshot for a long translated control range, homepage mobile replay includes it and the preview's eight-step guide presents the appropriate secondary screenshot for the current device. The video itself remains the same normal player, poster and Expand video pattern.

Then run the existing entire Pages gate and explicit actual playback/responsive browser suite against the exact new commit, including all 38 localized home/preview routes, EN/JA/RTL AR real media, 8-step guide plus continuation frames, old native/manual/live comparisons, chatbot/FAQ, localized navigation, static data, and generated source parity. No paid provider calls. Rebase optional growth patch only after this independent capture integration gate, preserve generated source and re-run affected checks. Do not publish until root approval and verified hosted checks.
