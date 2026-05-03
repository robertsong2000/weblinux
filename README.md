# WebLinux

WebLinux is a browser-based Linux desktop simulation. It runs as a static web app and includes a boot screen, desktop shell, app launcher, taskbar, draggable windows, a terminal, and a set of simulated productivity, system, media, and developer tools.

## Features

- Boot sequence and full-screen desktop shell
- Application launcher with search
- Desktop icons and dock for open windows
- Draggable, minimizable, maximizable, closable, and resizable windows
- Simulated terminal with common shell commands
- In-memory virtual filesystem with file browsing and simple file operations
- Built-in apps including Files, Text Editor, Browser, Mail, Calendar, Tasks, Notes, Calculator, Settings, System Monitor, Package Manager, Paint, Markdown Studio, Code IDE, Mines, API Client, JSON Tools, Regex Tester, and many placeholder system apps

## Run Locally

This project has no build step and no runtime dependencies. Open `index.html` directly in a browser, or serve the folder with any static file server:

```bash
python3 -m http.server 8787
```

Then open:

```text
http://127.0.0.1:8787/index.html
```

## Terminal Commands

The WebLinux shell supports:

```text
help, ls, cd, pwd, cat, touch, write, mkdir, echo, date, whoami, uname,
apps, open, ps, df, top, neofetch, clear
```

Examples:

```bash
mkdir Projects
cd Projects
write readme.txt hello-web-linux
cat readme.txt
open files
```

## Project Structure

```text
.
├── index.html   # Static HTML shell
├── styles.css   # Desktop, window, app, and responsive styling
├── app.js       # App registry, window manager, virtual filesystem, and app logic
└── README.md
```

## Notes

- All app state is currently held in browser memory.
- The virtual filesystem resets when the page reloads.
- The app is intentionally self-contained so it can run from static hosting.

## Product Plan

The next version focuses on 10 deeper core apps instead of many shallow placeholder apps. See [docs/PRD.md](docs/PRD.md) for the product requirements, milestones, and acceptance criteria.
