const root = document.documentElement;
const dialog = document.querySelector("dialog");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const STAR_GAP = 290;
const STAR_HEIGHTS = [60, 150, 40, 175, 75, 165, 45, 140];
const STAR_CENTER = 21;
const TEXT_ROOM = 175;

let posts = [];

const both = (en, ja) => {
  const span = document.createElement("span");
  span.className = "both";
  for (const [lang, text] of Object.entries({ en, ja })) {
    const part = document.createElement("span");
    part.lang = lang;
    part.textContent = text;
    span.append(part);
  }
  return span;
};

const bothTitles = ({ title }) => both(title.en, title.ja ?? title.en);

const bothDates = ({ date }) => {
  const format = (locale, month) =>
    new Date(date).toLocaleDateString(locale, {
      year: "numeric",
      month,
      day: "numeric",
      timeZone: "UTC",
    });
  return both(format("en-US", "short"), format("ja-JP", "long"));
};

const setLanguage = (language) => {
  root.lang = language;
  localStorage.setItem("language", language);
  showActiveLanguage();
};

const showActiveLanguage = () => {
  for (const button of document.querySelectorAll("[data-language]"))
    button.setAttribute("aria-pressed", button.dataset.language === root.lang);
};

const drawPosts = () => {
  const stars = posts.map((post, i) => ({
    post,
    x: STAR_GAP * (i + 0.5),
    y: STAR_HEIGHTS[i % STAR_HEIGHTS.length],
  }));
  const width = STAR_GAP * stars.length;
  const height = Math.max(...stars.map(({ y }) => y)) + TEXT_ROOM;

  const track = document.createElement("div");
  track.className = "track";
  track.style.width = `${width}px`;
  track.style.height = `${height}px`;

  const points = stars.map(({ x, y }) => `${x},${y + STAR_CENTER}`).join(" ");
  track.innerHTML = `<svg class="line" aria-hidden="true" width="${width}" height="${height}"><polyline points="${points}" /></svg>`;

  for (const { post, x, y } of stars) {
    const star = document
      .getElementById("star")
      .content.firstElementChild.cloneNode(true);
    star.href = `#post-${post.slug}`;
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    star.querySelector(".title").append(bothTitles(post));
    star.querySelector("small").append(bothDates(post));
    track.append(star);
  }
  document.querySelector(".posts").replaceChildren(track);
};

const postInAddress = () =>
  posts.find(({ slug }) => location.hash === `#post-${slug}`);

const loadPost = async ({ slug }) => {
  const [{ marked }, response] = await Promise.all([
    import("./vendor/marked.esm.js"),
    fetch(`posts/${slug}.md`),
  ]);
  if (!response.ok) throw new Error(`posts/${slug}.md: ${response.status}`);
  return marked.parse(await response.text());
};

const openPost = async (post) => {
  const prose = dialog.querySelector(".prose");
  dialog.querySelector("#post-date").replaceChildren(bothDates(post));
  dialog.querySelector("#post-title").replaceChildren(bothTitles(post));
  prose.replaceChildren();
  dialog.classList.remove("leaving");
  if (!dialog.open) dialog.showModal();

  let html;
  try {
    html = await loadPost(post);
  } catch (error) {
    console.error(error);
    html = "<p>This post didn't load. Please try again in a moment.</p>";
  }
  if (postInAddress() === post) prose.innerHTML = html;
};

const closePost = () => {
  if (!dialog.open || dialog.classList.contains("leaving")) return;
  if (calm.matches) return dialog.close();
  dialog.classList.add("leaving");
};

const followAddress = () => {
  const post = postInAddress();
  if (post) openPost(post);
  else closePost();
};

const leavePost = () => {
  history.replaceState(null, "", location.pathname + location.search);
  followAddress();
};

const menu = document.querySelector(".menu");

const toggleMenu = (open) => menu.setAttribute("aria-expanded", open);

const showCurrentSection = (id) => {
  for (const link of document.querySelectorAll("#sections a")) {
    const isCurrent = link.hash === `#${id}`;
    link.setAttribute("aria-current", isCurrent);
    if (isCurrent)
      menu
        .querySelector(".current")
        .replaceChildren(link.firstElementChild.cloneNode(true));
  }
};

// The current section is the one crossing the middle of the screen.
const trackCurrentSection = () => {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries)
        if (isIntersecting) showCurrentSection(target.id || "top");
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const part of document.querySelectorAll("header, section, footer"))
    observer.observe(part);
};

// Menu clicks center a section that fits on the screen. A tall one starts just
// below the menu, and a short one never sits further down than an eighth.
const placeSection = (section) => {
  const content = section.querySelector(".rise, .contact");
  if (!content) return;
  const menuHeight = document.querySelector("nav").offsetHeight;
  const space = innerHeight - menuHeight;
  const centered = (space - content.offsetHeight) / 2;
  const gap = Math.min(Math.max(centered, space / 25), space / 8);
  section.style.scrollMarginTop = `${menuHeight + gap - content.offsetTop}px`;
};

// Emoji sit at a different height in every system font, so measure this one
// and nudge it until its middle lines up with the name.
const centerSloth = () => {
  const sloth = document.querySelector(".sloth");
  const context = document.createElement("canvas").getContext("2d");
  context.font = `100px ${getComputedStyle(sloth).fontFamily}`;
  const box = context.measureText(sloth.textContent);
  const offset =
    (box.actualBoundingBoxAscent -
      box.actualBoundingBoxDescent -
      box.fontBoundingBoxAscent +
      box.fontBoundingBoxDescent) /
    200;
  sloth.style.transform = `translateY(${offset}em)`;
};

// The scrolling descriptions need a second copy to loop without a gap.
const loopDescriptions = () => {
  for (const run of document.querySelectorAll(".run")) {
    const copy = run.firstElementChild.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    run.append(copy);
  }
};

showActiveLanguage();
centerSloth();
loopDescriptions();
showCurrentSection("top");
trackCurrentSection();

for (const button of document.querySelectorAll("[data-language]"))
  button.addEventListener("click", () => setLanguage(button.dataset.language));

for (const link of document.querySelectorAll("#sections a"))
  link.addEventListener("click", () =>
    placeSection(document.querySelector(link.hash)),
  );

dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  leavePost();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog || event.target.closest(".close")) leavePost();
});
dialog.addEventListener("animationend", (event) => {
  if (event.target === dialog && dialog.classList.contains("leaving"))
    dialog.close();
});
addEventListener("hashchange", followAddress);

document.addEventListener("click", ({ target }) =>
  toggleMenu(
    menu.contains(target) && menu.getAttribute("aria-expanded") === "false",
  ),
);
document.addEventListener("keydown", ({ key }) => {
  if (key === "Escape") toggleMenu(false);
});

posts = await (await fetch("posts/posts.json")).json();
posts.sort((a, b) => b.date.localeCompare(a.date));
drawPosts();
followAddress();
