# Privacy

ttime makes no network calls. It has no account, no analytics, no crash reporting and no update
check.

What it stores, all on your Mac:

- **Your vault:** the folder you picked, with your clients, projects, entries and a changelog of
  every change. You decide whether it is synced (git, iCloud Drive, Syncthing) or not.
- **`~/.config/ttime`:** which vault to open, app preferences and short-lived lock folders.
- **Logs:** `~/Library/Logs/io.github.sandut.ttime`. Descriptions, notes and client names are only
  written at debug level, which is off by default.

When you connect an AI client through the MCP server, that client reads and changes your vault on
your request, and what it sends to its own servers is governed by that client's privacy policy.

Optional features ship as extensions built into the app. Every extension is off until you turn it
on in Settings > Extensions, and Settings shows what each one may access. The planned activity
extension, which suggests entries from the apps you use, matches activity to projects on your Mac.
It would send anything off the Mac only if you separately opt in to a cloud model, and that opt-in
says exactly what is sent and where. No extension writes an entry without your confirmation.
