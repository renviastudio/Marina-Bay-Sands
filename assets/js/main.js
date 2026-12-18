const SAVED_KEY = "mbs-preview-saved";

const SEARCH_INDEX = [
  { title: "Rooms & suites", meta: "Stay", href: "stay.html" },
  { title: "Sands Collection", meta: "Stay", href: "stay.html#sands" },
  { title: "Paiza Collection", meta: "Stay", href: "stay.html#paiza" },
  { title: "Deluxe Room", meta: "Stay", href: "stay.html#deluxe" },
  { title: "Premier Room", meta: "Stay", href: "stay.html#premier" },
  { title: "Club Room", meta: "Stay", href: "stay.html#club" },
  { title: "Paiza Suite", meta: "Stay", href: "stay.html#paiza-suite" },
  { title: "Dining", meta: "Atlas of Flavour", href: "dine.html" },
  { title: "Waku Ghin", meta: "Japanese", href: "dine.html#waku-ghin" },
  { title: "CUT", meta: "Steakhouse", href: "dine.html#cut" },
  { title: "Spago", meta: "Californian", href: "dine.html#spago" },
  { title: "Mott 32", meta: "Cantonese", href: "dine.html#mott-32" },
  { title: "Bread Street Kitchen", meta: "British", href: "dine.html#bread-street" },
  { title: "CÉ LA VI", meta: "Rooftop", href: "dine.html#ce-la-vi" },
  { title: "SkyPark", meta: "Experience", href: "experiences.html#skypark" },
  { title: "Spectra", meta: "Light & water", href: "experiences.html#spectra" },
  { title: "ArtScience Museum", meta: "Experience", href: "experiences.html#museum" },
  { title: "Gardens by the Bay", meta: "Next door", href: "experiences.html#gardens" },
  { title: "Meetings", meta: "Expo", href: "experiences.html#meetings" },
  { title: "The Shoppes", meta: "Style", href: "shop.html" },
  { title: "Festive offers", meta: "This season", href: "offers.html" },
  { title: "Sands Lifestyle", meta: "Privileges", href: "offers.html#lifestyle" },
];

const LIMITS = {
  adults: [1, 8],
  children: [0, 6],
  rooms: [1, 5],
};

function loadSaved() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSaved(items) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(items));
  paintSaved();
}

function paintSaved() {
  const items = loadSaved();
  document.querySelectorAll("[data-save]").forEach((button) => {
    const on = items.some((item) => item.id === button.dataset.save);
    button.setAttribute("aria-pressed", on ? "true" : "false");
    const label = button.dataset.saveTitle || "item";
    button.setAttribute("aria-label", on ? `Remove ${label} from saved` : `Save ${label}`);
  });

  const count = document.getElementById("saved-count");
  if (count) {
    count.textContent = String(items.length);
    count.classList.toggle("hidden", items.length === 0);
  }

  const list = document.getElementById("saved-list");
  const empty = document.getElementById("saved-empty");
  if (!list || !empty) return;

  list.innerHTML = "";
  empty.classList.toggle("hidden", items.length !== 0);
  items.forEach((item) => {
    const row = document.createElement("li");
    row.className = "flex items-start justify-between gap-4 border-b border-sand py-4";
    row.innerHTML = `
      <a class="group block" href="${item.href}">
        <span class="block font-serif text-2xl leading-none group-hover:text-bronze">${item.title}</span>
        <span class="mt-1 block text-[11px] uppercase tracking-[0.18em] text-mist">${item.meta}</span>
      </a>
      <button type="button" class="text-[11px] uppercase tracking-[0.16em] text-mist hover:text-ink" data-unsave="${item.id}">Remove</button>
    `;
    list.appendChild(row);
  });
}

function toggleSave(button) {
  const id = button.dataset.save;
  const items = loadSaved();
  const index = items.findIndex((item) => item.id === id);
  if (index >= 0) items.splice(index, 1);
  else {
    items.push({
      id,
      title: button.dataset.saveTitle || id,
      meta: button.dataset.saveMeta || "",
      href: button.dataset.saveHref || "index.html",
    });
  }
  writeSaved(items);
}

function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseISO(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function formatStay(value) {
  return new Intl.DateTimeFormat("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parseISO(value));
}

function nightsBetween(start, end) {
  return Math.round((parseISO(end) - parseISO(start)) / 86400000);
}

function prepareDates(form) {
  const checkin = form.querySelector('input[name="checkin"]');
  const checkout = form.querySelector('input[name="checkout"]');
  if (!checkin || !checkout) return;

  const today = new Date();
  const start = addDays(today, 1);
  const end = addDays(today, 4);
  checkin.min = isoDate(today);
  if (!checkin.value) checkin.value = isoDate(start);
  if (!checkout.value) checkout.value = isoDate(end);
  checkout.min = isoDate(addDays(parseISO(checkin.value), 1));

  checkin.addEventListener("change", () => {
    if (!checkin.value) return;
    const minOut = addDays(parseISO(checkin.value), 1);
    checkout.min = isoDate(minOut);
    if (!checkout.value || parseISO(checkout.value) <= parseISO(checkin.value)) {
      checkout.value = isoDate(minOut);
    }
  });
}

function readCount(form, name) {
  const hidden = form.querySelector(`input[name="${name}"]`);
  return Number(hidden?.value || 0);
}

function setCount(form, name, value) {
  const [min, max] = LIMITS[name];
  const next = Math.min(max, Math.max(min, value));
  const hidden = form.querySelector(`input[name="${name}"]`);
  const label = form.querySelector(`[data-count="${name}"]`);
  if (hidden) hidden.value = String(next);
  if (label) label.textContent = String(next);
  form.querySelectorAll(`[data-step="${name}"]`).forEach((button) => {
    const dir = Number(button.dataset.dir);
    button.disabled = (dir < 0 && next <= min) || (dir > 0 && next >= max);
  });
}

function bookingMessage(form) {
  const checkin = form.querySelector('input[name="checkin"]')?.value;
  const checkout = form.querySelector('input[name="checkout"]')?.value;
  if (!checkin || !checkout) return { error: "Choose an arrival and a departure." };
  if (parseISO(checkout) <= parseISO(checkin)) return { error: "Departure has to be after arrival." };

  const adults = readCount(form, "adults");
  const children = readCount(form, "children");
  const rooms = readCount(form, "rooms");
  const nights = nightsBetween(checkin, checkout);
  const offer = form.dataset.offer;

  const params = new URLSearchParams({ checkin, checkout, adults, children, rooms });
  if (offer) params.set("offer", offer);

  const offerLine = offer ? `<p class="font-serif text-2xl text-ink">${offer}</p>` : "";
  return {
    html: `
      ${offerLine}
      <p class="text-[11px] uppercase tracking-[0.2em] text-bronze">Preview only — these dates are not held</p>
      <p class="mt-3 font-serif text-3xl leading-tight text-ink">${formatStay(checkin)} → ${formatStay(checkout)}</p>
      <p class="mt-2 text-sm text-mist">${nights} night${nights === 1 ? "" : "s"} · ${rooms} room${rooms === 1 ? "" : "s"} · ${adults} adult${adults === 1 ? "" : "s"}${children ? ` · ${children} child${children === 1 ? "" : "ren"}` : ""}</p>
      <a class="btn-line mt-5" href="stay.html?${params.toString()}">Browse rooms for this stay</a>
    `,
  };
}

function mountOverlays() {
  const root = document.createElement("div");
  root.innerHTML = `
    <div id="search-dialog" class="fixed inset-0 z-[70] hidden" role="dialog" aria-modal="true" aria-labelledby="search-title">
      <button type="button" class="absolute inset-0 bg-ink/55" data-close-overlay="search-dialog" aria-label="Close search"></button>
      <div class="relative mx-auto mt-[10vh] w-[min(680px,calc(100%-2rem))] bg-paper p-6 shadow-2xl sm:p-8">
        <div class="flex items-center justify-between gap-4">
          <h2 id="search-title" class="font-serif text-4xl">Search the resort</h2>
          <button type="button" class="text-2xl leading-none" data-close-overlay="search-dialog" aria-label="Close search">×</button>
        </div>
        <label class="sr-only" for="search-input">Search</label>
        <input id="search-input" type="search" placeholder="Rooms, Waku Ghin, SkyPark…" class="mt-6 w-full border-b border-sand bg-transparent py-3 font-serif text-2xl outline-none placeholder:text-sand" />
        <ul id="search-results" class="mt-4 max-h-80 overflow-auto"></ul>
      </div>
    </div>

    <div id="saved-dialog" class="fixed inset-0 z-[70] hidden" role="dialog" aria-modal="true" aria-labelledby="saved-title">
      <button type="button" class="absolute inset-0 bg-ink/55" data-close-overlay="saved-dialog" aria-label="Close saved"></button>
      <aside class="absolute right-0 top-0 flex h-full w-[min(420px,100%)] flex-col bg-paper p-6 shadow-2xl sm:p-8">
        <div class="flex items-center justify-between">
          <h2 id="saved-title" class="font-serif text-4xl">Saved</h2>
          <button type="button" class="text-2xl leading-none" data-close-overlay="saved-dialog" aria-label="Close saved">×</button>
        </div>
        <p id="saved-empty" class="mt-8 text-sm leading-relaxed text-mist">Nothing saved yet. Mark a room, a table, or an experience and it will wait here.</p>
        <ul id="saved-list" class="mt-4 overflow-auto"></ul>
      </aside>
    </div>

    <div id="booking-dialog" class="fixed inset-0 z-[70] hidden" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <button type="button" class="absolute inset-0 bg-ink/55" data-close-overlay="booking-dialog" aria-label="Close booking"></button>
      <div class="relative mx-auto mt-[8vh] max-h-[84vh] w-[min(560px,calc(100%-2rem))] overflow-auto bg-paper p-6 shadow-2xl sm:p-8">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="eyebrow">Stay</p>
            <h2 id="booking-title" class="mt-2 font-serif text-4xl">Check dates</h2>
          </div>
          <button type="button" class="text-2xl leading-none" data-close-overlay="booking-dialog" aria-label="Close booking">×</button>
        </div>
        <p data-offer-label class="mt-4 hidden font-serif text-2xl text-bronze"></p>
        <form data-booking-form class="mt-6 grid gap-5" novalidate>
          <div class="grid gap-5 sm:grid-cols-2">
            <label class="block">
              <span class="field-label">Arrival</span>
              <input name="checkin" type="date" required class="w-full border-b border-sand bg-transparent py-2 text-sm outline-none" />
            </label>
            <label class="block">
              <span class="field-label">Departure</span>
              <input name="checkout" type="date" required class="w-full border-b border-sand bg-transparent py-2 text-sm outline-none" />
            </label>
          </div>
          <div class="grid divide-y divide-sand border border-sand sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            ${stepper("rooms", "Rooms", 1)}
            ${stepper("adults", "Adults", 2)}
            ${stepper("children", "Children", 0)}
          </div>
          <button type="submit" class="btn-ink px-6 py-3.5">Check availability</button>
          <div data-booking-result class="hidden border-t border-sand pt-4" role="status" aria-live="polite"></div>
        </form>
      </div>
    </div>
  `;
  document.body.appendChild(root);
}

function stepper(name, label, value) {
  return `
    <div class="flex items-center justify-between gap-4 px-4 py-3.5 sm:flex-col sm:justify-center sm:gap-3 sm:px-3 sm:py-4">
      <span class="text-[10px] font-medium uppercase tracking-[0.2em] text-mist sm:text-center">${label}</span>
      <span class="flex items-center">
        <button type="button" class="grid h-8 w-8 place-items-center border border-sand text-base leading-none transition hover:border-ink disabled:opacity-30" data-step="${name}" data-dir="-1" aria-label="Fewer ${label.toLowerCase()}">−</button>
        <span data-count="${name}" class="w-8 text-center text-sm tabular-nums">${value}</span>
        <button type="button" class="grid h-8 w-8 place-items-center border border-sand text-base leading-none transition hover:border-ink disabled:opacity-30" data-step="${name}" data-dir="1" aria-label="More ${label.toLowerCase()}">+</button>
      </span>
      <input type="hidden" name="${name}" value="${value}" />
    </div>
  `;
}

function openOverlay(id) {
  const dialog = document.getElementById(id);
  if (!dialog) return;
  dialog.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
  const field = dialog.querySelector("input, button");
  field?.focus();
}

function closeOverlay(id) {
  document.getElementById(id)?.classList.add("hidden");
  if (![...document.querySelectorAll("#search-dialog, #saved-dialog, #booking-dialog")].some((el) => !el.classList.contains("hidden")) && document.getElementById("mobile-menu")?.classList.contains("hidden")) {
    document.body.classList.remove("overflow-hidden");
  }
}

function renderSearch(query) {
  const list = document.getElementById("search-results");
  if (!list) return;
  const q = query.trim().toLowerCase();
  const matches = SEARCH_INDEX.filter((item) => !q || `${item.title} ${item.meta}`.toLowerCase().includes(q)).slice(0, 8);
  if (!matches.length) {
    list.innerHTML = `<li class="py-6 text-sm text-mist">Nothing under that name. Try SkyPark, Paiza, or Spectra.</li>`;
    return;
  }
  list.innerHTML = matches
    .map(
      (item) => `
      <li>
        <a class="flex items-baseline justify-between gap-4 border-b border-sand/80 py-3 hover:text-bronze" href="${item.href}">
          <span class="font-serif text-2xl">${item.title}</span>
          <span class="text-[10px] uppercase tracking-[0.18em] text-mist">${item.meta}</span>
        </a>
      </li>`
    )
    .join("");
}

function applyFilter(root, tag) {
  let shown = 0;
  root.querySelectorAll("[data-tags]").forEach((card) => {
    const tags = card.dataset.tags.split(/\s+/);
    const ok = tag === "all" || tags.includes(tag);
    card.classList.toggle("hidden", !ok);
    if (ok) shown += 1;
  });
  root.querySelectorAll("[data-collection]").forEach((section) => {
    const any = section.querySelector("[data-tags]:not(.hidden)");
    section.classList.toggle("hidden", !any);
  });
  const empty = root.querySelector("[data-empty]");
  if (empty) empty.classList.toggle("hidden", shown !== 0);
}

function showStayContext() {
  const banner = document.getElementById("stay-context");
  if (!banner) return;
  const params = new URLSearchParams(location.search);
  const checkin = params.get("checkin");
  const checkout = params.get("checkout");
  if (!checkin || !checkout) return;
  const adults = params.get("adults") || "2";
  const children = params.get("children") || "0";
  const rooms = params.get("rooms") || "1";
  const offer = params.get("offer");
  banner.classList.remove("hidden");
  banner.innerHTML = `
    <p class="text-[11px] uppercase tracking-[0.2em] text-bronze">Your preview stay</p>
    <p class="mt-2 font-serif text-3xl">${formatStay(checkin)} → ${formatStay(checkout)}</p>
    <p class="mt-2 text-sm text-mist">${rooms} room${rooms === "1" ? "" : "s"} · ${adults} adult${adults === "1" ? "" : "s"}${children !== "0" ? ` · ${children} child${children === "1" ? "" : "ren"}` : ""}${offer ? ` · ${offer}` : ""}</p>
  `;
}

function anyDialogOpen() {
  return ["search-dialog", "saved-dialog", "booking-dialog"].some((id) => {
    const el = document.getElementById(id);
    return el && !el.classList.contains("hidden");
  });
}

function setMenu(open) {
  const menu = document.getElementById("mobile-menu");
  const toggle = document.getElementById("menu-toggle");
  const header = document.getElementById("site-header");
  if (!menu || !toggle) return;
  menu.classList.toggle("hidden", !open);
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  header?.classList.toggle("menu-open", open);
  const lock = open || anyDialogOpen();
  document.body.classList.toggle("overflow-hidden", lock);
}

function boot() {
  mountOverlays();

  const header = document.getElementById("site-header");
  if (header?.hasAttribute("data-overlay")) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.getElementById("menu-toggle")?.addEventListener("click", () => {
    const open = document.getElementById("menu-toggle").getAttribute("aria-expanded") !== "true";
    setMenu(open);
  });
  document.querySelectorAll("#mobile-menu a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.querySelectorAll("[data-booking-form]").forEach((form) => {
    prepareDates(form);
    ["rooms", "adults", "children"].forEach((name) => setCount(form, name, readCount(form, name)));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const result = form.querySelector("[data-booking-result]");
      const outcome = bookingMessage(form);
      if (!result) return;
      result.classList.remove("hidden");
      result.innerHTML = outcome.error
        ? `<p class="text-sm text-wine">${outcome.error}</p>`
        : outcome.html;
    });
  });

  const searchInput = document.getElementById("search-input");
  searchInput?.addEventListener("input", () => renderSearch(searchInput.value));
  searchInput?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const first = document.querySelector("#search-results a");
    if (first) location.href = first.getAttribute("href");
  });

  document.addEventListener("click", (event) => {
    const save = event.target.closest("[data-save]");
    if (save) {
      toggleSave(save);
      return;
    }

    const unsave = event.target.closest("[data-unsave]");
    if (unsave) {
      writeSaved(loadSaved().filter((item) => item.id !== unsave.dataset.unsave));
      return;
    }

    const step = event.target.closest("[data-step]");
    if (step) {
      const form = step.closest("form");
      const name = step.dataset.step;
      setCount(form, name, readCount(form, name) + Number(step.dataset.dir));
      return;
    }

    const filter = event.target.closest("[data-filter]");
    if (filter) {
      const root = filter.closest("[data-filters]");
      root.querySelectorAll("[data-filter]").forEach((button) => button.classList.toggle("is-active", button === filter));
      applyFilter(root, filter.dataset.filter);
      return;
    }

    const scroller = event.target.closest("[data-scroll]");
    if (scroller) {
      const row = document.querySelector(scroller.dataset.scroll);
      row?.scrollBy({ left: Number(scroller.dataset.dir) * 340, behavior: "smooth" });
      return;
    }

    const time = event.target.closest("[data-time]");
    if (time) {
      const root = time.closest("[data-timeline]");
      root.querySelectorAll("[data-time]").forEach((button) => {
        const on = button === time;
        button.classList.toggle("is-active", on);
        button.setAttribute("aria-selected", on ? "true" : "false");
      });
      root.querySelectorAll("[data-time-panel]").forEach((panel) => {
        panel.classList.toggle("hidden", panel.dataset.timePanel !== time.dataset.time);
      });
      return;
    }

    if (event.target.closest("[data-open-search]")) {
      setMenu(false);
      renderSearch("");
      const input = document.getElementById("search-input");
      if (input) input.value = "";
      openOverlay("search-dialog");
      return;
    }

    if (event.target.closest("[data-open-saved]")) {
      setMenu(false);
      openOverlay("saved-dialog");
      return;
    }

    const book = event.target.closest("[data-book], [data-open-booking]");
    if (book) {
      setMenu(false);
      const inline = document.getElementById("booking");
      const offer = book.dataset.offer || "";
      if (inline && !offer) {
        inline.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const dialogForm = document.querySelector("#booking-dialog [data-booking-form]");
      const label = document.querySelector("#booking-dialog [data-offer-label]");
      if (dialogForm) dialogForm.dataset.offer = offer;
      if (label) {
        label.textContent = offer;
        label.classList.toggle("hidden", !offer);
      }
      openOverlay("booking-dialog");
      return;
    }

    const closer = event.target.closest("[data-close-overlay]");
    if (closer) closeOverlay(closer.dataset.closeOverlay);
  });

  document.querySelectorAll("[data-newsletter]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = form.querySelector('input[type="email"]');
      const note = form.querySelector("[data-newsletter-note]");
      if (!email?.checkValidity()) {
        email?.reportValidity();
        return;
      }
      if (note) {
        note.classList.remove("hidden");
        note.textContent = "Noted for this preview. Nothing is sent, and the address is not stored.";
      }
      form.reset();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    ["search-dialog", "saved-dialog", "booking-dialog"].forEach(closeOverlay);
    setMenu(false);
  });

  showStayContext();
  paintSaved();
}

document.addEventListener("DOMContentLoaded", boot);
