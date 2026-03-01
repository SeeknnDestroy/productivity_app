const inboxFormElement = document.getElementById("inbox-form");
const inboxListElement = document.getElementById("inbox-list");
const inboxTemplateElement = document.getElementById("inbox-item-template");

const state = {
  inboxItems: [],
};

const handleError = async (response) => {
  const payload = await response.json().catch(() => ({ message: "Bilinmeyen hata" }));
  const message = payload?.message || "Islem basarisiz oldu";
  throw new Error(message);
};

const createInboxItem = async ({ title, note }) => {
  const response = await fetch("/api/v1/inbox/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, note }),
  });
  if (!response.ok) await handleError(response);
  return response.json();
};

const fetchInboxItems = async () => {
  const response = await fetch("/api/v1/inbox/items");
  if (!response.ok) await handleError(response);
  return response.json();
};

const clarifyInboxItem = async ({ inboxItemId, targetType }) => {
  const response = await fetch(`/api/v1/inbox/items/${inboxItemId}/clarify`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ target_type: targetType, payload: {} }),
  });
  if (!response.ok) await handleError(response);
  return response.json();
};

const formatDatetime = (isoValue) => {
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.valueOf())) return isoValue;
  return parsed.toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
};

const renderInboxItems = () => {
  inboxListElement.innerHTML = "";

  if (!state.inboxItems.length) {
    const emptyElement = document.createElement("li");
    emptyElement.textContent = "Inbox bos. Ilk girdiyi ekleyebilirsin.";
    inboxListElement.appendChild(emptyElement);
    return;
  }

  state.inboxItems.forEach((item) => {
    const itemFragment = inboxTemplateElement.content.cloneNode(true);
    const itemRootElement = itemFragment.querySelector(".inbox_item");
    const titleElement = itemFragment.querySelector(".inbox_title");
    const noteElement = itemFragment.querySelector(".inbox_note");
    const metaElement = itemFragment.querySelector(".inbox_meta");
    const targetSelectElement = itemFragment.querySelector(".clarify_target");
    const clarifyButtonElement = itemFragment.querySelector(".clarify_button");

    titleElement.textContent = item.title;
    noteElement.textContent = item.note || "Not yok";
    metaElement.textContent = item.is_clarified
      ? `Netlestirildi: ${item.clarified_type}`
      : `Yakalama zamani: ${formatDatetime(item.captured_at)}`;

    if (item.is_clarified) {
      targetSelectElement.disabled = true;
      clarifyButtonElement.disabled = true;
      clarifyButtonElement.textContent = "Tamamlandi";
      itemRootElement.style.opacity = "0.7";
    }

    clarifyButtonElement.addEventListener("click", async () => {
      try {
        clarifyButtonElement.disabled = true;
        await clarifyInboxItem({ inboxItemId: item.id, targetType: targetSelectElement.value });
        await loadInboxItems();
      } catch (error) {
        window.alert(error.message);
        clarifyButtonElement.disabled = false;
      }
    });

    inboxListElement.appendChild(itemFragment);
  });
};

const loadInboxItems = async () => {
  try {
    state.inboxItems = await fetchInboxItems();
    renderInboxItems();
  } catch (error) {
    window.alert(error.message);
  }
};

inboxFormElement.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = document.getElementById("inbox-title").value.trim();
  const note = document.getElementById("inbox-note").value.trim();

  if (!title) return;

  try {
    await createInboxItem({ title, note: note || null });
    inboxFormElement.reset();
    await loadInboxItems();
  } catch (error) {
    window.alert(error.message);
  }
});

loadInboxItems();
