# BareTab

Chrome Web Store link:
[https://chromewebstore.google.com/detail/ciioaciipifkdjmehcknknhooadhfanb](https://chromewebstore.google.com/detail/ciioaciipifkdjmehcknknhooadhfanb)

Minimalist, local-first Chrome tab session manager with automatic crash recovery. No accounts, no tracking, no AI bloat, no tab limits.

## Why BareTab?
Most tab managers either lock basic features behind a 60-tab paywall, hijack your New Tab page, or lose your sessions when Chrome crashes. BareTab does one thing well: it saves and restores your tabs locally, fast.

## Screenshots

| Main Menu | Auto-Backups (Expanded) |
| :---: | :---: |
| <img src="screenshots/main_menu.png" width="300" alt="Main Menu"> | <img src="screenshots/auto_back_ups.png" width="300" alt="Auto-Backups"> |
| Clean dark-mode interface with saved sessions and crash recovery. | View up to 10 automatic local snapshots with one click. |

| Export JSON | Local Backup Files |
| :---: | :---: |
| <img src="screenshots/export.png" width="300" alt="Export JSON"> | <img src="screenshots/local_first.png" width="300" alt="Local Backup Files"> |
| Export all sessions and backups directly to your device. | Pure local `.json` files — no cloud, no account needed. |

| 2-Step Safe Delete (`Sure?`) | Empty State | Import JSON |
| :---: | :---: | :---: |
| <img src="screenshots/are_you_sure.png" width="240" alt="Safe Delete Confirmation"> | <img src="screenshots/lets_delete.png" width="240" alt="Empty Sessions"> | <img src="screenshots/imported_sessions.png" width="240" alt="Imported Sessions"> |
| Prevents accidental deletions without popups. | Clean state when sessions are cleared. | Restore from BareTab or Session Buddy backups. |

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
