const authView = document.getElementById("authView");
const appView = document.getElementById("appView");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const authStatus = document.getElementById("authStatus");
const noteStatus = document.getElementById("noteStatus");
const welcomeText = document.getElementById("welcomeText");
const notesList = document.getElementById("notesList");
const noteCount = document.getElementById("noteCount");
const noteForm = document.getElementById("noteForm");
const noteId = document.getElementById("noteId");
const titleInput = document.getElementById("titleInput");
const contentInput = document.getElementById("contentInput");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const searchInput = document.getElementById("searchInput");

let notes = [];
let currentUser = null;

const esc = (s) => { const d = document.createElement("div"); d.textContent = s ?? ""; return d.innerHTML; };
const setStatus = (el, msg, type = "") => { el.textContent = msg; el.className = `status ${type}`.trim(); };

function showAuth() {
  authView.classList.remove("hidden");
  appView.classList.add("hidden");
}
function showApp() {
  authView.classList.add("hidden");
  appView.classList.remove("hidden");
  welcomeText.textContent = `Signed in as ${currentUser.username}`;
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function renderNotes() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = q ? notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) : notes;
  noteCount.textContent = String(filtered.length);
  if (!filtered.length) {
    notesList.innerHTML = `<p class="empty">${notes.length ? "No notes match your search." : "No notes yet. Create your first note."}</p>`;
    return;
  }
  notesList.innerHTML = filtered.map(n => `
    <article class="note">
      <h4>${esc(n.title || "Untitled")}</h4>
      <p>${esc(n.content)}</p>
      <div class="meta">Updated: ${esc(n.updated_at)}</div>
      <div class="note-actions">
        <button class="btn ghost small" data-action="edit" data-id="${n.id}">Edit</button>
        <button class="btn ghost small danger" data-action="delete" data-id="${n.id}">Delete</button>
      </div>
    </article>`).join("");
}

async function loadNotes() {
  notes = await api("/api/notes");
  renderNotes();
}

function resetForm() {
  noteId.value = "";
  titleInput.value = "";
  contentInput.value = "";
  formTitle.textContent = "New Note";
  saveBtn.textContent = "Save Note";
  cancelEditBtn.classList.add("hidden");
}

function startEdit(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;
  noteId.value = String(note.id);
  titleInput.value = note.title;
  contentInput.value = note.content;
  formTitle.textContent = "Edit Note";
  saveBtn.textContent = "Update Note";
  cancelEditBtn.classList.remove("hidden");
  contentInput.focus();
}

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    loginForm.classList.toggle("hidden", tab !== "login");
    signupForm.classList.toggle("hidden", tab !== "signup");
    setStatus(authStatus, "");
  });
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(loginForm);
  setStatus(authStatus, "Logging in...");
  try {
    const data = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }) });
    currentUser = data.user;
    loginForm.reset();
    showApp();
    await loadNotes();
  } catch (err) { setStatus(authStatus, err.message, "error"); }
});

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(signupForm);
  setStatus(authStatus, "Creating account...");
  try {
    const data = await api("/api/auth/signup", { method: "POST", body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }) });
    currentUser = data.user;
    signupForm.reset();
    showApp();
    await loadNotes();
  } catch (err) { setStatus(authStatus, err.message, "error"); }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await fetch("/api/auth/logout", { method: "POST" });
  currentUser = null;
  notes = [];
  resetForm();
  setStatus(noteStatus, "");
  showAuth();
});

noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = { title: titleInput.value.trim(), content: contentInput.value.trim() };
  if (!payload.content) return setStatus(noteStatus, "Note content is required.", "error");
  saveBtn.disabled = true;
  const id = noteId.value;
  setStatus(noteStatus, id ? "Updating..." : "Saving...");
  try {
    if (id) await api(`/api/notes/${id}`, { method: "PUT", body: JSON.stringify(payload) });
    else await api("/api/notes", { method: "POST", body: JSON.stringify(payload) });
    resetForm();
    setStatus(noteStatus, id ? "Note updated." : "Note saved.", "success");
    await loadNotes();
  } catch (err) { setStatus(noteStatus, err.message, "error"); }
  finally { saveBtn.disabled = false; }
});

cancelEditBtn.addEventListener("click", () => { resetForm(); setStatus(noteStatus, ""); });
searchInput.addEventListener("input", renderNotes);

notesList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === "edit") return startEdit(id);
  if (btn.dataset.action === "delete") {
    if (!confirm("Delete this note?")) return;
    try {
      await api(`/api/notes/${id}`, { method: "DELETE" });
      if (String(noteId.value) === String(id)) resetForm();
      setStatus(noteStatus, "Note deleted.", "success");
      await loadNotes();
    } catch (err) { setStatus(noteStatus, err.message, "error"); }
  }
});

async function init() {
  try {
    const data = await api("/api/auth/me");
    if (data.authenticated) {
      currentUser = data.user;
      showApp();
      await loadNotes();
    } else {
      showAuth();
    }
  } catch {
    showAuth();
  }
}

init();
