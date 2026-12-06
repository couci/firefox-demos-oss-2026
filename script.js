// ---------------------------------------------------------------------------
// CONFIG — edit these things.
// ---------------------------------------------------------------------------

// 1. How often the featured (big) demo changes, in seconds. Set to 0 to turn off.
const FEATURE_ROTATE_SECONDS = 20;

// 2. Your demos. For `video`, use one of:
//    - a Panopto link (the normal "Viewer.aspx?id=..." share link is fine)
//    - a Google Drive share link ("drive.google.com/file/d/.../view"), shared as
//      "Anyone with the link"
//    - a YouTube embed URL:  "https://www.youtube-nocookie.com/embed/VIDEO_ID"
//    - a Vimeo embed URL:    "https://player.vimeo.com/video/VIDEO_ID"
//    - a direct video file:  "assets/my-demo.mp4"
//    - "" to show a "coming soon" placeholder
//    Add `featured: true` to one demo to show a big featured card that rotates.
//    With no featured demo, all cards are the same size and nothing rotates.
//    Panopto videos get their preview image automatically. For other videos you can
//    add `thumbnail: "assets/my-preview.jpg"` to show a preview before playing.
//    `tag` can be one label ("Mobile") or a list (["iOS", "Mobile"]).
const DEMOS = [
  {
    title: "Built-in VPN on Android",
    description: "Try Firefox's free built-in VPN on your phone, with no extra app or sign-in needed to start.",
    duration: "27 sec",
    tag: "Mobile",
    video: "assets/vpn-android.mp4",
    thumbnail: "assets/vpn-android.jpg",
  },
  {
    title: "Japan Onboarding",
    description: "A first-run experience made for Japanese users, with local shortcuts and search engines.",
    duration: "32 sec",
    video: "assets/japan-onboarding.mp4",
    thumbnail: "assets/japan-onboarding.jpg",
  },
  {
    title: "Report a Broken Site",
    description: "Tell us when a website isn't working in Firefox, in just a few taps from your phone.",
    duration: "38 sec",
    tag: "Mobile",
    video: "assets/webcompat-report-android.mp4",
    thumbnail: "assets/webcompat-report-android.jpg",
  },
  {
    title: "Wallpapers for iOS",
    description: "Make Firefox feel personal with a new wallpaper in a few taps, and change it any time.",
    duration: "30 sec",
    tag: ["iOS", "Mobile"],
    video: "assets/wallpapers-ios.mp4",
    thumbnail: "assets/wallpapers-ios.jpg",
  },
];

// ---------------------------------------------------------------------------

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// Turns a Panopto share link (Viewer.aspx?id=...) into its embeddable player URL.
function parsePanopto(url) {
  const m = url.match(/^(https:\/\/[^/]+\.panopto\.(?:com|eu))\/Panopto\/Pages\/(?:Viewer|Embed)\.aspx\?(?:.*&)?id=([0-9a-f-]+)/i);
  return m ? { host: m[1], id: m[2] } : null;
}

// Pulls the file id out of a Google Drive share link (file/d/ID/view or open?id=ID).
function parseDrive(url) {
  const m = url.match(/^https:\/\/drive\.google\.com\/(?:file\/d\/([\w-]+)|(?:open|uc)\?(?:.*&)?id=([\w-]+))/i);
  return m ? m[1] || m[2] : null;
}

// Turns a Panopto or Google Drive share link into its embeddable player URL.
function toEmbedUrl(url, autoplay) {
  const p = parsePanopto(url);
  if (p) {
    return `${p.host}/Panopto/Pages/Embed.aspx?id=${p.id}&autoplay=${autoplay}&offerviewer=false&showtitle=false&showbrand=false&interactivity=none`;
  }
  const driveId = parseDrive(url);
  if (driveId) return `https://drive.google.com/file/d/${driveId}/preview`;
  return url;
}

function thumbnailFor(demo) {
  if (demo.thumbnail) return demo.thumbnail;
  const p = parsePanopto(demo.video);
  return p ? `${p.host}/Panopto/PublicAPI/SessionPreviewImage?id=${p.id}` : "";
}

function playerHtml(demo, autoplay) {
  const title = escapeHtml(demo.title);
  const src = escapeHtml(toEmbedUrl(demo.video, autoplay));
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(demo.video)) {
    return `<video controls playsinline preload="metadata" ${autoplay ? "autoplay" : ""} src="${src}" aria-label="${title}"></video>`;
  }
  return `<iframe src="${src}" title="${title}"
    allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
    allowfullscreen></iframe>`;
}

function renderMedia(demo, index) {
  if (!demo.video) {
    return `<div class="video-placeholder" role="img" aria-label="Video coming soon">
      <span class="play-icon" aria-hidden="true"></span>
      <span>Video coming soon</span>
    </div>`;
  }
  const thumb = thumbnailFor(demo);
  if (!thumb) return playerHtml(demo, false);
  const src = escapeHtml(thumb);
  return `<button class="video-preview" type="button" data-play="${index}" style="--thumb: url('${src}')">
    <img src="${src}" alt="" loading="lazy">
    <span class="play-icon" aria-hidden="true"></span>
    <span class="visually-hidden">Play video: ${escapeHtml(demo.title)}</span>
  </button>`;
}

// Display order: order[0] is the featured demo, the rest fill the grid.
const order = DEMOS.map((_, i) => i);
const firstFeatured = DEMOS.findIndex((demo) => demo.featured);
const hasFeatured = firstFeatured >= 0;
if (firstFeatured > 0) [order[0], order[firstFeatured]] = [order[firstFeatured], order[0]];

function renderDemos() {
  const grid = document.getElementById("demo-grid");
  grid.innerHTML = order.map((i, position) => {
    const demo = DEMOS[i];
    const featured = hasFeatured && position === 0;
    return `
    <article class="demo-card${featured ? " demo-card--featured" : ""}">
      <div class="video-frame">${renderMedia(demo, i)}</div>
      <div class="demo-body">
        <div class="demo-meta">
          ${featured ? `<span class="tag tag--featured">Featured</span>` : ""}
          ${[].concat(demo.tag || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          ${demo.duration ? `<span class="duration">${escapeHtml(demo.duration)}</span>` : ""}
        </div>
        <h3>${escapeHtml(demo.title)}</h3>
        <p>${escapeHtml(demo.description)}</p>
      </div>
    </article>
  `;
  }).join("");
}

// ---------------------------------------------------------------------------
// Featured rotation. Each step swaps the featured demo with the next grid card,
// so only two cards change and the rest stay put. Rotation pauses while someone
// is watching or using the page, and resumes once the booth has been idle.
// ---------------------------------------------------------------------------
const IDLE_RESET_MS = 4 * 60 * 1000; // longer than the longest demo
let nextSwap = 1;
let lastActivity = 0;

function isPlayerOpen() {
  return document.querySelector("#demo-grid iframe, #demo-grid video") !== null;
}

function markActivity() {
  lastActivity = Date.now();
}

function rotateFeatured() {
  if (document.hidden || order.length < 2) return;
  const idle = Date.now() - lastActivity > IDLE_RESET_MS;
  if (isPlayerOpen() && !idle) return;
  if (!isPlayerOpen() && Date.now() - lastActivity < FEATURE_ROTATE_SECONDS * 1000) return;

  [order[0], order[nextSwap]] = [order[nextSwap], order[0]];
  nextSwap = nextSwap + 1 < order.length ? nextSwap + 1 : 1;

  const grid = document.getElementById("demo-grid");
  grid.classList.add("is-swapping");
  setTimeout(() => {
    renderDemos();
    grid.classList.remove("is-swapping");
  }, 300);
}

["pointerdown", "keydown", "wheel", "touchstart"].forEach((type) =>
  window.addEventListener(type, markActivity, { passive: true })
);
// Clicking inside a video player moves focus into its frame — count that as activity too.
window.addEventListener("blur", markActivity);

// Swap a preview for the real player when it's clicked.
document.getElementById("demo-grid").addEventListener("click", (event) => {
  const preview = event.target.closest("[data-play]");
  if (!preview) return;
  markActivity();
  const frame = preview.parentElement;
  preview.outerHTML = playerHtml(DEMOS[preview.dataset.play], true);
  // Start right away, so one click on the preview is enough.
  frame.querySelector("video")?.play().catch(() => {});
});

renderDemos();
if (hasFeatured && FEATURE_ROTATE_SECONDS > 0) setInterval(rotateFeatured, FEATURE_ROTATE_SECONDS * 1000);
document.getElementById("year").textContent = new Date().getFullYear();
