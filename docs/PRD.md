# WebLinux 10-App Product Requirements Document

## 1. Background

WebLinux currently provides a browser-based desktop shell with many lightweight placeholder apps. The next version should feel less like a demo grid and more like a small usable operating environment. The product should focus on 10 core applications with meaningful workflows, shared system services, and persistent local state.

## 2. Goal

Build a self-contained browser Linux experience with 10 usable apps that run inside a desktop window manager and share a virtual filesystem, notifications, settings, and saved user data.

## 3. Non-Goals

- No real Linux kernel, process isolation, package installation, or shell execution.
- No backend service requirement.
- No user accounts or cloud sync in this phase.
- No attempt to fully clone a production OS.
- No external app marketplace in this phase.

## 4. Target User

The primary user is someone who wants a playful but functional browser OS sandbox: demos, education, lightweight productivity, frontend experiments, or portfolio presentation. The user expects the desktop to feel interactive and coherent, not just visually complete.

## 5. Product Principles

- Local-first: data should persist in `localStorage` or IndexedDB.
- App depth over app count: 10 strong apps are better than 50 placeholders.
- Shared system model: apps should use the same virtual filesystem, settings, and notification layer.
- Fast startup: no build step or heavy runtime dependency unless a later phase justifies it.
- Desktop-native behavior: windows, keyboard shortcuts, files, and app state should behave predictably.

## 6. Core System Requirements

### 6.1 Desktop Shell

- Show boot sequence, desktop, topbar, launcher, dock, and notifications.
- Support opening, focusing, dragging, resizing, minimizing, maximizing, and closing windows.
- Preserve open-window app state where practical during the session.
- Provide keyboard shortcut `Ctrl/Cmd + K` to open launcher search.
- Provide keyboard shortcut `Ctrl/Cmd + W` to close the active window.

### 6.2 App Launcher

- Search apps by name, category, and command keyword.
- Show only the 10 core apps in the default launcher.
- Allow opening apps from terminal command `open <app-id>`.

### 6.3 Virtual Filesystem

- Provide folders: `/home/user`, `/home/user/Documents`, `/home/user/Pictures`, `/home/user/Projects`, `/etc`, `/var/log`.
- Support create, read, update, delete, rename, and move operations through shared helper functions.
- Persist filesystem changes across browser reloads.
- Emit notifications when files are created, saved, renamed, deleted, or restored.

### 6.4 Persistence

- Persist filesystem, notes, tasks, settings, terminal history, and app-specific user content.
- Provide a reset option in Settings to restore factory data.
- Handle corrupted saved data by falling back to defaults and showing a notification.

## 7. The 10 Core Apps

### 7.1 Terminal

Purpose: provide command-based control over the virtual OS.

Requirements:
- Commands: `help`, `ls`, `cd`, `pwd`, `cat`, `touch`, `write`, `mkdir`, `rm`, `mv`, `cp`, `tree`, `clear`, `date`, `whoami`, `uname`, `apps`, `open`, `ps`, `df`, `top`, `neofetch`.
- Support relative and absolute paths.
- Support quoted arguments for file content and paths with spaces.
- Keep command history navigable with ArrowUp and ArrowDown.
- Update prompt when current directory changes.

Acceptance criteria:
- User can create a folder, create a file, write content, read it, rename it, copy it, delete it, and see the same changes in Files.

### 7.2 Files

Purpose: provide graphical navigation and management for the virtual filesystem.

Requirements:
- Navigate folders with breadcrumbs.
- Open text-like files in Text Editor.
- Show file type, size, and modified time.
- Create folder, create file, rename, delete, duplicate, and move file.
- Provide a simple trash/restore flow.

Acceptance criteria:
- User can manage files without terminal and changes are reflected in Terminal.

### 7.3 Text Editor

Purpose: edit files stored in the virtual filesystem.

Requirements:
- Open existing text, markdown, json, js, css, html, and log files.
- Save to existing path or save as a new file.
- Show dirty state in the window title.
- Provide find text and line/character count.

Acceptance criteria:
- User can open `/home/user/Documents/notes.md`, edit it, save, reload the page, and see the saved content.

### 7.4 Browser

Purpose: simulate local browsing inside WebLinux.

Requirements:
- Address bar supports internal URLs: `weblinux://home`, `weblinux://apps`, `weblinux://docs`, `file:///path`.
- Render local HTML/text files from the virtual filesystem.
- Include back, forward, refresh, and home controls.
- Provide app shortcut cards on the home page.

Acceptance criteria:
- User can open `file:///home/user/Documents/notes.md` and see file content in Browser.

### 7.5 Tasks

Purpose: manage local to-do items.

Requirements:
- Add, complete, edit, delete, and filter tasks.
- Support priorities: low, medium, high.
- Support due dates.
- Persist tasks across reloads.

Acceptance criteria:
- User can create a high-priority task due tomorrow, reload, and still see it.

### 7.6 Notes

Purpose: provide quick persisted notes separate from file editing.

Requirements:
- Create multiple notes.
- Edit note title and body.
- Search notes.
- Pin favorite notes.
- Export a note to `/home/user/Documents`.

Acceptance criteria:
- User can create two notes, search for one, pin it, export it, and open exported file in Files.

### 7.7 Settings

Purpose: control system preferences and data reset.

Requirements:
- Theme selection: fieldwork, night, paper.
- Wallpaper or background style selection.
- Toggle boot screen on reload.
- Set default startup apps.
- Reset all local data with confirmation.

Acceptance criteria:
- User can change theme, reload, and the theme remains active.

### 7.8 System Monitor

Purpose: show simulated system health and app/window state.

Requirements:
- Show CPU, memory, disk, network, uptime, app count, and open-window count.
- Show running apps with close/focus actions.
- Show virtual disk usage based on filesystem content size.

Acceptance criteria:
- Opening and closing apps updates the running app list and window count.

### 7.9 Package Manager

Purpose: manage availability of optional apps in the launcher.

Requirements:
- Show installed and available apps.
- Install/uninstall optional apps.
- Core 10 apps cannot be uninstalled.
- Installed optional apps appear in launcher and desktop.
- Persist installed app list across reloads.

Acceptance criteria:
- User can install Paint, reload, and still see Paint in launcher.

### 7.10 Code IDE

Purpose: provide a small project workspace for code files.

Requirements:
- Browse `/home/user/Projects`.
- Open and edit project files.
- Provide syntax mode labels for HTML, CSS, JS, JSON, Markdown, and plain text.
- Simulate Run/Test actions with output panel.
- Create starter project with `index.html`, `styles.css`, and `app.js`.

Acceptance criteria:
- User can create a starter project, edit `app.js`, run simulated tests, and see files in Files and Terminal.

## 8. Data Model

Suggested local state shape:

```js
{
  version: 1,
  filesystem: {},
  settings: {},
  tasks: [],
  notes: [],
  terminal: {
    cwd: "/home/user",
    history: []
  },
  packages: {
    installedOptionalApps: []
  }
}
```

All writes should go through a small persistence API:

- `loadState()`
- `saveState()`
- `resetState()`
- `readPath(path)`
- `writeFile(path, content)`
- `createDirectory(path)`
- `deletePath(path)`
- `movePath(from, to)`
- `copyPath(from, to)`

## 9. UX Requirements

- Apps should use consistent toolbars, buttons, inputs, and status messages.
- Empty states should explain the next useful action in one short sentence.
- Buttons should not resize or shift layout when state changes.
- Text should not overflow buttons or compact panels on mobile.
- Mobile should keep one active window usable at a time.

## 10. Technical Requirements

- Keep the current static app architecture for this phase.
- Use vanilla HTML, CSS, and JavaScript.
- No build step.
- Avoid large dependencies.
- Keep state migration versioned for future changes.
- Add focused smoke tests using Playwright scripts or documented manual test cases.

## 11. Release Milestones

### Milestone 1: System Foundation

- Add persisted app state.
- Normalize virtual filesystem helpers.
- Add terminal history and missing file commands.
- Add active-window keyboard shortcuts.

### Milestone 2: Files, Editor, Browser

- Upgrade Files to full file management.
- Connect Text Editor to filesystem.
- Connect Browser to internal URLs and files.

### Milestone 3: Productivity Apps

- Upgrade Tasks and Notes with persistence and richer workflows.
- Add export from Notes to Files.

### Milestone 4: System Apps

- Upgrade Settings, System Monitor, and Package Manager.
- Add optional app installation flow.

### Milestone 5: Code IDE

- Add project browser, starter project creation, editor integration, and simulated run/test output.

## 12. Success Metrics

- User can complete the Terminal acceptance workflow without errors.
- User can complete the Files acceptance workflow without terminal.
- User data survives page reload.
- The 10 core apps each have at least one meaningful workflow.
- Desktop and mobile smoke tests have no runtime console errors.

## 13. Open Questions

- Should optional apps remain visible as desktop icons before installation, or only after installation?
- Should filesystem persistence use `localStorage` first or IndexedDB from the start?
- Should the app support importing/exporting the full WebLinux state as a JSON backup file?
