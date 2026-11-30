---
name: free-up-disk-space
description: Free up space on the owner's Windows PC (the C drive) safely. Use when the owner says "make space", "free up space on my PC", "my disk is full", "what can I delete", "clean up my C drive", or a tool fails with "no space left on device". It measures where the space went, deletes what is provably junk without asking (stale temp files, Claude temp folders no session uses, runaway copies, package caches), lists old personal files for the owner to decide, never touches what holds real work, and handles the special cases worked out with the owner: deleting an old repo folder (check nothing is unpushed, save its .env to Meridian first), a "folder in use" error, and shrinking videos that zipping cannot shrink.
---

# Free up space on the PC

The owner wants space back with no lost work. The method: **measure, delete the
provable junk yourself, ask about anything personal, and report before/after.**
Rules below were worked out with the owner on 2026-11-30 (0 GB free to 31.5 GB).

All commands are PowerShell. Use `cmd /c 'rmdir /s /q "<path>"'` to delete
folders: it handles the very long paths inside `node_modules` that
`Remove-Item` chokes on. Size scans are slow (minutes); run big ones with
`run_in_background` and read the output when notified.

## 1. Measure first

```powershell
"Free: {0:N1} GB" -f ((Get-PSDrive C).Free/1GB)
$paths = @("$env:LOCALAPPDATA\Temp","$env:LOCALAPPDATA\Temp\claude","C:\Windows\Temp",
 "$env:LOCALAPPDATA\pnpm","$env:LOCALAPPDATA\npm-cache","$env:LOCALAPPDATA\pip\Cache",
 "$env:USERPROFILE\Downloads","$env:USERPROFILE\Videos","$env:USERPROFILE\Documents",
 "$env:USERPROFILE\.claude","$env:USERPROFILE\.cache","$env:USERPROFILE\.gradle",
 "$env:USERPROFILE\.android","$env:LOCALAPPDATA\Android","$env:LOCALAPPDATA\ms-playwright",
 "$env:LOCALAPPDATA\Google\Chrome\User Data","$env:APPDATA\Code","C:\dev",'C:\$Recycle.Bin')
foreach ($p in $paths) { if (Test-Path $p) { $s=(Get-ChildItem $p -Recurse -Force -File -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum; "{0,8:N1} GB  {1}" -f ($s/1GB),$p } }
```

Then break the biggest ones down one level (size + last modified per child) so
every decision is about a named folder with a date, never a guess.

## 2. Delete without asking (provable junk)

These hold nothing anyone needs. Do them, then report what they freed.

| What | Rule |
|---|---|
| **Claude temp** `%LOCALAPPDATA%\Temp\claude\<project>\<session>\` | Delete a session folder only when the **newest file inside it** is 12+ hours old. Never judge by the folder's own date (it lies). Never delete your own session's folder. Folders with recent files belong to sessions still running: leave them. |
| **Runaway copies inside a live session** | A session can be alive while one sub-folder is junk. Look at the biggest files of any huge session folder. Seen 2026-11-30: `scratchpad\mine\node_modules\libsignal\tmp` held 18.8 GB of copies of the whole Windows Temp folder. If such a folder holds copies of Temp (names like `Adobe`, `AndroidEmulator`, other `claude` session ids) and its newest file is hours old, delete just that sub-folder, not the session. |
| **Other temp** `%LOCALAPPDATA%\Temp\*` (not `claude`), `C:\Windows\Temp` | Delete items last modified 2+ days ago (old puppeteer/test browser profiles, `_MEI*`, installer leftovers). Locked files: skip silently. |
| **npm cache** `%LOCALAPPDATA%\npm-cache` | Delete the folder (npm itself is hook-blocked here). It refills on demand. |
| **pnpm store** | Run `pnpm store prune` only. It removes packages no project uses. Never delete the store folder itself: the rest is in use and projects would need reinstalling. |
| **pip cache, crash dumps** (`%LOCALAPPDATA%\CrashDumps`) | Delete. |

## 3. Ask first: show a table, let the owner pick

Anything personal or anything you cannot prove is junk. Give one table:
size, what it is, last changed, your take ("very old, likely safe", "installer,
not needed after install", "you know what this is"). Then do exactly what he picks.

- **Downloads / Documents / Videos**: list items 6+ months old and big
  installers (`.exe`, `.msi`, unpacked installer folders) of any age.
- **Recycle Bin**: he already deleted it; emptying is safe but still ask.
- **Old repo folders in `C:\dev`**: see section 5.
- A file he says is "in my email" or "backed up": delete it, and tell him it is
  gone for good (not in the Recycle Bin), so the backup is now the only copy.

## 4. Never delete (say why if he asks)

- `~\.claude\projects`: Claude conversation history and memory.
- `~\.claude\skills`, `~\.claude\file-history` (recent), any `.env` file without first saving it (section 5).
- The Android emulator (`~\.android\avd`) if used in the last month.
- Any repo with uncommitted changes, stashes or unpushed commits.
- `hiberfil.sys` / `pagefile.sys` (Windows settings, not files to delete).
- Chrome `User Data`: it holds his logins. Clearing only Chrome's cache is a
  separate, asked-for step.

## 5. Deleting an old repo folder

Before deleting `C:\dev\<repo>`:

```powershell
$d = "C:\dev\<repo>"
git -C $d status --short --branch                       # must be clean and not "ahead"
git -C $d stash list                                    # must be empty
git -C $d log --branches --not --remotes --oneline      # unpushed commits on ANY branch: must be empty
git -C $d status --ignored --porcelain | ? { $_ -notmatch 'node_modules' }   # what was never pushed
```

Ignored files are never on GitHub. Build output (`dist/`, `node_modules`) is
rebuildable; **`.env` is not** (secrets). Save it before deleting:

- **Meridian connected**: find the project (`list_project_secrets` with the
  name; if several match, pick by what the README says the repo is). Save the
  **whole file verbatim as one entry** named `<REPO>_ENV_FILE` (owner asked for
  the file, not just the settings), and also each real `NAME=value` as its own
  entry (skip blank and `REPLACE_ME` values). Never print the values in chat.
- **No Meridian**: copy the `.env` somewhere he names before deleting.

Then `cmd /c 'rmdir /s /q "C:\dev\<repo>"'` and confirm `Test-Path` is false.

**"Folder in use" error**: look for a process with the path in its command
line (`Get-CimInstance Win32_Process | ? { $_.CommandLine -like "*<repo>*" }`)
and a window title containing it. Usually it is a VS Code window or terminal
opened there once, an Explorer window inside it, or an old dev server. Deleting
from the shell often works anyway; otherwise tell him what to close, or restart.

## 6. Videos: zipping does not help, shrinking does

MP4/MOV/JPG/ZIP are already compressed; zipping saves nothing. Check file types
first (`Group-Object Extension`). If he only needs a reference copy, re-encode:

```powershell
ffmpeg -v error -y -i "in.MP4" -map 0:v:0 -map 0:a:0 -vf scale=-2:720 -c:v libx265 -crf 30 -preset fast -tag:v hvc1 -c:a aac -b:a 64k "in-small.mp4"
```

Before deleting the original: compare durations with `ffprobe` (must match),
and grab one frame from the middle of both (`-ss <mid> -frames:v 1`) and look
at them. Then delete the originals. Mention once that a re-encode is not a
byte-exact copy (matters for legal evidence); if he still wants it, do it.
Seen: two 5-minute GoPro clips, 3.1 GB to 14 MB (a still scene compresses hugely).
For full-quality keeps, offer moving to Google Drive instead.

## 7. Report

Free space before and after, one line per thing deleted with GB freed, what
you deliberately kept and why (live sessions, in-use caches), and the remaining
"ask first" table with how much more it would free.
