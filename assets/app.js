/*
 * Download page behaviour.
 *
 * Three small jobs: point the buttons at the right release assets, guess which
 * platform the visitor is on, and give the hero window a little depth when a
 * pointer moves over it. No dependencies — this page argues that hanji makes no
 * network requests, and loading a framework to say so would undercut it.
 */

/*
 * The single place a release is described.
 *
 * Cutting a new version means editing this object and nothing else. Sizes are
 * written down rather than read from the GitHub API at load time: asking a
 * third party for them on every visit would add exactly the kind of outbound
 * request this page is here to say the app does not make.
 */
const RELEASE = {
  version: "0.1.0",
  repo: "https://github.com/hyojunguy/hanji",
  assets: {
    dmg: { file: "hanji_0.1.0_universal.dmg", size: "14.7 MB", note: "Apple Silicon · Intel" },
    exe: { file: "hanji_0.1.0_x64-setup.exe", size: "7.0 MB", note: "64비트 설치 프로그램" },
    msi: { file: "hanji_0.1.0_x64_en-US.msi", size: "7.4 MB", note: "64비트 관리자 배포용" },
  },
};

const urlFor = (key) =>
  `${RELEASE.repo}/releases/download/v${RELEASE.version}/${RELEASE.assets[key].file}`;

for (const node of document.querySelectorAll("[data-asset]")) {
  const key = node.dataset.asset;
  if (RELEASE.assets[key]) node.href = urlFor(key);
}

for (const node of document.querySelectorAll("[data-meta]")) {
  const asset = RELEASE.assets[node.dataset.meta];
  if (!asset) continue;
  // The size belongs next to the button. On a metered connection it is the
  // difference between pressing it now and pressing it later.
  node.textContent = node.tagName === "SPAN"
    ? asset.size
    : `${asset.note} · ${asset.size}`;
}

for (const node of document.querySelectorAll("[data-version]")) {
  node.textContent = node.textContent.includes("버전")
    ? `버전 ${RELEASE.version}`
    : RELEASE.version;
}

/*
 * Which platform is this.
 *
 * A guess, and treated as one: the other button stays fully visible and works,
 * because this is wrong for anyone downloading on behalf of someone else.
 */
const platform = `${navigator.userAgentData?.platform ?? ""} ${navigator.platform ?? ""} ${navigator.userAgent}`;
const isMac = /mac/i.test(platform) && !/iphone|ipad/i.test(platform);
const isWindows = /win/i.test(platform);
const primary = isMac ? "mac" : isWindows ? "win" : null;
if (primary) {
  document.querySelector(`.dl[data-os="${primary}"]`)?.setAttribute("data-primary", "");
} else {
  // Neither, or something unrecognised — highlight nothing rather than pushing
  // a Linux or mobile visitor toward an installer that will not run.
  document.querySelector('.dl[data-os="mac"]')?.setAttribute("data-primary", "");
}

/* ---------- install guide tabs ---------- */

const tabs = [...document.querySelectorAll('[role="tab"]')];

function selectTab(target) {
  for (const tab of tabs) {
    const selected = tab === target;
    tab.setAttribute("aria-selected", String(selected));
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    if (panel) panel.hidden = !selected;
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectTab(tab));
  // Arrow keys are how a tab list is expected to work, and the guide is the
  // part of this page someone stuck on an install is most likely to be reading
  // without a mouse.
  tab.addEventListener("keydown", (event) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  });
}

// Open the tab for the platform we think they are on, so the instructions that
// matter are the ones already showing.
if (isWindows) selectTab(document.getElementById("tab-win"));

/* ---------- hero tilt ---------- */

const stage = document.getElementById("stage");
const scene = stage?.querySelector(".scene");
const stillPlease = window.matchMedia("(prefers-reduced-motion: reduce)");
const narrow = window.matchMedia("(max-width: 900px)");

if (scene && !stillPlease.matches) {
  const REST = { rx: 7, ry: -13, rz: 1.2 };
  let frame = 0;

  const setPose = (rx, ry, rz) => {
    scene.style.setProperty("--rx", `${rx}deg`);
    scene.style.setProperty("--ry", `${ry}deg`);
    scene.style.setProperty("--rz", `${rz}deg`);
  };

  stage.addEventListener("pointermove", (event) => {
    // Only a real pointer. A touch drag would fight the scroll it is part of.
    if (event.pointerType !== "mouse" || narrow.matches) return;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = stage.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      // Shallow on purpose. Past about ten degrees of travel the screenshot
      // stops reading as a window and starts reading as an effect.
      setPose(REST.rx - y * 9, REST.ry + x * 11, REST.rz - x * 1.5);
    });
  });

  stage.addEventListener("pointerleave", () => setPose(REST.rx, REST.ry, REST.rz));
}
