const selectors = {
  inboxFormElement: document.getElementById("inbox-form"),
  inboxListElement: document.getElementById("inbox-list"),
  inboxTemplateElement: document.getElementById("inbox-item-template"),
  projectFormElement: document.getElementById("project-form"),
  projectListElement: document.getElementById("project-list"),
  projectTemplateElement: document.getElementById("project-item-template"),
  taskFormElement: document.getElementById("task-form"),
  taskListElement: document.getElementById("task-list"),
  taskTemplateElement: document.getElementById("task-item-template"),
  taskStatusFilterElement: document.getElementById("task-status-filter"),
  taskProjectSelectElement: document.getElementById("task-project-id"),
};

const state = {
  inboxItems: [],
  projects: [],
  tasks: [],
};

const handleError = async (response) => {
  const payload = await response.json().catch(() => ({ message: "Bilinmeyen hata" }));
  const message = payload?.message || "Islem basarisiz oldu";
  throw new Error(message);
};

const request = async ({ url, method = "GET", body }) => {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) await handleError(response);
  return response.status === 204 ? null : response.json();
};

const formatDatetime = (isoValue) => {
  if (!isoValue) return "-";
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.valueOf())) return isoValue;
  return parsed.toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
};

const formatDate = (isoValue) => {
  if (!isoValue) return "-";
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.valueOf())) return isoValue;
  return parsed.toLocaleDateString("tr-TR", { dateStyle: "short" });
};

const renderInboxItems = () => {
  selectors.inboxListElement.innerHTML = "";

  if (!state.inboxItems.length) {
    selectors.inboxListElement.innerHTML = "<li>Inbox bos. Ilk girdiyi ekleyebilirsin.</li>";
    return;
  }

  state.inboxItems.forEach((item) => {
    const itemFragment = selectors.inboxTemplateElement.content.cloneNode(true);
    const itemRootElement = itemFragment.querySelector(".entity_item");

    itemFragment.querySelector(".entity_title").textContent = item.title;
    itemFragment.querySelector(".entity_note").textContent = item.note || "Not yok";
    itemFragment.querySelector(".entity_meta").textContent = item.is_clarified
      ? `Netlestirildi: ${item.clarified_type}`
      : `Yakalama zamani: ${formatDatetime(item.captured_at)}`;

    const targetSelectElement = itemFragment.querySelector(".clarify_target");
    const clarifyButtonElement = itemFragment.querySelector(".clarify_button");

    if (item.is_clarified) {
      targetSelectElement.disabled = true;
      clarifyButtonElement.disabled = true;
      clarifyButtonElement.textContent = "Tamamlandi";
      itemRootElement.style.opacity = "0.7";
    }

    clarifyButtonElement.addEventListener("click", async () => {
      try {
        await request({
          url: `/api/v1/inbox/items/${item.id}/clarify`,
          method: "PATCH",
          body: { target_type: targetSelectElement.value, payload: {} },
        });
        await loadAll();
      } catch (error) {
        window.alert(error.message);
      }
    });

    selectors.inboxListElement.appendChild(itemFragment);
  });
};

const renderProjects = () => {
  selectors.projectListElement.innerHTML = "";

  if (!state.projects.length) {
    selectors.projectListElement.innerHTML = "<li>Proje yok.</li>";
  }

  state.projects.forEach((item) => {
    const itemFragment = selectors.projectTemplateElement.content.cloneNode(true);
    itemFragment.querySelector(".entity_title").textContent = item.name;
    itemFragment.querySelector(".entity_meta").textContent = `Durum: ${item.status} | Hedef: ${formatDate(item.target_date)}`;

    const statusElement = itemFragment.querySelector(".project_status");
    const updateButtonElement = itemFragment.querySelector(".project_update_button");
    statusElement.value = item.status;

    updateButtonElement.addEventListener("click", async () => {
      try {
        await request({
          url: `/api/v1/projects/${item.id}`,
          method: "PATCH",
          body: { status: statusElement.value },
        });
        await loadAll();
      } catch (error) {
        window.alert(error.message);
      }
    });

    selectors.projectListElement.appendChild(itemFragment);
  });

  selectors.taskProjectSelectElement.innerHTML = "<option value=''>Projeye baglama (opsiyonel)</option>";
  state.projects.forEach((project) => {
    const optionElement = document.createElement("option");
    optionElement.value = project.id;
    optionElement.textContent = project.name;
    selectors.taskProjectSelectElement.appendChild(optionElement);
  });
};

const renderTasks = () => {
  selectors.taskListElement.innerHTML = "";

  if (!state.tasks.length) {
    selectors.taskListElement.innerHTML = "<li>Task yok.</li>";
    return;
  }

  state.tasks.forEach((item) => {
    const itemFragment = selectors.taskTemplateElement.content.cloneNode(true);
    itemFragment.querySelector(".entity_title").textContent = item.title;
    itemFragment.querySelector(".entity_meta").textContent = `Durum: ${item.status} | Oncelik: ${item.priority} | Son tarih: ${formatDate(item.due_date)} | Timebox: ${item.estimated_minutes || '-'} dk`;

    itemFragment.querySelector(".task_doing_button").addEventListener("click", async () => {
      await request({ url: `/api/v1/tasks/${item.id}`, method: "PATCH", body: { status: "doing" } });
      await loadTasks();
    });

    itemFragment.querySelector(".task_done_button").addEventListener("click", async () => {
      await request({ url: `/api/v1/tasks/${item.id}`, method: "PATCH", body: { status: "done" } });
      await loadTasks();
    });

    itemFragment.querySelector(".task_timebox_button").addEventListener("click", async () => {
      const now = new Date();
      await request({
        url: `/api/v1/tasks/${item.id}/timebox`,
        method: "POST",
        body: {
          scheduled_start: now.toISOString(),
          estimated_minutes: 30,
        },
      });
      await loadTasks();
    });

    selectors.taskListElement.appendChild(itemFragment);
  });
};

const loadInbox = async () => {
  state.inboxItems = await request({ url: "/api/v1/inbox/items" });
  renderInboxItems();
};

const loadProjects = async () => {
  state.projects = await request({ url: "/api/v1/projects" });
  renderProjects();
};

const loadTasks = async () => {
  const statusFilter = selectors.taskStatusFilterElement.value;
  const queryString = statusFilter ? `?status=${statusFilter}` : "";
  state.tasks = await request({ url: `/api/v1/tasks${queryString}` });
  renderTasks();
};

const loadAll = async () => {
  try {
    await Promise.all([loadInbox(), loadProjects(), loadTasks()]);
  } catch (error) {
    window.alert(error.message);
  }
};

selectors.inboxFormElement.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = document.getElementById("inbox-title").value.trim();
  const note = document.getElementById("inbox-note").value.trim();
  if (!title) return;

  try {
    await request({
      url: "/api/v1/inbox/items",
      method: "POST",
      body: { title, note: note || null },
    });
    selectors.inboxFormElement.reset();
    await loadInbox();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.projectFormElement.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("project-name").value.trim();
  const targetDate = document.getElementById("project-target-date").value;
  if (!name) return;

  try {
    await request({
      url: "/api/v1/projects",
      method: "POST",
      body: { name, target_date: targetDate || null },
    });
    selectors.projectFormElement.reset();
    await loadProjects();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.taskFormElement.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = document.getElementById("task-title").value.trim();
  const priority = document.getElementById("task-priority").value;
  const dueDate = document.getElementById("task-due-date").value;
  const projectIdValue = selectors.taskProjectSelectElement.value;
  if (!title) return;

  try {
    await request({
      url: "/api/v1/tasks",
      method: "POST",
      body: {
        title,
        priority,
        due_date: dueDate || null,
        project_id: projectIdValue ? Number(projectIdValue) : null,
      },
    });
    selectors.taskFormElement.reset();
    await loadTasks();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.taskStatusFilterElement.addEventListener("change", loadTasks);

loadAll();
