// Drop-down menus: close on Escape, when clicking elsewhere, or after choosing a link.
const menus = [...document.querySelectorAll(".menu")];

document.addEventListener("click", (event) => {
  menus.forEach((menu) => {
    if (!menu.contains(event.target) || event.target.closest(".menu-list a")) menu.open = false;
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  menus.filter((menu) => menu.open).forEach((menu) => {
    menu.open = false;
    menu.querySelector("summary").focus();
  });
});

// Copy email address
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a page not served over https
    const field = document.createElement("textarea");
    field.value = text;
    field.style.cssText = "position:fixed;opacity:0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
};

document.querySelectorAll("[data-copy]").forEach((button) => {
  const label = button.textContent;
  button.setAttribute("aria-live", "polite");
  button.addEventListener("click", async () => {
    // If copying is blocked, show the address so it can be copied by hand
    button.textContent = (await copyText(button.dataset.copy)) ? "Email address copied" : button.dataset.copy;
    setTimeout(() => { button.textContent = label; }, 2500);
  });
});

// Pages and sections. Everything lives in index.html, so the address bar never changes.
// What is showing is kept in the browser's history, so Back, Forward and refresh still work.
// Links such as index.html#projects or index.html#skills open that view, then tidy the address.
const browse = document.getElementById("browse");
const bars = [...document.querySelectorAll("[data-section]")];
const pageButtons = [...document.querySelectorAll("[data-page]")];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const titles = { home: document.title, projects: "Projects, Subham Kumar" };

const cleanAddress = () => {
  const path = location.protocol === "file:" ? location.pathname : location.pathname.replace(/index\.html$/, "");
  return path + location.search;
};

const mark = (buttons, isCurrent, value) => buttons.forEach((button) => {
  if (isCurrent(button)) button.setAttribute("aria-current", value);
  else button.removeAttribute("aria-current");
});

function show({ page, section }, slide = false) {
  const before = bars.map((bar) => bar.getBoundingClientRect());

  document.title = titles[page];
  document.querySelectorAll(".page").forEach((el) => el.classList.toggle("shown", el.id === page));
  mark(pageButtons, (button) => button.dataset.page === page, "page");

  browse.classList.toggle("is-open", Boolean(section));
  bars.forEach((bar) => document.getElementById(bar.dataset.section).classList.toggle("open", bar.dataset.section === section));
  mark(bars, (bar) => bar.dataset.section === section, "true");

  if (section) browse.scrollIntoView();
  else scrollTo(0, 0);

  if (!slide || calm) return;
  // Start each bar where it was on screen, then let it travel to its new place.
  bars.forEach((bar, i) => {
    const now = bar.getBoundingClientRect();
    bar.animate(
      [{ transform: `translate(${before[i].left - now.left}px, ${before[i].top - now.top}px)` }, { transform: "none" }],
      { duration: 450, easing: "ease-in-out" }
    );
  });
}

function go(view, slide) {
  const now = history.state;
  if (now.page !== view.page || now.section !== view.section) history.pushState(view, "", cleanAddress());
  show(view, slide);
  const target = view.section ? document.getElementById(view.section) : document.querySelector(`#${view.page} h1`);
  target.focus({ preventScroll: true });
}

pageButtons.forEach((button) => button.addEventListener("click", () => go({ page: button.dataset.page, section: null })));
bars.forEach((bar) => bar.addEventListener("click", () => go({ page: "home", section: bar.dataset.section }, true)));
addEventListener("popstate", () => start());

function start() {
  const asked = location.hash.slice(1);
  let view = history.state;
  if (asked === "projects") view = { page: "projects", section: null };
  else if (bars.some((bar) => bar.dataset.section === asked)) view = { page: "home", section: asked };
  view ||= { page: "home", section: null };
  history.replaceState(view, "", cleanAddress());
  show(view);
}

history.scrollRestoration = "manual";
start();
