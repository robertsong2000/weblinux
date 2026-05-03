"use strict";

const palette = ["#2459a6", "#1f8a70", "#c94c4c", "#d99225", "#7156a5", "#4f6f52", "#9d4b28", "#2d6f88"];
const STORAGE_KEY = "weblinux-state-v1";

const apps = [
  ["terminal", "Terminal", "System", "TR", "terminal"],
  ["files", "Files", "System", "FI", "files"],
  ["editor", "Text Editor", "Office", "ED", "editor"],
  ["browser", "Web Browser", "Internet", "WB", "browser"],
  ["mail", "Mail", "Internet", "MA", "mail"],
  ["calendar", "Calendar", "Office", "CA", "calendar"],
  ["tasks", "Tasks", "Office", "TA", "tasks"],
  ["notes", "Notes", "Office", "NO", "notes"],
  ["calculator", "Calculator", "Utility", "CL", "calculator"],
  ["settings", "Settings", "System", "SE", "settings"],
  ["monitor", "System Monitor", "System", "SM", "monitor"],
  ["packages", "Package Manager", "System", "PK", "packages"],
  ["images", "Image Viewer", "Media", "IM", "images"],
  ["music", "Music Player", "Media", "MU", "music"],
  ["video", "Video Player", "Media", "VI", "video"],
  ["camera", "Camera", "Media", "CM", "camera"],
  ["maps", "Maps", "Internet", "MP", "maps"],
  ["weather", "Weather", "Internet", "WE", "weather"],
  ["clock", "Clock", "Utility", "CK", "clock"],
  ["contacts", "Contacts", "Office", "CO", "contacts"],
  ["chat", "Chat", "Internet", "CH", "chat"],
  ["spreadsheet", "Spreadsheet", "Office", "SS", "spreadsheet"],
  ["slides", "Slides", "Office", "SL", "slides"],
  ["database", "Database", "Developer", "DB", "database"],
  ["code", "Code IDE", "Developer", "ID", "code"],
  ["git", "Git Client", "Developer", "GT", "git"],
  ["docker", "Containers", "Developer", "DO", "docker"],
  ["network", "Network", "System", "NW", "network"],
  ["firewall", "Firewall", "System", "FW", "firewall"],
  ["disk", "Disk Utility", "System", "DU", "disk"],
  ["archive", "Archive Manager", "Utility", "AR", "archive"],
  ["pdf", "PDF Reader", "Office", "PD", "pdf"],
  ["paint", "Paint", "Creative", "PA", "paint"],
  ["markdown", "Markdown Studio", "Office", "MD", "markdown"],
  ["passwords", "Passwords", "Security", "PW", "passwords"],
  ["ssh", "SSH Client", "Internet", "SH", "ssh"],
  ["ftp", "FTP Client", "Internet", "FT", "ftp"],
  ["bluetooth", "Bluetooth", "System", "BT", "bluetooth"],
  ["printer", "Printers", "System", "PR", "printer"],
  ["scanner", "Scanner", "System", "SC", "scanner"],
  ["logs", "Log Viewer", "System", "LG", "logs"],
  ["backup", "Backup", "System", "BA", "backup"],
  ["updates", "Software Updates", "System", "UP", "updates"],
  ["help", "Help", "System", "HP", "help"],
  ["store", "App Store", "System", "ST", "store"],
  ["game", "Mines", "Games", "GM", "game"],
  ["dictionary", "Dictionary", "Office", "DI", "dictionary"],
  ["translator", "Translator", "Office", "TL", "translator"],
  ["fonts", "Font Book", "Creative", "FO", "fonts"],
  ["theme", "Theme Lab", "Creative", "TH", "theme"],
  ["users", "Users", "System", "US", "users"],
  ["processes", "Process Manager", "System", "PS", "processes"],
  ["services", "Services", "System", "SV", "services"],
  ["cron", "Cron Scheduler", "System", "CR", "cron"],
  ["api", "API Client", "Developer", "AP", "api"],
  ["json", "JSON Tools", "Developer", "JS", "json"],
  ["regex", "Regex Tester", "Developer", "RX", "regex"]
].map((item, index) => ({
  id: item[0],
  name: item[1],
  category: item[2],
  glyph: item[3],
  type: item[4],
  icon: `assets/icons/${item[0]}.png`,
  color: palette[index % palette.length]
}));

const defaultFilesystem = {
  home: {
    user: {
      "welcome.txt": "Welcome to WebLinux.\nOpen Terminal and type help.",
      "todo.md": "- Build browser OS\n- Ship 50+ apps\n- Test windows",
      Pictures: { "sample.img": "A generated meadow at sunrise" },
      Documents: { "notes.md": "# Meeting Notes\nEverything runs in the browser." }
    }
  },
  etc: { "weblinux.conf": "theme=fieldwork\nshell=wlsh\nnetwork=online" },
  var: { log: { "system.log": "kernel: ready\nnetwork: link up\nwebshell: started" } }
};

const defaultState = () => ({
  version: 1,
  z: 10,
  windows: new Map(),
  active: null,
  workspace: 1,
  filesystem: structuredClone(defaultFilesystem),
  terminal: {
    cwd: "/home/user",
    history: [],
    lines: ["WebLinux wlsh 1.0", "Type 'help' to list commands."]
  },
  tasks: ["Patch kernel UI", "Review package updates", "Back up home folder"].map((task, index) => ({
    id: `task-${index + 1}`,
    text: task,
    done: false,
    priority: "medium"
  })),
  notes: [
    {
      id: "note-1",
      title: "Daily notes",
      body: "This Web Linux system is stored in browser memory.",
      pinned: false
    }
  ],
  theme: "fieldwork",
  installedOptionalApps: ["calculator", "notes", "tasks", "files", "editor", "browser"],
  bootEnabled: true
});

let state = loadState();
state.windows = new Map();

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

window.addEventListener("load", () => {
  document.body.dataset.theme = state.theme;
  if (state.bootEnabled) setTimeout(() => $("#boot").classList.add("hidden"), 1200);
  else $("#boot").classList.add("hidden");
  renderDesktopIcons();
  renderLauncher();
  bindShell();
  renderWorkspace();
  tickClock();
  setInterval(tickClock, 1000);
  setInterval(updateMonitorMetrics, 1800);
});

window.addEventListener("beforeunload", saveState);

function bindShell() {
  $("#startButton").addEventListener("click", toggleLauncher);
  $("#closeLauncher").addEventListener("click", toggleLauncher);
  $("#launcherSearch").addEventListener("input", renderLauncher);
  $("#wifiButton").addEventListener("click", () => openApp("browser"));
  $("#batteryButton").addEventListener("click", () => openApp("monitor"));
  $("#clockButton").addEventListener("click", () => openApp("settings"));
  $$("[data-workspace]").forEach((button) => {
    button.addEventListener("click", () => switchWorkspace(Number(button.dataset.workspace)));
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#launcher").classList.add("open");
      $("#launcherSearch").focus();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "w") {
      event.preventDefault();
      if (state.active) handleWindowAction(state.active, "close");
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "ArrowRight") {
      event.preventDefault();
      switchWorkspace(state.workspace === 3 ? 1 : state.workspace + 1);
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "ArrowLeft") {
      event.preventDefault();
      switchWorkspace(state.workspace === 1 ? 3 : state.workspace - 1);
    }
  });
}

function renderDesktopIcons() {
  const grid = $("#iconGrid");
  grid.innerHTML = "";
  getVisibleApps().forEach((app) => {
    const button = document.createElement("button");
    button.className = "desktop-icon";
    button.type = "button";
    button.title = app.name;
    button.innerHTML = glyphHtml(app) + `<span>${app.name}</span>`;
    button.addEventListener("click", () => openApp(app.id));
    grid.appendChild(button);
  });
}

function renderLauncher() {
  const query = ($("#launcherSearch").value || "").trim().toLowerCase();
  const list = $("#launcherApps");
  list.innerHTML = "";
  getVisibleApps()
    .filter((app) => !query || `${app.name} ${app.category}`.toLowerCase().includes(query))
    .forEach((app) => {
      const button = document.createElement("button");
      button.className = "launcher-item";
      button.type = "button";
      button.innerHTML = `${glyphHtml(app)}<span><strong>${app.name}</strong><br><small>${app.category}</small></span>`;
      button.addEventListener("click", () => {
        openApp(app.id);
        toggleLauncher(false);
      });
      list.appendChild(button);
    });
}

function glyphHtml(app) {
  return `<span class="app-glyph" style="background:${app.color}"><img src="${app.icon}" alt="" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${app.glyph}'"></span>`;
}

function toggleLauncher(force) {
  const launcher = $("#launcher");
  launcher.classList.toggle("open", typeof force === "boolean" ? force : undefined);
  if (launcher.classList.contains("open")) {
    $("#launcherSearch").focus();
  }
}

function openApp(id) {
  const app = getVisibleApps().find((item) => item.id === id);
  if (!app) return showToast(`App not found: ${id}`);
  const windowId = `${state.workspace}:${id}`;
  if (state.windows.has(windowId)) {
    focusWindow(windowId);
    return;
  }

  const win = document.createElement("article");
  win.className = "window";
  win.dataset.app = id;
  win.dataset.workspace = String(state.workspace);
  win.style.left = `${48 + (state.windows.size % 7) * 34}px`;
  win.style.top = `${34 + (state.windows.size % 5) * 30}px`;
  win.style.width = `${defaultSize(app).w}px`;
  win.style.height = `${defaultSize(app).h}px`;
  win.innerHTML = `
    <header class="window-titlebar">
      ${glyphHtml(app)}
      <span class="window-title">${app.name}</span>
      <div class="window-controls">
        <button class="window-control" data-action="minimize" type="button" aria-label="Minimize">−</button>
        <button class="window-control" data-action="maximize" type="button" aria-label="Maximize">□</button>
        <button class="window-control" data-action="close" type="button" aria-label="Close">×</button>
      </div>
    </header>
    <div class="window-body">${renderApp(app)}</div>
  `;
  $("#windowLayer").appendChild(win);
  state.windows.set(windowId, { app, win, minimized: false, workspace: state.workspace });
  bindWindow(win, windowId);
  hydrateApp(app, win);
  focusWindow(windowId);
  renderDock();
}

function defaultSize(app) {
  if (["terminal", "code", "spreadsheet", "browser", "monitor"].includes(app.type)) return { w: 760, h: 520 };
  if (["paint", "calendar", "database", "api"].includes(app.type)) return { w: 680, h: 500 };
  return { w: 560, h: 430 };
}

function bindWindow(win, id) {
  const titlebar = $(".window-titlebar", win);
  const resizer = document.createElement("span");
  resizer.className = "window-resizer";
  resizer.setAttribute("aria-hidden", "true");
  win.appendChild(resizer);
  let drag = null;
  let resize = null;
  titlebar.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    focusWindow(id);
    drag = {
      x: event.clientX,
      y: event.clientY,
      left: parseInt(win.style.left, 10),
      top: parseInt(win.style.top, 10)
    };
    titlebar.setPointerCapture(event.pointerId);
  });
  titlebar.addEventListener("pointermove", (event) => {
    if (!drag || win.classList.contains("maximized")) return;
    win.style.left = `${Math.max(0, drag.left + event.clientX - drag.x)}px`;
    win.style.top = `${Math.max(0, drag.top + event.clientY - drag.y)}px`;
  });
  titlebar.addEventListener("pointerup", () => {
    drag = null;
  });
  resizer.addEventListener("pointerdown", (event) => {
    if (win.classList.contains("maximized")) return;
    focusWindow(id);
    resize = {
      x: event.clientX,
      y: event.clientY,
      width: win.offsetWidth,
      height: win.offsetHeight
    };
    resizer.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  resizer.addEventListener("pointermove", (event) => {
    if (!resize) return;
    win.style.width = `${Math.max(320, resize.width + event.clientX - resize.x)}px`;
    win.style.height = `${Math.max(260, resize.height + event.clientY - resize.y)}px`;
  });
  resizer.addEventListener("pointerup", () => {
    resize = null;
  });
  win.addEventListener("pointerdown", () => focusWindow(id));
  $$(".window-control", win).forEach((button) => {
    button.addEventListener("click", () => handleWindowAction(id, button.dataset.action));
  });
}

function handleWindowAction(id, action) {
  const entry = state.windows.get(id);
  if (!entry) return;
  if (action === "close") {
    entry.win.remove();
    state.windows.delete(id);
    if (state.active === id) state.active = null;
  }
  if (action === "minimize") {
    entry.minimized = true;
    entry.win.style.display = "none";
  }
  if (action === "maximize") {
    entry.win.classList.toggle("maximized");
  }
  renderDock();
}

function focusWindow(id) {
  const entry = state.windows.get(id);
  if (!entry) return;
  entry.minimized = false;
  entry.win.style.display = "flex";
  entry.win.style.zIndex = String(++state.z);
  state.active = id;
  renderDock();
}

function renderDock() {
  const dock = $("#dock");
  dock.innerHTML = "";
  state.windows.forEach(({ app, minimized, workspace }, id) => {
    if (workspace !== state.workspace) return;
    const button = document.createElement("button");
    button.className = `dock-item ${state.active === id && !minimized ? "active" : ""}`;
    button.type = "button";
    button.innerHTML = `${glyphHtml(app)}<span>${app.name}</span>`;
    button.addEventListener("click", () => focusWindow(id));
    dock.appendChild(button);
  });
}

function switchWorkspace(workspace) {
  state.workspace = workspace;
  state.active = null;
  let firstVisible = null;
  state.windows.forEach((entry) => {
    entry.win.style.display = entry.workspace === workspace && !entry.minimized ? "flex" : "none";
    if (!firstVisible && entry.workspace === workspace && !entry.minimized) firstVisible = entry;
  });
  if (firstVisible) state.active = [...state.windows.entries()].find(([, entry]) => entry === firstVisible)?.[0] || null;
  renderWorkspace();
  renderDock();
}

function renderWorkspace() {
  $$("[data-workspace]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.workspace) === state.workspace);
  });
  $("#workspaceLabel").textContent = `workspace ${state.workspace}`;
}

function renderApp(app) {
  const renderers = {
    terminal: renderTerminal,
    files: renderFiles,
    editor: renderEditor,
    browser: renderBrowser,
    mail: renderMail,
    calendar: renderCalendar,
    tasks: renderTasks,
    notes: renderNotes,
    calculator: renderCalculator,
    settings: renderSettings,
    monitor: renderMonitor,
    packages: renderPackages,
    spreadsheet: renderSpreadsheet,
    paint: renderPaint,
    markdown: renderMarkdown,
    code: renderCode,
    game: renderGame,
    api: renderApi,
    json: renderJson,
    regex: renderRegex
  };
  return (renderers[app.type] || renderGeneric)(app);
}

function hydrateApp(app, win) {
  const hydrators = {
    terminal: hydrateTerminal,
    calculator: hydrateCalculator,
    tasks: hydrateTasks,
    notes: hydrateNotes,
    editor: hydrateEditor,
    paint: hydratePaint,
    markdown: hydrateMarkdown,
    game: hydrateGame,
    api: hydrateApi,
    json: hydrateJson,
    regex: hydrateRegex,
    settings: hydrateSettings,
    files: hydrateFiles,
    packages: hydratePackages,
    monitor: hydrateMonitor,
    generic: hydrateGeneric
  };
  (hydrators[app.type] || hydrators.generic)(win, app);
}

function renderTerminal() {
  return `<div class="terminal"><div class="terminal-output" data-terminal-output>${state.terminal.lines.join("\n")}</div><label class="terminal-line"><span data-prompt>${promptText()}</span><input data-terminal-input autocomplete="off" autofocus></label></div>`;
}

function hydrateTerminal(win) {
  const input = $("[data-terminal-input]", win);
  const output = $("[data-terminal-output]", win);
  const prompt = $("[data-prompt]", win);
  input.focus();
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const command = input.value.trim();
    input.value = "";
    if (command) state.terminal.history.push(command);
    state.terminal.lines.push(`${promptText()} ${command}`);
    const response = runCommand(command);
    if (response) state.terminal.lines.push(response);
    if (command === "clear") state.terminal.lines = [];
    output.textContent = state.terminal.lines.join("\n");
    prompt.textContent = promptText();
    output.scrollTop = output.scrollHeight;
    saveState();
  });
}

function runCommand(command) {
  const [name, ...args] = parseCommand(command);
  if (!name) return "";
  const commands = {
    help: "Commands: help, ls, cd, pwd, cat, touch, write, mkdir, rm, mv, cp, tree, echo, date, whoami, uname, apps, open, ps, df, top, neofetch, clear",
    ls: () => listPath(args[0] || state.terminal.cwd),
    cd: () => changeDirectory(args[0] || "/home/user"),
    pwd: () => state.terminal.cwd,
    cat: () => readFile(args[0]),
    touch: () => createFile(args[0], ""),
    write: () => writeFile(args[0], args.slice(1).join(" ")),
    mkdir: () => createDirectory(args[0]),
    rm: () => removePath(args[0]),
    mv: () => movePath(args[0], args[1]),
    cp: () => copyPath(args[0], args[1]),
    tree: () => treePath(args[0] || state.terminal.cwd),
    echo: args.join(" "),
    date: new Date().toString(),
    whoami: "user",
    uname: "WebLinux 1.0 browser-kernel x86_64",
    apps: getVisibleApps().map((app) => app.id).join(" "),
    open: () => {
      openApp(args[0]);
      return args[0] ? `opening ${args[0]}` : "usage: open app-id";
    },
    ps: "PID TTY          TIME CMD\n1   web          00:00 init\n24  web          00:01 desktop\n55  web          00:00 wlsh",
    df: "Filesystem      Size  Used Avail Use%\nmemfs            64G   12G   52G  19%\nhomefs          128G   37G   91G  29%",
    top: "CPU 18%  MEM 42%  NET 4.2MB/s  WINDOWS " + state.windows.size,
    neofetch: "WebLinux\nOS: WebLinux 1.0\nKernel: Browser Runtime\nShell: wlsh\nApps: " + getVisibleApps().length
  };
  const value = commands[name];
  if (typeof value === "function") return value();
  return value || `${name}: command not found`;
}

function promptText() {
  return `user@weblinux:${state.terminal.cwd === "/home/user" ? "~" : state.terminal.cwd}$`;
}

function renderFiles() {
  return `<div class="toolbar"><button data-path="/home/user">Home</button><button data-path="/etc">Etc</button><button data-path="/var">Var</button><button data-up-folder>Up</button><button data-new-file>New File</button><button data-refresh-files>Refresh</button></div><div class="pathbar" data-current-path></div><div data-file-list></div>`;
}

function hydrateFiles(win) {
  const list = $("[data-file-list]", win);
  const pathbar = $("[data-current-path]", win);
  let currentPath = state.terminal.cwd;
  const draw = (path) => {
    currentPath = normalizePath(path);
    const node = getPath(path);
    if (!node || typeof node !== "object") {
      list.innerHTML = `<div class="file-row"><strong>Not a directory</strong><p>${currentPath}</p></div>`;
      return;
    }
    pathbar.textContent = currentPath;
    list.innerHTML = Object.keys(node).map((key) => {
      const childPath = joinPath(currentPath, key);
      const isDir = typeof node[key] === "object";
      return `<button class="file-row file-button" data-open-path="${childPath}" type="button"><strong>${isDir ? "[DIR]" : "[FILE]"} ${key}</strong><p>${isDir ? "Folder" : summarizeFile(node[key])}</p></button>`;
    }).join("");
    $$("[data-open-path]", list).forEach((button) => {
      button.addEventListener("click", () => {
        const value = getPath(button.dataset.openPath);
        if (typeof value === "object") draw(button.dataset.openPath);
        else showToast(`${button.dataset.openPath}: ${value}`);
      });
    });
  };
  $$(".toolbar button[data-path]", win).forEach((button) => button.addEventListener("click", () => draw(button.dataset.path)));
  $("[data-up-folder]", win).addEventListener("click", () => draw(parentPath(currentPath)));
  $("[data-refresh-files]", win).addEventListener("click", () => draw(currentPath));
  $("[data-new-file]", win).addEventListener("click", () => {
    const node = getPath(currentPath);
    if (node && typeof node === "object") {
      node[`draft-${Date.now().toString().slice(-4)}.txt`] = "New file";
      saveState();
      draw(currentPath);
    }
  });
  draw("/home/user");
}

function getPath(path) {
  return normalizePath(path).split("/").filter(Boolean).reduce((node, part) => node?.[part], state.filesystem);
}

function normalizePath(path = state.cwd) {
  const raw = path.startsWith("/") ? path : `${state.terminal.cwd}/${path}`;
  const parts = [];
  raw.split("/").forEach((part) => {
    if (!part || part === ".") return;
    if (part === "..") parts.pop();
    else parts.push(part);
  });
  return `/${parts.join("/")}`;
}

function parentPath(path) {
  const normalized = normalizePath(path);
  if (normalized === "/") return "/";
  return `/${normalized.split("/").filter(Boolean).slice(0, -1).join("/")}` || "/";
}

function joinPath(base, name) {
  return normalizePath(`${base}/${name}`);
}

function listPath(path) {
  const node = getPath(path);
  if (typeof node === "string") return node;
  if (!node) return `ls: cannot access '${path}': No such file or directory`;
  return Object.keys(node).map((key) => `${typeof node[key] === "object" ? "d" : "-"} ${key}`).join("\n") || "(empty)";
}

function changeDirectory(path) {
  const target = normalizePath(path);
  const node = getPath(target);
  if (!node) return `cd: ${path}: No such file or directory`;
  if (typeof node !== "object") return `cd: ${path}: Not a directory`;
  state.terminal.cwd = target;
  saveState();
  return "";
}

function readFile(path) {
  if (!path) return "cat: missing file operand";
  const node = getPath(path);
  if (typeof node === "string") return node;
  if (node && typeof node === "object") return `cat: ${path}: Is a directory`;
  return `cat: ${path}: No such file or directory`;
}

function splitFilePath(path) {
  const target = normalizePath(path);
  const parts = target.split("/").filter(Boolean);
  const name = parts.pop();
  return { parent: getPath(`/${parts.join("/")}`), name, target };
}

function createFile(path, content) {
  if (!path) return "touch: missing file operand";
  const { parent, name, target } = splitFilePath(path);
  if (!parent || typeof parent !== "object") return `touch: cannot touch '${target}': No such directory`;
  if (!parent[name]) parent[name] = content;
  saveState();
  return "";
}

function writeFile(path, content) {
  if (!path) return "write: missing file operand";
  const { parent, name, target } = splitFilePath(path);
  if (!parent || typeof parent !== "object") return `write: cannot write '${target}': No such directory`;
  parent[name] = content || "";
  saveState();
  return `wrote ${target}`;
}

function createDirectory(path) {
  if (!path) return "mkdir: missing operand";
  const { parent, name, target } = splitFilePath(path);
  if (!parent || typeof parent !== "object") return `mkdir: cannot create directory '${target}': No such directory`;
  if (parent[name]) return `mkdir: cannot create directory '${target}': File exists`;
  parent[name] = {};
  saveState();
  return "";
}

function renderEditor() {
  return `<div class="toolbar"><button data-save>Save</button><button data-load>Load sample</button><span>plain text</span></div><textarea class="editor-area" data-editor>#!/bin/sh\necho "Hello from WebLinux"</textarea>`;
}

function hydrateEditor(win) {
  const area = $("[data-editor]", win);
  let currentPath = "/home/user/Documents/draft.sh";
  $("[data-save]", win).addEventListener("click", () => {
    writeFile(currentPath, area.value);
    showToast(`Saved to ${currentPath}`);
  });
  $("[data-load]", win).addEventListener("click", () => {
    currentPath = "/home/user/welcome.sh";
    area.value = readFile(currentPath);
  });
}

function renderBrowser() {
  return `<div class="toolbar"><input data-url value="https://weblinux.local" aria-label="URL"><button data-go>Go</button></div><div class="browser-frame" data-page><h1>WebLinux Start</h1><p>Local pages, app shortcuts, and simulated browsing are available without leaving the desktop.</p><button class="action" data-open-store>Open App Store</button></div>`;
}

function renderMail() {
  return `<div class="split"><div style="width:210px">${["Inbox", "Sent", "Archive", "Security"].map((x) => `<div class="message"><strong>${x}</strong><br><small>${Math.ceil(Math.random() * 9)} messages</small></div>`).join("")}</div><div class="message" style="flex:1"><h2>Welcome to WebLinux Mail</h2><p>Your account user@weblinux.local is ready.</p><textarea class="note-area">Draft a message...</textarea><button class="action" data-toast="Message queued">Send</button></div></div>`;
}

function renderCalendar() {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  return `<div class="toolbar"><button data-toast="Event created">New Event</button><button data-toast="Calendar synced">Sync</button></div><div class="panel-grid">${days.map((day) => `<div class="event"><strong>May ${day}</strong><p>${day % 5 === 0 ? "Release check-in" : day % 3 === 0 ? "Standup" : "Available"}</p></div>`).join("")}</div>`;
}

function renderTasks() {
  return `<div class="toolbar"><input data-task-input placeholder="New task"><button data-add-task>Add</button></div><div data-task-list></div>`;
}

function hydrateTasks(win) {
  const list = $("[data-task-list]", win);
  const draw = () => {
    list.innerHTML = state.tasks.map((task) => `<label class="file-row"><input type="checkbox" ${task.done ? "checked" : ""} data-task="${task.id}"> <strong>[${task.priority}]</strong> ${task.text}</label>`).join("");
    $$("[data-task]", win).forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const task = state.tasks.find((item) => item.id === checkbox.dataset.task);
        if (task) task.done = checkbox.checked;
        saveState();
      });
    });
  };
  $("[data-add-task]", win).addEventListener("click", () => {
    const input = $("[data-task-input]", win);
    const value = input.value.trim();
    if (value) state.tasks.push({ id: `task-${Date.now()}`, text: value, done: false, priority: "medium" });
    input.value = "";
    saveState();
    draw();
  });
  draw();
}

function renderNotes() {
  return `<div class="toolbar"><button data-new-note>New Note</button><button data-export-note>Export</button></div><div class="panel-grid" data-note-list></div><textarea class="note-area" data-note-editor placeholder="Select or create a note"></textarea>`;
}

function hydrateNotes(win) {
  const list = $("[data-note-list]", win);
  const area = $("[data-note-editor]", win);
  let activeNote = state.notes[0];
  const draw = () => {
    list.innerHTML = state.notes.map((note) => `<button class="file-row file-button" data-note-id="${note.id}" type="button"><strong>${note.pinned ? "★ " : ""}${note.title}</strong><p>${note.body.slice(0, 60)}</p></button>`).join("");
    $$("[data-note-id]", win).forEach((button) => {
      button.addEventListener("click", () => {
        activeNote = state.notes.find((note) => note.id === button.dataset.noteId);
        area.value = activeNote?.body || "";
      });
    });
    area.value = activeNote?.body || "";
  };
  $("[data-new-note]", win).addEventListener("click", () => {
    activeNote = { id: `note-${Date.now()}`, title: "Untitled note", body: "", pinned: false };
    state.notes.unshift(activeNote);
    saveState();
    draw();
  });
  $("[data-export-note]", win).addEventListener("click", () => {
    if (!activeNote) return;
    writeFile(`/home/user/Documents/${slugify(activeNote.title)}.md`, activeNote.body || "");
    showToast("Note exported");
  });
  area.addEventListener("input", () => {
    if (!activeNote) return;
    activeNote.body = area.value;
    saveState();
  });
  draw();
}

function renderCalculator() {
  const keys = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "=", "+", "C"];
  return `<div class="calc-display" data-display>0</div><div class="calc-grid">${keys.map((key) => `<button data-key="${key}">${key}</button>`).join("")}</div>`;
}

function hydrateCalculator(win) {
  let expr = "";
  const display = $("[data-display]", win);
  $$(".calc-grid button", win).forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.key;
      if (key === "C") expr = "";
      else if (key === "=") {
        try {
          expr = String(Function(`"use strict";return (${expr || "0"})`)());
        } catch {
          expr = "Error";
        }
      } else {
        expr = expr === "Error" ? key : expr + key;
      }
      display.textContent = expr || "0";
    });
  });
}

function renderSettings() {
  return `<div class="panel-grid"><div class="metric"><strong>Appearance</strong><p>Theme: <select data-theme><option value="fieldwork">fieldwork</option><option value="night">night</option><option value="paper">paper</option></select></p></div><div class="metric"><strong>Boot</strong><p><label><input type="checkbox" data-boot> Show boot screen</label></p></div><div class="metric"><strong>Reset</strong><p><button data-reset-state>Reset local data</button></p></div></div>`;
}

function hydrateSettings(win) {
  const theme = $("[data-theme]", win);
  theme.value = state.theme;
  $("[data-boot]", win).checked = state.bootEnabled;
  theme.addEventListener("change", (event) => {
    state.theme = event.target.value;
    document.body.dataset.theme = state.theme;
    showToast(`Theme set to ${state.theme}`);
    saveState();
  });
  $("[data-boot]", win).addEventListener("change", (event) => {
    state.bootEnabled = event.target.checked;
    saveState();
  });
  $("[data-reset-state]", win).addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = loadState(true);
    document.body.dataset.theme = state.theme;
    showToast("Local data reset");
  });
}

function renderMonitor() {
  return `<div class="monitor-shell" data-monitor>${metric("CPU Load", "18%", 18)}${metric("Memory", "42%", 42)}${metric("Virtual Disk", "29%", 29)}${metric("Network", "4.2 MB/s", 56)}${metric("Open Windows", String(visibleWindowCount()), Math.min(100, visibleWindowCount() * 18))}${metric("Core Apps", String(getVisibleApps().length), 100)}<div class="monitor-processes">${renderProcessList()}</div></div>`;
}

function hydrateMonitor(win) {
  win.addEventListener("click", (event) => {
    const button = event.target.closest("[data-focus-process]");
    if (button) focusWindow(button.dataset.focusProcess);
  });
}

function updateMonitorMetrics() {
  $$("[data-monitor]").forEach((panel) => {
    const values = [random(8, 76), random(28, 68), 29, random(1, 96), visibleWindowCount(), getVisibleApps().length];
    panel.innerHTML = metric("CPU Load", `${values[0]}%`, values[0]) + metric("Memory", `${values[1]}%`, values[1]) + metric("Virtual Disk", "29%", 29) + metric("Network", `${values[3]} KB/s`, values[3]) + metric("Open Windows", String(values[4]), Math.min(100, values[4] * 18)) + metric("Core Apps", String(values[5]), 100) + `<div class="monitor-processes">${renderProcessList()}</div>`;
  });
}

function metric(label, value, width) {
  return `<div class="metric monitor-card"><div class="metric-head"><span>${label}</span><strong>${value}</strong></div><div class="progress"><span style="width:${width}%"></span></div><small>${width}% activity</small></div>`;
}

function visibleWindowCount() {
  return [...state.windows.values()].filter((entry) => entry.workspace === state.workspace).length;
}

function renderProcessList() {
  const rows = [...state.windows.entries()]
    .filter(([, entry]) => entry.workspace === state.workspace)
    .map(([id, entry], index) => `<div class="process-row"><span>${String(index + 24).padStart(2, "0")}</span><strong>${entry.app.name}</strong><button data-focus-process="${id}" type="button">Focus</button></div>`)
    .join("");
  return `<div class="monitor-section-title">Running on workspace ${state.workspace}</div>${rows || `<div class="process-row empty"><strong>No running apps</strong><span>Open an app to see it here.</span></div>`}`;
}

function renderPackages() {
  return `<div class="toolbar"><button data-install-all>Install selected</button><button data-toast="Package index refreshed">Refresh</button></div><div class="panel-grid">${apps.slice(0, 24).map((app) => `<div class="package"><strong>${app.name}</strong><p>${app.category}</p><button class="action" data-toast="${app.name} installed">Install</button></div>`).join("")}</div>`;
}

function hydratePackages(win) {
  $("[data-install-all]", win).addEventListener("click", () => showToast("Selected packages installed"));
}

function renderSpreadsheet() {
  const rows = Array.from({ length: 10 }, (_, r) => `<tr><th>${r + 1}</th>${Array.from({ length: 6 }, (_, c) => `<td><input value="${r === 0 ? ["Q1", "Q2", "Q3", "Q4", "Total", "Status"][c] : c === 4 ? (r * 12) : ""}"></td>`).join("")}</tr>`).join("");
  return `<div class="toolbar"><button data-toast="Sheet saved">Save</button><button data-toast="Formula recalculated">Recalculate</button></div><table class="spreadsheet"><tbody>${rows}</tbody></table>`;
}

function renderPaint() {
  return `<div class="toolbar"><input data-color type="color" value="#2459a6"><button data-clear-canvas>Clear</button></div><canvas class="paint-canvas" data-canvas width="900" height="420"></canvas>`;
}

function hydratePaint(win) {
  const canvas = $("[data-canvas]", win);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let drawing = false;
  canvas.addEventListener("pointerdown", () => drawing = true);
  canvas.addEventListener("pointerup", () => drawing = false);
  canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = $("[data-color]", win).value;
    ctx.beginPath();
    ctx.arc((event.clientX - rect.left) * (canvas.width / rect.width), (event.clientY - rect.top) * (canvas.height / rect.height), 5, 0, Math.PI * 2);
    ctx.fill();
  });
  $("[data-clear-canvas]", win).addEventListener("click", () => ctx.clearRect(0, 0, canvas.width, canvas.height));
}

function renderMarkdown() {
  return `<div class="split"><textarea class="note-area" data-md># WebLinux\n\n- desktop\n- terminal\n- apps</textarea><div class="browser-frame" data-preview></div></div>`;
}

function hydrateMarkdown(win) {
  const source = $("[data-md]", win);
  const preview = $("[data-preview]", win);
  const draw = () => {
    preview.innerHTML = source.value
      .replace(/^# (.*)$/gm, "<h1>$1</h1>")
      .replace(/^- (.*)$/gm, "<li>$1</li>")
      .replace(/\n/g, "<br>");
  };
  source.addEventListener("input", draw);
  draw();
}

function renderCode() {
  return `<div class="toolbar"><button data-run-ide>Run</button><button data-test-ide>Test</button><button data-new-project>New Project</button></div><div class="split"><textarea class="editor-area" data-ide-source>function boot() {\n  mount('/home');\n  startDesktop();\n}\n\nboot();</textarea><pre class="browser-frame" data-ide-output>Ready.</pre></div>`;
}

function hydrateCode(win) {
  $("[data-run-ide]", win).addEventListener("click", () => {
    $("[data-ide-output]", win).textContent = "Run completed.";
  });
  $("[data-test-ide]", win).addEventListener("click", () => {
    $("[data-ide-output]", win).textContent = "Tests passed.";
  });
  $("[data-new-project]", win).addEventListener("click", () => {
    createDirectory("/home/user/Projects");
    createFile("/home/user/Projects/index.html", "<!doctype html>");
    createFile("/home/user/Projects/styles.css", "body{}");
    createFile("/home/user/Projects/app.js", "console.log('hello');");
    showToast("Starter project created");
  });
}

function renderGame() {
  return `<div class="toolbar"><button data-new-game>New</button><span data-game-status>Find the safe squares</span></div><div class="calc-grid" data-game-board>${Array.from({ length: 25 }, (_, i) => `<button data-cell="${i}">?</button>`).join("")}</div>`;
}

function hydrateGame(win) {
  let mine = random(0, 24);
  const status = $("[data-game-status]", win);
  const reset = () => {
    mine = random(0, 24);
    status.textContent = "Find the safe squares";
    $$("[data-cell]", win).forEach((cell) => {
      cell.textContent = "?";
      cell.disabled = false;
    });
  };
  $("[data-new-game]", win).addEventListener("click", reset);
  $$("[data-cell]", win).forEach((cell) => cell.addEventListener("click", () => {
    const hit = Number(cell.dataset.cell) === mine;
    cell.textContent = hit ? "X" : String(random(1, 4));
    cell.disabled = true;
    status.textContent = hit ? "System panic. New game?" : "Safe";
  }));
}

function renderApi() {
  return `<div class="toolbar"><select data-method><option>GET</option><option>POST</option></select><input data-endpoint value="/api/status"><button data-send-api>Send</button></div><pre class="browser-frame" data-api-output>{ "ready": true }</pre>`;
}

function hydrateApi(win) {
  $("[data-send-api]", win).addEventListener("click", () => {
    $("[data-api-output]", win).textContent = JSON.stringify({ ok: true, method: $("[data-method]", win).value, endpoint: $("[data-endpoint]", win).value, time: new Date().toISOString() }, null, 2);
  });
}

function renderJson() {
  return `<div class="toolbar"><button data-format-json>Format</button></div><textarea class="note-area" data-json>{"name":"WebLinux","apps":${apps.length}}</textarea>`;
}

function hydrateJson(win) {
  $("[data-format-json]", win).addEventListener("click", () => {
    const area = $("[data-json]", win);
    try {
      area.value = JSON.stringify(JSON.parse(area.value), null, 2);
    } catch {
      showToast("Invalid JSON");
    }
  });
}

function renderRegex() {
  return `<div class="toolbar"><input data-pattern value="web\\w+"><button data-test-regex>Test</button></div><textarea class="note-area" data-regex-text>weblinux webshell desktop browser</textarea><div class="message" data-regex-result></div>`;
}

function hydrateRegex(win) {
  $("[data-test-regex]", win).addEventListener("click", () => {
    const regex = new RegExp($("[data-pattern]", win).value, "gi");
    const matches = $("[data-regex-text]", win).value.match(regex) || [];
    $("[data-regex-result]", win).textContent = `${matches.length} matches: ${matches.join(", ")}`;
  });
}

function renderGeneric(app) {
  const templates = {
    images: "Browse albums, inspect metadata, and run a quick slideshow.",
    music: "Queue tracks, adjust volume, and simulate playback.",
    video: "Open local clips with timeline and caption controls.",
    camera: "Preview virtual camera and capture a frame.",
    maps: "Search routes, pin locations, and measure distance.",
    weather: "Five-day forecast with local browser climate data.",
    clock: "World clocks, timer, stopwatch, and alarms.",
    contacts: "Local address book with groups and quick mail.",
    chat: "Team rooms, direct messages, and local notifications.",
    database: "Tables, queries, indexes, and import tools.",
    git: "Branches, commits, status, and diff viewer.",
    docker: "Containers, images, volumes, and logs.",
    network: "Adapters, DNS, proxy, bandwidth, and diagnostics.",
    firewall: "Inbound and outbound rules with profiles.",
    disk: "Partitions, usage, mount points, and repair tools.",
    archive: "Create, extract, and inspect archives.",
    pdf: "Read documents with search and page thumbnails.",
    passwords: "Vault entries, generator, and security audit.",
    ssh: "Saved hosts and interactive session log.",
    ftp: "Remote file browser and transfer queue.",
    bluetooth: "Pair devices and manage audio routing.",
    printer: "Queues, drivers, test page, and supplies.",
    scanner: "Preview bed, resolution, and scan queue.",
    logs: "Filter kernel, auth, app, and network logs.",
    backup: "Snapshots, restore points, and retention policy.",
    updates: "Available updates and restart scheduling.",
    help: "Manual pages and guided troubleshooting.",
    store: "Discover and install WebLinux applications.",
    dictionary: "Definitions, synonyms, and pronunciation notes.",
    translator: "Translate text between local language packs.",
    fonts: "Preview and enable installed fonts.",
    theme: "Build palettes and export desktop themes.",
    users: "Accounts, groups, roles, and session controls.",
    processes: "Signals, priority, CPU, and memory details.",
    services: "Enable, disable, restart, and inspect daemons.",
    cron: "Create scheduled jobs with next-run preview."
  };
  return `<div class="toolbar"><button data-toast="${app.name} refreshed">Refresh</button><button data-toast="${app.name} action completed">Apply</button><button data-toast="${app.name} exported">Export</button></div><div class="panel-grid"><div class="metric"><strong>${app.name}</strong><span>${app.category}</span><p>${templates[app.type] || "Application workspace with local controls."}</p></div>${genericCards(app)}</div>`;
}

function genericCards(app) {
  return Array.from({ length: 5 }, (_, i) => `<div class="metric"><strong>${["Ready", "Active", "Local", "Synced", "Secure"][i]}</strong><span>${app.name} module ${i + 1}</span><div class="progress"><span style="width:${20 + i * 14}%"></span></div></div>`).join("");
}

function hydrateGeneric(win) {
  $$("[data-toast]", win).forEach((button) => button.addEventListener("click", () => showToast(button.dataset.toast)));
}

function getVisibleApps() {
  const core = apps.filter((app) => ["terminal", "files", "editor", "browser", "tasks", "notes", "settings", "monitor", "packages", "code"].includes(app.id));
  return core;
}

function parseCommand(command) {
  const parts = [];
  let current = "";
  let quoted = false;
  for (const char of command) {
    if (char === '"') {
      quoted = !quoted;
      continue;
    }
    if (!quoted && /\s/.test(char)) {
      if (current) parts.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  if (current) parts.push(current);
  return parts;
}

function saveState() {
  const snapshot = {
    version: state.version,
    filesystem: state.filesystem,
    terminal: state.terminal,
    tasks: state.tasks,
    notes: state.notes,
    theme: state.theme,
    installedOptionalApps: state.installedOptionalApps,
    bootEnabled: state.bootEnabled
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

function loadState(forceFresh = false) {
  if (!forceFresh) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...defaultState(),
          ...parsed,
          filesystem: parsed.filesystem || structuredClone(defaultFilesystem),
          terminal: {
            ...defaultState().terminal,
            ...(parsed.terminal || {})
          }
        };
      }
    } catch {
      // fall through to defaults
    }
  }
  const fresh = defaultState();
  saveSnapshot(fresh);
  return fresh;
}

function saveSnapshot(snapshot) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    version: snapshot.version,
    filesystem: snapshot.filesystem,
    terminal: snapshot.terminal,
    tasks: snapshot.tasks,
    notes: snapshot.notes,
    theme: snapshot.theme,
    installedOptionalApps: snapshot.installedOptionalApps,
    bootEnabled: snapshot.bootEnabled
  }));
}

function removePath(path) {
  const target = normalizePath(path);
  const parts = target.split("/").filter(Boolean);
  const name = parts.pop();
  const parent = getPath(`/${parts.join("/")}`);
  if (!parent || typeof parent !== "object" || !name) return `rm: cannot remove '${path}'`;
  delete parent[name];
  saveState();
  return "";
}

function movePath(from, to) {
  const source = normalizePath(from);
  const destination = normalizePath(to);
  const sourceParts = source.split("/").filter(Boolean);
  const sourceName = sourceParts.pop();
  const sourceParent = getPath(`/${sourceParts.join("/")}`);
  const targetParts = destination.split("/").filter(Boolean);
  const targetName = targetParts.pop();
  const targetParent = getPath(`/${targetParts.join("/")}`);
  if (!sourceParent || !targetParent || typeof sourceParent !== "object" || typeof targetParent !== "object") return `mv: invalid path`;
  targetParent[targetName] = sourceParent[sourceName];
  delete sourceParent[sourceName];
  saveState();
  return "";
}

function copyPath(from, to) {
  const value = getPath(from);
  const destination = normalizePath(to);
  const parts = destination.split("/").filter(Boolean);
  const name = parts.pop();
  const parent = getPath(`/${parts.join("/")}`);
  if (!parent || typeof parent !== "object") return `cp: invalid path`;
  parent[name] = structuredClone(value);
  saveState();
  return "";
}

function treePath(path, indent = "") {
  const node = getPath(path);
  if (!node || typeof node !== "object") return `${indent}${path}`;
  return Object.entries(node).map(([key, value]) => `${indent}${key}${typeof value === "object" ? "/\n" + treePath(joinPath(path, key), `${indent}  `) : ""}`).join("\n");
}

function summarizeFile(value) {
  return typeof value === "string" ? value.slice(0, 60) : "Folder";
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function tickClock() {
  $("#clockButton").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
