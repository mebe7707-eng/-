const listEl = document.getElementById("task-list");
const formEl = document.getElementById("new-task");
const inputEl = document.getElementById("new-task-input");
const statusEl = document.getElementById("status");
const countEl = document.getElementById("count");

/** @typedef {{ id: string, title: string, done: boolean, createdAt: number }} Task */

function setStatus(message) {
  statusEl.textContent = message ?? "";
}

async function api(path, options) {
  const res = await fetch(path, options);
  if (!res.ok && res.status !== 204) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore parse errors */
    }
    throw new Error(message);
  }
  return res.status === 204 ? null : res.json();
}

function render(tasks) {
  listEl.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No tasks yet. Add your first one above.";
    listEl.appendChild(empty);
  }

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = `task${task.done ? " task--done" : ""}`;

    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "task__check";
    check.checked = task.done;
    check.setAttribute("aria-label", `Mark "${task.title}" done`);
    check.addEventListener("change", () => toggle(task, check.checked));

    const title = document.createElement("span");
    title.className = "task__title";
    title.textContent = task.title;

    const del = document.createElement("button");
    del.className = "task__delete";
    del.type = "button";
    del.textContent = "\u00d7";
    del.setAttribute("aria-label", `Delete "${task.title}"`);
    del.addEventListener("click", () => remove(task));

    item.append(check, title, del);
    listEl.appendChild(item);
  }

  const done = tasks.filter((t) => t.done).length;
  countEl.textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"} · ${done} done`;
}

async function refresh() {
  try {
    const tasks = await api("/api/tasks");
    render(tasks);
  } catch (err) {
    setStatus(err.message);
  }
}

async function toggle(task, done) {
  setStatus("");
  try {
    await api(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ done }),
    });
    await refresh();
  } catch (err) {
    setStatus(err.message);
  }
}

async function remove(task) {
  setStatus("");
  try {
    await api(`/api/tasks/${task.id}`, { method: "DELETE" });
    await refresh();
  } catch (err) {
    setStatus(err.message);
  }
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = inputEl.value.trim();
  if (!title) return;
  setStatus("");
  try {
    await api("/api/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title }),
    });
    inputEl.value = "";
    inputEl.focus();
    await refresh();
  } catch (err) {
    setStatus(err.message);
  }
});

refresh();
