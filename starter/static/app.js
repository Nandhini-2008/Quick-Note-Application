// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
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

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Quick Notes page (starter). Complete every TODO.
const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const saveButton = document.getElementById("save");
const message = document.getElementById("message");
const list = document.getElementById("notes");
const empty = document.getElementById("empty");

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "error" : "muted";
}

function renderNotes(notes) {
  list.replaceChildren();
  empty.hidden = notes.length > 0;
  // TODO: for each note: create an <li>, add the text with textContent (never innerHTML),
  //       add note.created_at in a <small>, and append the <li> to the list
}

async function loadNotes() {
  // TODO: call api("GET", "/notes"); if it worked, renderNotes(result.data), otherwise showMessage(errorText(result.data), true)
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();            // stops the browser from reloading the page
  saveButton.disabled = true;
  // TODO: call api("POST", "/notes", { text: textBox.value })
  // TODO: on success clear the text box, show "Saved" and call loadNotes(); on an error show errorText(result.data)
  saveButton.disabled = false;
});

loadNotes();
