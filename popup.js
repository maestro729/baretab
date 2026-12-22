const saveBtn = document.getElementById("saveBtn");
const nameInput = document.getElementById("sessionName");
const listDiv = document.getElementById("sessionList");
const backupDiv = document.getElementById("backupList");
const toggleBackupsBtn = document.getElementById("toggleBackupsBtn");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const statusMsg = document.getElementById("statusMsg");

const INITIAL_BACKUP_LIMIT = 3;
let showAllBackups = false;

loadSessions();
loadAutoBackups();

// Save current window tabs
async function saveCurrentSession() {
  const name = nameInput.value.trim() || `Session ${new Date().toLocaleTimeString()}`;
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const urls = tabs.map(tab => tab.url);

  const data = await chrome.storage.local.get("sessions");
  const sessions = data.sessions || {};
  sessions[name] = urls;

  await chrome.storage.local.set({ sessions });
  nameInput.value = "";
  loadSessions();
  showStatus(`Saved "${name}" (${urls.length} tabs).`);
}

saveBtn.addEventListener("click", saveCurrentSession);

// Allow saving by pressing Enter inside the input
nameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") saveCurrentSession();
});

// Render saved sessions with 2-step delete confirmation
async function loadSessions() {
  const data = await chrome.storage.local.get("sessions");
  const sessions = data.sessions || {};
  const entries = Object.entries(sessions);
  listDiv.innerHTML = "";

  if (entries.length === 0) {
    listDiv.innerHTML = `<div class="empty-state">No saved sessions yet.</div>`;
    return;
  }

  for (const [name, urls] of entries) {
    const item = document.createElement("div");
    item.className = "item";

    const info = document.createElement("div");
    info.className = "item-info";
    info.innerHTML = `
      <span class="item-name" title="${name}">${name}</span>
      <span class="item-meta">${urls.length} tab${urls.length === 1 ? "" : "s"}</span>
    `;

    const actions = document.createElement("div");
    actions.className = "actions";

    const openBtn = document.createElement("button");
    openBtn.textContent = "Open";
    openBtn.onclick = () => chrome.windows.create({ url: urls });

    // 2-step delete button ("X" -> "Sure?")
    const delBtn = document.createElement("button");
    delBtn.textContent = "✕";
    let confirmTimeout = null;

    delBtn.onclick = async () => {
      if (!delBtn.classList.contains("btn-danger-confirm")) {
        delBtn.textContent = "Sure?";
        delBtn.classList.add("btn-danger-confirm");
        confirmTimeout = setTimeout(() => {
          delBtn.textContent = "✕";
          delBtn.classList.remove("btn-danger-confirm");
        }, 3000);
      } else {
        clearTimeout(confirmTimeout);
        delete sessions[name];
        await chrome.storage.local.set({ sessions });
        loadSessions();
      }
    };

    actions.appendChild(openBtn);
    actions.appendChild(delBtn);
    item.appendChild(info);
    item.appendChild(actions);
    listDiv.appendChild(item);
  }
}

// Render auto-backups with a 3-item default limit and "Show more" toggle
async function loadAutoBackups() {
  const data = await chrome.storage.local.get("autoBackups");
  const backups = data.autoBackups || [];
  backupDiv.innerHTML = "";

  if (backups.length === 0) {
    backupDiv.innerHTML = `<div class="empty-state">No auto-backups yet.</div>`;
    toggleBackupsBtn.style.display = "none";
    return;
  }

  const visibleBackups = showAllBackups ? backups : backups.slice(0, INITIAL_BACKUP_LIMIT);

  for (const backup of visibleBackups) {
    const item = document.createElement("div");
    item.className = "item";

    const info = document.createElement("div");
    info.className = "item-info";
    info.innerHTML = `
      <span class="item-name">${backup.time}</span>
      <span class="item-meta">${backup.urls.length} tab${backup.urls.length === 1 ? "" : "s"}</span>
    `;

    const openBtn = document.createElement("button");
    openBtn.textContent = "Restore";
    openBtn.onclick = () => chrome.windows.create({ url: backup.urls });

    item.appendChild(info);
    item.appendChild(openBtn);
    backupDiv.appendChild(item);
  }

  // Toggle "Show more / Show less" button if there are more than 3 backups
  if (backups.length > INITIAL_BACKUP_LIMIT) {
    const hiddenCount = backups.length - INITIAL_BACKUP_LIMIT;
    toggleBackupsBtn.style.display = "block";
    toggleBackupsBtn.textContent = showAllBackups
      ? "Show less"
      : `Show more (${hiddenCount} older)`;
  } else {
    toggleBackupsBtn.style.display = "none";
  }
}

toggleBackupsBtn.addEventListener("click", () => {
  showAllBackups = !showAllBackups;
  loadAutoBackups();
});

// --- EXPORT / IMPORT LOGIC ---
function showStatus(message, isError = false) {
  statusMsg.style.color = isError ? "#dc2626" : "#15803d";
  statusMsg.textContent = message;
  setTimeout(() => { statusMsg.textContent = ""; }, 4000);
}

exportBtn.addEventListener("click", async () => {
  const data = await chrome.storage.local.get(["sessions", "autoBackups"]);
  const exportPayload = {
    source: "BareTab",
    exportedAt: new Date().toISOString(),
    sessions: data.sessions || {},
    autoBackups: data.autoBackups || []
  };

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `baretab-backup-${dateStr}.json`;
  a.click();

  URL.revokeObjectURL(url);
  showStatus("Backup exported successfully.");
});

importBtn.addEventListener("click", () => {
  importFile.click();
});

// Supports BareTab, previous names (EasyTab/TabSafe), and Session Buddy JSON formats
importFile.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const data = await chrome.storage.local.get("sessions");
      const currentSessions = data.sessions || {};
      let importedCount = 0;

      const nativeSources = ["BareTab", "EasyTab", "TabSafe"];
      if (nativeSources.includes(parsed.source) && parsed.sessions && !Array.isArray(parsed.sessions)) {
        for (const [name, urls] of Object.entries(parsed.sessions)) {
          if (Array.isArray(urls) && urls.length > 0) {
            currentSessions[name] = urls;
            importedCount++;
          }
        }
      } else if (Array.isArray(parsed.sessions) || Array.isArray(parsed.collections)) {
        const list = parsed.sessions || parsed.collections;
        list.forEach((item, index) => {
          const urls = extractUrlsRecursively(item);
          if (urls.length > 0) {
            const name = item.name || item.title || `Imported Session ${index + 1}`;
            currentSessions[name] = urls;
            importedCount++;
          }
        });
      } else {
        showStatus("Unsupported JSON format.", true);
        return;
      }

      await chrome.storage.local.set({ sessions: currentSessions });
      loadSessions();
      showStatus(`Imported ${importedCount} session(s).`);
    } catch (err) {
      showStatus("Invalid JSON file.", true);
    } finally {
      importFile.value = "";
    }
  };

  reader.readAsText(file);
});

function extractUrlsRecursively(obj) {
  let urls = [];
  if (!obj || typeof obj !== "object") return urls;

  if (typeof obj.url === "string" && obj.url.startsWith("http")) {
    urls.push(obj.url);
  }
  for (const value of Object.values(obj)) {
    if (Array.isArray(value)) {
      value.forEach(child => { urls = urls.concat(extractUrlsRecursively(child)); });
    } else if (typeof value === "object") {
      urls = urls.concat(extractUrlsRecursively(value));
    }
  }
  return urls;
}