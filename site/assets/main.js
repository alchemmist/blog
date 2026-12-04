// Use physical keys so shortcuts also work with non-Latin layouts and Shift.
function shortcutKey(event) {
  return /^Key[A-Z]$/.test(event.code || "")
    ? event.code.slice(3).toLowerCase()
    : (event.key || "").toLowerCase();
}

function isEditing(event) {
  return event.target?.isContentEditable ||
    !!event.target?.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])");
}

// Высота хедера в CSS-переменную --header-h: нужна, чтобы центрировать стих
// по экрану с учётом хедера (#24). Обновляем на загрузке и при ресайзе.
function updateHeaderHeightVar() {
  const header = document.querySelector("header");
  const h = header ? header.offsetHeight : 0;
  document.documentElement.style.setProperty("--header-h", h + "px");
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", updateHeaderHeightVar);
} else {
  updateHeaderHeightVar();
}
// ещё раз после полной загрузки — к этому моменту лого-картинка уже задала
// итоговую высоту хедера (на DOMContentLoaded она ещё не загружена).
window.addEventListener("load", updateHeaderHeightVar);
window.addEventListener("resize", updateHeaderHeightVar);

// Storage may be disabled by browser privacy settings; navigation must still work.
let currentAngle = 0;
try {
  const savedAngle = Number.parseInt(localStorage.getItem("burgerAngle"), 10);
  if (Number.isFinite(savedAngle)) currentAngle = savedAngle;
} catch {
  // Keep the default angle when storage is unavailable.
}

const style = document.createElement("style");
style.textContent = `
  header .burger img {
    transform: rotate(${currentAngle}deg);
  }
`;
document.head.appendChild(style);

document.addEventListener("DOMContentLoaded", function () {
  const header = document.querySelector("header");
  if (header) {
    const burger = header.querySelector(".burger");
    const overlay = header.querySelector(".overlay");
    const img = burger ? burger.querySelector("img") : null;

    if (burger && overlay && img) {
    let menuOpen = false;

    img.style.transform = `rotate(${currentAngle}deg)`;
    if (menuOpen) {
      header.classList.add("is-open");
    }

    function toggleMenu() {
      let delta = menuOpen ? -150 : 180;
      currentAngle += delta;

      img.style.transition = "transform 0.5s ease-in-out";
      img.style.transform = `rotate(${currentAngle}deg)`;

      menuOpen = !menuOpen;
      header.classList.toggle("is-open");

      try {
        localStorage.setItem("burgerAngle", currentAngle);
      } catch {
        // The menu remains functional without persistence.
      }
    }

    burger.addEventListener("click", toggleMenu);
    overlay.addEventListener("click", toggleMenu);
    }
  }

  const headerLogo = document.querySelector(".header-logo");
  if (headerLogo) {
    let logoAngle = 0;
    let clickTimes = [];

    headerLogo.addEventListener("click", () => {
      logoAngle += 390;
      headerLogo.style.transition = "transform 0.5s ease-in-out";
      headerLogo.style.transform = `rotate(${logoAngle}deg)`;

      const now = Date.now();
      clickTimes.push(now);

      if (
        clickTimes[clickTimes.length - 1] - clickTimes[clickTimes.length - 2] >=
        2000
      ) {
        clickTimes = [];
      }

      if (clickTimes.length >= 12) {
        clickTimes = [];
        showMossLoader();
      }
    });

    function showMossLoader() {
      const loader = document.getElementById("moss-loader");
      if (!loader) return;

      loader.style.display = "block";

      const interval = setInterval(() => {
        const span = document.createElement("span");
        span.textContent = "moss";
        span.style.position = "absolute";
        span.style.left = Math.random() * 100 + "%";
        span.style.top = Math.random() * 100 + "%";
        span.style.color = "#fff";
        span.style.userSelect = "none";
        span.style.fontSize = 10 + Math.random() * 20 + "px";
        loader.appendChild(span);
      }, 10);

      setTimeout(() => {
        clearInterval(interval);
        window.location.href = "/moss/logo-symbolism";
      }, 3000);
    }
  }

  if (
    window.location.pathname !== "/search" &&
    typeof PagefindUI !== "undefined"
  ) {
    new PagefindUI({
      languages: ["ru", "en"],
      locale: "en",
      element: "#search-hidden",
      showImages: true,
      autoFocus: true,
      translations: {
        placeholder: "Search",
        clear_search: "Clear",
        load_more: "Load more results",
        search_label: "Search this site",
        filters_label: "Filters",
        zero_results: "No results for [SEARCH_TERM]",
        many_results: "[COUNT] results for [SEARCH_TERM]",
        one_result: "[COUNT] result for [SEARCH_TERM]",
        alt_search:
          "No results for [SEARCH_TERM]. Showing results for [DIFFERENT_TERM] instead",
        search_suggestion:
          "No results for [SEARCH_TERM]. Try one of the following searches:",
        searching: "Searching for [SEARCH_TERM]...",
      },
    });

    const searchModal = document.getElementById("search-modal");
    const closeButton = document.querySelector(".search-close-button");

    function openSearch() {
      if (searchModal) {
        searchModal.style.display = "flex";
        document.body.classList.add("modal-open");
        setTimeout(() => {
          const searchInput = document.querySelector(
            ".pagefind-ui__search-input",
          );
          if (searchInput) searchInput.focus();
        }, 100);
      }
    }

    function closeSearch() {
      if (searchModal) {
        searchModal.style.display = "none";
        document.body.classList.remove("modal-open");
      }
    }

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && shortcutKey(e) === "k") {
        e.preventDefault();
        openSearch();
      }
      if (e.key === "Escape") closeSearch();
    });

    if (closeButton) {
      closeButton.addEventListener("click", closeSearch);
    }

    if (searchModal) {
      searchModal.addEventListener("click", (e) => {
        if (e.target === searchModal) closeSearch();
      });
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (isEditing(e) || e.ctrlKey || e.metaKey || e.altKey) return;

  if (document.body.classList.contains("modal-open")) return;

  const step = 100; // шаг для j/k

  function smoothScroll(y) {
    window.scrollTo({
      top: y,
      behavior: "smooth",
    });
  }

  switch (shortcutKey(e)) {
    case "j":
      smoothScroll(window.scrollY + step);
      e.preventDefault();
      break;
    case "k":
      smoothScroll(window.scrollY - step);
      e.preventDefault();
      break;
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const githubIcon = document.querySelector(".subscribe-banner.github span");
  const catPopup = document.getElementById("cat-popup");

  // Блок github-пасхалки есть не на всех страницах (например, в эссе блок
  // подписки только telegram) — без этой проверки скрипт падал на null.
  if (!githubIcon || !catPopup) return;

  githubIcon.addEventListener("click", function (e) {
    e.preventDefault();
    catPopup.style.display = "block";
    setTimeout(() => catPopup.classList.add("show"), 10);
  });

  catPopup.addEventListener("click", function () {
    window.location.href = "https://cats.alchemmist.xyz?utm_souce=easter-egg";
  });

  document.addEventListener("click", function (e) {
    if (!catPopup.contains(e.target) && !githubIcon.contains(e.target)) {
      catPopup.classList.remove("show");
      setTimeout(() => (catPopup.style.display = "none"), 500);
    }
  });
});

const shortcuts = [
  { key: "h", description: "Go to home page", url: "/" },
  { key: "?", description: "Open help" },
  { key: "p", description: "Go to poetry (only Russian)", url: "/ru/poetry/" },
  { key: "c", description: "Go to CVs", url: "/cv/" },
  { key: "a", description: "Go to articles", url: "/articles/" },
  { key: "e", description: "Go to essays", url: "/essays/" },
  { key: "u", description: "Go to blog updates", url: "/updates/" },
  { key: "t", description: "Go to teach section", url: "/teach/" },
  { key: "b", description: "Go to book shelf", url: "/books/" },
  { key: "j", description: "Scroll down" },
  { key: "k", description: "Scroll up" },
  { key: "Ctrl+k / Cmd+k", description: "Search" },
];

const shortcutsMap = Object.fromEntries(
  shortcuts.filter((s) => s.url).map((s) => [s.key, s.url]),
);

const normalizePath = (path) => {
  try {
    path = new URL(path, window.location.origin).pathname;
  } catch (e) {
    /* оставляем как есть, если href не парсится */
  }
  return path === "/" ? "/" : path.replace(/\/$/, "");
};

const urlToShortcut = Object.fromEntries(
  shortcuts
    .filter((s) => s.url)
    .map((s) => [normalizePath(s.url), s]),
);

function decorateShortcutHints() {
  document.querySelectorAll(".side-menu a, .link a").forEach((a) => {
    const href = a.getAttribute("href");
    if (!href) return;
    const sc = urlToShortcut[normalizePath(href)];
    if (!sc) return;
    const desc = sc.description.charAt(0).toLowerCase() + sc.description.slice(1);
    a.title = `Press ${sc.key.toUpperCase()} to ${desc}`;
    a.setAttribute("aria-keyshortcuts", sc.key);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", decorateShortcutHints);
} else {
  decorateShortcutHints();
}

const overlay = document.getElementById("shortcut-overlay");
const modal = document.getElementById("shortcut-modal");
const shortcutList = document.getElementById("shortcut-list");
const closeBtn = modal ? modal.querySelector(".close-btn") : null;

function openModal() {
  if (!overlay || !modal || !shortcutList) return;
  shortcutList.innerHTML = "";
  shortcuts.forEach((s) => {
    const li = document.createElement("li");
    li.innerHTML = `<code>${s.key}</code> → ${s.description}`;
    shortcutList.appendChild(li);
  });

  overlay.style.display = "block";
  modal.style.display = "block";
}

function closeModal() {
  if (!overlay || !modal) return;
  overlay.style.display = "none";
  modal.style.display = "none";
}

if (closeBtn) closeBtn.addEventListener("click", closeModal);
if (overlay) overlay.addEventListener("click", closeModal);

document.addEventListener("keydown", function (event) {
  if (isEditing(event) || event.isComposing) return;

  if (event.ctrlKey || event.altKey || event.metaKey) return;

  if (event.key === "?") {
    openModal();
    return;
  }

  if (event.key === "Escape") {
    closeModal();
    return;
  }

  if (document.body.classList.contains("modal-open")) return;

  if (shortcutsMap[shortcutKey(event)]) {
    event.preventDefault();
    window.location.href = shortcutsMap[shortcutKey(event)];
  }
});

let links = [];

const updateLinks = () => {
  links = Array.from(document.querySelectorAll(".pagefind-ui__result-link"));
};

const observer = new MutationObserver(updateLinks);
const results = document.querySelector(".pagefind-ui__results");
if (results) observer.observe(results, { childList: true, subtree: true });

updateLinks();

document.addEventListener("keydown", (e) => {
  const modal = document.querySelector(".search-modal-content");
  if (!modal || modal.style.display === "none") return;

  const links = Array.from(
    document.querySelectorAll(".pagefind-ui__result-link"),
  );
  if (links.length === 0) return;

  const activeIndex = links.findIndex(
    (link) => link === document.activeElement,
  );

  if (e.altKey && shortcutKey(e) === "j") {
    e.preventDefault();
    const next = (activeIndex + 1) % links.length;
    links[next].focus();
  }

  if (e.altKey && shortcutKey(e) === "k") {
    e.preventDefault();
    const prev = (activeIndex - 1 + links.length) % links.length;
    links[prev].focus();
  }
});

const typoBtn = document.getElementById("report-typo");
const repo = "alchemmist/blog";

function getHighlightLink(selectionText) {
  if (!selectionText) return window.location.href;
  const encoded = encodeURIComponent(selectionText);
  return `${window.location.href}#:~:text=${encoded}`;
}

// Кнопка report-typo есть не на всех шаблонах — регистрируем обработчики
// только когда она реально присутствует, иначе скрипт падал на null.
if (typoBtn) {
  document.addEventListener("selectionchange", () => {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (!text) {
      typoBtn.style.display = "none";
      return;
    }

    if (selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    typoBtn.style.top = `${window.scrollY + rect.top - 30}px`;
    typoBtn.style.left = `${window.scrollX + rect.left}px`;
    typoBtn.style.display = "block";
  });

  typoBtn.addEventListener("click", () => {
    const selection = window.getSelection().toString().trim();
    if (!selection) return;
    const title = encodeURIComponent("Typo report");
    const body = encodeURIComponent(
      `Found typo:\n\n"${selection}"\n\n[URL](${getHighlightLink(selection)})`,
    );
    const labels = "typo";
    const url = `https://github.com/${repo}/issues/new?title=${title}&body=${body}&labels=${labels}`;
    window.open(url, "_blank");
    typoBtn.style.display = "none";
  });

  document.addEventListener("mousedown", (e) => {
    if (!typoBtn.contains(e.target)) typoBtn.style.display = "none";
  });
}

// Keep the enlarged clone anchored to the viewport while the original scrolls.
// On close, animate the offset back to zero alongside Medium Zoom's transform:
// both clones then land at the original's current document position.
document.addEventListener('medium-zoom:open', (event) => {
  const image = event.target;
  const zoom = event.detail.zoom;
  const originY = window.scrollY;
  const threshold = zoom.getOptions().scrollOffset;
  let opened = false;
  let closing = false;
  // Use actual page displacement, without the library's delayed close timer.
  zoom.update({ scrollOffset: Infinity });
  function followScroll() {
    if (closing) return;
    const offset = window.scrollY - originY;
    document.querySelectorAll('body > .medium-zoom-image--opened').forEach(clone => {
      clone.style.translate = `0 ${offset}px`;
    });
    if (opened && Math.abs(offset) > threshold) zoom.close();
  }
  window.addEventListener('scroll', followScroll, { passive: true });
  image.addEventListener('medium-zoom:opened', () => {
    opened = true;
    followScroll();
  }, { once: true });
  image.addEventListener('medium-zoom:close', () => {
    closing = true;
    window.removeEventListener('scroll', followScroll);
    document.querySelectorAll('body > .medium-zoom-image--opened').forEach(clone => {
      // Commit the last scroll compensation before starting its return.
      getComputedStyle(clone).translate;
      clone.classList.add('zoom-returning');
      clone.style.translate = '0 0';
    });
  }, { once: true });
  image.addEventListener('medium-zoom:closed', () => {
    zoom.update({ scrollOffset: threshold });
  }, { once: true });
}, true);
