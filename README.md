# BareTab

Minimalist, local-first Chrome tab session manager with automatic crash recovery. No accounts, no tracking, no AI bloat, no tab limits.

## Why BareTab?
Most tab managers either lock basic features behind a 60-tab paywall, hijack your New Tab page, or lose your sessions when Chrome crashes. BareTab does one thing well: it saves and restores your tabs locally, fast.

## Features
- **One-Click Sessions:** Save your current window with a name and reopen it anytime.
- **Automatic Crash Recovery:** Silently takes a local snapshot every 10 minutes (only when your tabs actually change) and keeps the last 10 backups.
- **Safe Delete:** 2-step confirmation (`✕` → `Sure?`) to prevent accidental deletions.
- **JSON Export & Import:** Back up your sessions to a local `.json` file or migrate directly from **Session Buddy** JSON backups.
- **100% Local & Private:** Zero external servers, zero analytics, zero login. Everything stays in `chrome.storage.local`.
- **Auto Dark Mode:** Adapts automatically to your system theme.

## Permissions Explained
- `tabs`: Required solely to read open tab URLs when saving sessions/auto-backups and to reopen them.
- `storage`: Stores your sessions and auto-backups locally on your device.
- `alarms`: Triggers periodic 10-minute auto-backups in the background.

## License
MIT
