// The newest Hodor for each kind of computer comes from a small list next to the files, so this page
// needs no edit when a new version comes out:
// { "arm64": { "version": "0.1.0-122", "file": "hodor-arm64-0.1.0-122.iso", "size": 2736660480, "sha256": "..." } }
const FILES = "https://get.bryanparreira.com/hodor/";
const LATER = { arm64: "Coming very soon", amd64: "In the works", raspi: "Planned" };

function show(list) {
  for (const card of document.querySelectorAll("article[data-kind]")) {
    const kind = card.dataset.kind, state = card.querySelector(".state"), got = list[kind];
    if (!got) { state.textContent = LATER[kind]; continue; }
    const go = document.createElement("a");
    go.className = "go";
    go.textContent = `Download, ${(got.size / 1e9).toFixed(1)} GB`;
    go.href = FILES + encodeURIComponent(got.file);
    state.replaceChildren(go);
    if (kind === "arm64") {
      document.getElementById("now").textContent = `Version ${got.version}, an early release`;
      const check = document.getElementById("check");
      check.querySelector("code").textContent = got.sha256;
      check.hidden = false;
    }
  }
}

fetch(FILES + "index.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).then(show).catch(() => show({}));
