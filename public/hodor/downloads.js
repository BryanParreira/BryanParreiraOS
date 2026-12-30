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
    }
    const line = document.createElement("span"), code = document.createElement("code");
    code.textContent = got.sha256;
    line.append(card.querySelector("h3").textContent + " ", code);
    const check = document.getElementById("check");
    check.append(document.createElement("br"), line);
    check.hidden = false;
  }
}

fetch(FILES + "index.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).then(show).catch(() => show({}));

// The tools, one subject at a time. Without this script they are simply all listed.
const all = document.querySelector(".all"), kinds = [...document.querySelectorAll(".kinds a")];
function pick(link) {
  for (const k of kinds) {
    const on = k === link;
    k.classList.toggle("on", on);
    k.setAttribute("aria-pressed", on);
    document.querySelector(k.hash).classList.toggle("on", on);
  }
}
all.classList.add("tabbed");
for (const k of kinds) { k.role = "button"; k.onclick = e => { e.preventDefault(); pick(k); }; }
pick(kinds.find(k => k.hash === location.hash) || kinds[0]);
