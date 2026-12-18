const MAX_LENGTH = 1000;

// Calls the Flask API and returns { ok, status, data }. Never throws so callers handle every failure uniformly.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Extracts a readable error message from server responses.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const saveButton = document.getElementById("save");
const charCount = document.getElementById("char-count");
const message = document.getElementById("message");
const list = document.getElementById("notes");
const notesCount = document.getElementById("notes-count");
const loadingState = document.getElementById("loading-state");
const emptyState = document.getElementById("empty");
const apiStatus = document.getElementById("api-status");

let isSaving = false;

function setStatus(state, label) {
  apiStatus.className = `status-pill status-${state}`;
  apiStatus.querySelector(".status-label").textContent = label;
}

function showMessage(text, type) {
  if (!text) {
    message.hidden = true;
    message.textContent = "";
    message.className = "feedback";
    return;
  }
  message.textContent = text;
  message.className = `feedback ${type}`;
  message.hidden = false;
}

function updateCharCount() {
  const length = textBox.value.length;
  charCount.textContent = `${length} / ${MAX_LENGTH}`;
  charCount.classList.toggle("near-limit", length >= 900);
}

// Converts SQLite UTC timestamp ("YYYY-MM-DD HH:MM:SS") to readable local date/time.
function formatTimestamp(utcText) {
  if (!utcText) return "";
  const iso = utcText.includes("T") ? utcText : `${utcText.replace(" ", "T")}Z`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return utcText;
  }
  return parsed.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function renderNotes(notes) {
  list.replaceChildren();
  const count = notes.length;
  notesCount.textContent = count === 1 ? "1 note" : `${count} notes`;
  emptyState.hidden = count > 0;

  for (const note of notes) {
    const item = document.createElement("li");
    item.className = "note-card";

    const body = document.createElement("p");
    body.className = "note-body";
    body.textContent = note.text;

    const meta = document.createElement("div");
    meta.className = "note-meta";

    const time = document.createElement("time");
    time.dateTime = note.created_at || "";
    time.title = note.created_at ? `UTC: ${note.created_at}` : "";
    time.textContent = formatTimestamp(note.created_at);

    meta.appendChild(time);
    item.append(body, meta);
    list.appendChild(item);
  }
}

async function loadNotes(showLoading = false) {
  if (showLoading) {
    loadingState.hidden = false;
    emptyState.hidden = true;
  }

  const result = await api("GET", "/notes");
  loadingState.hidden = true;

  if (result.ok && Array.isArray(result.data)) {
    setStatus("online", "Online");
    renderNotes(result.data);
    return true;
  }

  if (result.status === 0) {
    setStatus("offline", "Offline");
  }
  showMessage(errorText(result.data), "error");
  return false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isSaving) return;

  const trimmed = textBox.value.trim();
  if (!trimmed) {
    showMessage("Write something before saving.", "error");
    textBox.focus();
    return;
  }

  isSaving = true;
  saveButton.disabled = true;
  saveButton.textContent = "Saving...";
  showMessage("", "");

  try {
    const result = await api("POST", "/notes", { text: textBox.value });
    if (result.ok) {
      setStatus("online", "Online");
      textBox.value = "";
      updateCharCount();
      showMessage("Note saved successfully.", "success");
      await loadNotes(false);
    } else {
      if (result.status === 0) {
        setStatus("offline", "Offline");
      }
      showMessage(errorText(result.data), "error");
    }
  } finally {
    isSaving = false;
    saveButton.disabled = false;
    saveButton.textContent = "Save Note";
  }
});

textBox.addEventListener("input", () => {
  updateCharCount();
  if (message.classList.contains("error")) {
    showMessage("", "");
  }
});

textBox.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    form.requestSubmit();
  }
});

updateCharCount();
loadNotes(true);
