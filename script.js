const searchInput = document.querySelector("#support-search");
const faqItems = [...document.querySelectorAll(".faq-item")];
const tabs = [...document.querySelectorAll(".tab")];
const emptyState = document.querySelector("#empty-state");
const ticketForm = document.querySelector("#ticket-form");
const formNote = document.querySelector("#form-note");

let activeCategory = "all";

const iconDefinitions = {
  activity: [
    ["path", { d: "M22 12h-4l-3 9L9 3l-3 9H2" }],
  ],
  "book-open": [
    ["path", { d: "M12 7v14" }],
    ["path", { d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3z" }],
    ["path", { d: "M21 18a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3z" }],
  ],
  "chevron-down": [
    ["path", { d: "m6 9 6 6 6-6" }],
  ],
  headphones: [
    ["path", { d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" }],
  ],
  mail: [
    ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }],
    ["path", { d: "m22 7-8.97 5.7a2 2 0 0 1-2.06 0L2 7" }],
  ],
  "message-circle": [
    ["path", { d: "M7.9 20A9 9 0 1 0 4 16.1L2 22z" }],
  ],
  "message-square": [
    ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }],
  ],
  search: [
    ["circle", { cx: "11", cy: "11", r: "8" }],
    ["path", { d: "m21 21-4.3-4.3" }],
  ],
  send: [
    ["path", { d: "m22 2-7 20-4-9-9-4Z" }],
    ["path", { d: "M22 2 11 13" }],
  ],
};

const refreshIcons = () => {
  if (window.lucide) {
    window.lucide.createIcons();
    return;
  }

  document.querySelectorAll("[data-lucide]").forEach((icon) => {
    const definition = iconDefinitions[icon.dataset.lucide];
    if (!definition) {
      return;
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    definition.forEach(([tag, attributes]) => {
      const child = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.entries(attributes).forEach(([key, value]) => child.setAttribute(key, value));
      svg.appendChild(child);
    });

    icon.replaceWith(svg);
  });
};

const normalize = (value) => value.trim().toLowerCase();

const filterFaqs = () => {
  const query = normalize(searchInput.value);
  let visibleCount = 0;

  faqItems.forEach((item) => {
    const categoryMatches = activeCategory === "all" || item.dataset.category === activeCategory;
    const textMatches = normalize(item.textContent).includes(query);
    const isVisible = categoryMatches && textMatches;

    item.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
    }
  });

  emptyState.hidden = visibleCount > 0;
};

faqItems.forEach((item) => {
  const toggle = item.querySelector("button");
  const answer = item.querySelector(".faq-answer");

  toggle.addEventListener("click", () => {
    const shouldOpen = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(shouldOpen));
    answer.hidden = !shouldOpen;
  });
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeCategory = tab.dataset.filter;

    tabs.forEach((item) => {
      const isActive = item === tab;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });

    filterFaqs();
  });
});

searchInput.addEventListener("input", filterFaqs);

ticketForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!ticketForm.checkValidity()) {
    ticketForm.reportValidity();
    return;
  }

  const ticketId = `SUP-${Math.floor(100000 + Math.random() * 900000)}`;
  const formData = new FormData(ticketForm);
  const savedTickets = JSON.parse(localStorage.getItem("supportTickets") || "[]");

  savedTickets.unshift({
    id: ticketId,
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    urgency: formData.get("urgency"),
    message: formData.get("message"),
    createdAt: new Date().toISOString(),
  });

  localStorage.setItem("supportTickets", JSON.stringify(savedTickets.slice(0, 5)));
  formNote.textContent = `Ticket ${ticketId} is ready. Connect this form to your help desk when you add a backend.`;
  ticketForm.reset();
});

refreshIcons();
