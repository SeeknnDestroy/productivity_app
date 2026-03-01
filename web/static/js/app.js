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
  dashboardCardsElement: document.getElementById("dashboard-cards"),
  trendChartElement: document.getElementById("trend-chart"),
  reviewTitleElement: document.getElementById("review-title"),
  reviewChecklistElement: document.getElementById("review-checklist"),
  habitFormElement: document.getElementById("habit-form"),
  habitListElement: document.getElementById("habit-list"),
  habitTemplateElement: document.getElementById("habit-item-template"),
  seedDemoButtonElement: document.getElementById("seed-demo-button"),
  seedEmptyButtonElement: document.getElementById("seed-empty-button"),
  resetButtonElement: document.getElementById("reset-button"),
};

const state = {
  inboxItems: [],
  projects: [],
  tasks: [],
  dashboard: null,
  reviewSummary: null,
  habitSummary: [],
  trendChart: null,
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

const renderDashboardCards = () => {
  selectors.dashboardCardsElement.innerHTML = "";
  if (!state.dashboard?.cards?.length) {
    selectors.dashboardCardsElement.innerHTML = "<p>Metrik yok.</p>";
    return;
  }

  state.dashboard.cards.forEach((card) => {
    const cardElement = document.createElement("article");
    cardElement.className = "metric_card";
    cardElement.innerHTML = `<p>${card.label}</p><strong>${card.value}</strong>`;
    selectors.dashboardCardsElement.appendChild(cardElement);
  });
};

const renderTrendChart = () => {
  if (!window.Chart || !selectors.trendChartElement) return;
  const trendPoints = state.dashboard?.weekly_trend || [];
  const labels = trendPoints.map((point) => formatDate(point.date));
  const values = trendPoints.map((point) => point.count);

  if (state.trendChart) {
    state.trendChart.destroy();
  }

  state.trendChart = new window.Chart(selectors.trendChartElement, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Check-in",
          data: values,
          borderColor: "#0f766e",
          backgroundColor: "#0f766e33",
          tension: 0.32,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, ticks: { precision: 0 } },
      },
    },
  });
};

const renderReviewSummary = () => {
  selectors.reviewChecklistElement.innerHTML = "";
  if (!state.reviewSummary) {
    selectors.reviewTitleElement.textContent = "Review verisi yok.";
    return;
  }

  selectors.reviewTitleElement.textContent = `${state.reviewSummary.week_key} | Tamamlanma: %${state.reviewSummary.completion_rate} | Geciken: ${state.reviewSummary.overdue_count}`;

  state.reviewSummary.checklist.forEach((checkItem) => {
    const lineItem = document.createElement("li");
    lineItem.className = "entity_item";
    lineItem.innerHTML = `<strong>${checkItem.label}</strong><small class="entity_meta">${checkItem.value}</small>`;
    selectors.reviewChecklistElement.appendChild(lineItem);
  });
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
      await loadAll();
    });

    itemFragment.querySelector(".task_done_button").addEventListener("click", async () => {
      await request({ url: `/api/v1/tasks/${item.id}`, method: "PATCH", body: { status: "done" } });
      await loadAll();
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
      await loadAll();
    });

    selectors.taskListElement.appendChild(itemFragment);
  });
};

const renderHabits = () => {
  selectors.habitListElement.innerHTML = "";
  if (!state.habitSummary.length) {
    selectors.habitListElement.innerHTML = "<li>Aliskanlik yok.</li>";
    return;
  }

  state.habitSummary.forEach((habit) => {
    const habitFragment = selectors.habitTemplateElement.content.cloneNode(true);
    habitFragment.querySelector(".entity_title").textContent = habit.name;
    habitFragment.querySelector(
      ".entity_meta"
    ).textContent = `Siklik: ${habit.frequency} | Seri: ${habit.current_streak} | En iyi: ${habit.longest_streak} | Haftalik oran: %${habit.weekly_completion_rate}`;

    habitFragment.querySelector(".habit_checkin_button").addEventListener("click", async () => {
      try {
        await request({
          url: `/api/v1/habits/${habit.habit_id}/checkins`,
          method: "POST",
          body: {},
        });
        await loadAll();
      } catch (error) {
        window.alert(error.message);
      }
    });

    selectors.habitListElement.appendChild(habitFragment);
  });
};

const loadDashboard = async () => {
  [state.dashboard, state.reviewSummary] = await Promise.all([
    request({ url: "/api/v1/dashboard/overview" }),
    request({ url: "/api/v1/review/weekly" }),
  ]);
  renderDashboardCards();
  renderTrendChart();
  renderReviewSummary();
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

const loadHabits = async () => {
  const summary = await request({ url: "/api/v1/habits/summary" });
  state.habitSummary = summary.items || [];
  renderHabits();
};

const loadAll = async () => {
  try {
    await Promise.all([loadDashboard(), loadInbox(), loadProjects(), loadTasks(), loadHabits()]);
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
    await loadAll();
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
    await loadAll();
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
    await loadAll();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.habitFormElement.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("habit-name").value.trim();
  const frequency = document.getElementById("habit-frequency").value;
  if (!name) return;

  try {
    await request({
      url: "/api/v1/habits",
      method: "POST",
      body: { name, frequency },
    });
    selectors.habitFormElement.reset();
    await loadAll();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.seedDemoButtonElement.addEventListener("click", async () => {
  try {
    const result = await request({
      url: "/api/v1/system/seed",
      method: "POST",
      body: { mode: "demo" },
    });
    window.alert(result.message);
    await loadAll();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.seedEmptyButtonElement.addEventListener("click", async () => {
  try {
    const result = await request({
      url: "/api/v1/system/seed",
      method: "POST",
      body: { mode: "empty" },
    });
    window.alert(result.message);
    await loadAll();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.resetButtonElement.addEventListener("click", async () => {
  try {
    const result = await request({
      url: "/api/v1/system/reset",
      method: "POST",
      body: {},
    });
    window.alert(result.message);
    await loadAll();
  } catch (error) {
    window.alert(error.message);
  }
});

selectors.taskStatusFilterElement.addEventListener("change", loadTasks);

loadAll();
