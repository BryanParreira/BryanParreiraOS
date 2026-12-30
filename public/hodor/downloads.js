// Finds the newest Hodor for each kind of computer on GitHub, so this page never needs an edit
// when a new version comes out. File names: hodor-<kind>-<version>.iso.part00, .part01 ...
const HOME = "https://github.com/BryanParreira/hodor-downloads/releases";
const API = "https://api.github.com/repos/BryanParreira/hodor-downloads/releases?per_page=30";
const LATER = { arm64: "Coming very soon", amd64: "In the works", raspi: "Planned" };

function find(releases, kind) {
  for (const r of releases) {
    if (r.draft) continue;
    const parts = r.assets.filter(a => new RegExp(`^hodor-${kind}-[\\w.-]+\\.(iso|img)(\\.part\\d\\d)?$`).test(a.name))
      .sort((a, b) => a.name.localeCompare(b.name));
    // The release text holds the checksum of the whole file: "<64 letters>  hodor-<kind>-<version>.iso"
    const sum = (r.body || "").match(new RegExp(`\\b([0-9a-f]{64})  (hodor-${kind}-[\\w.-]+\\.(?:iso|img))(?![\\w.])`));
    if (parts.length && sum) return { parts, sum: sum[1], file: sum[2], page: r.html_url, version: r.tag_name.replace(/^v/, "") };
  }
}

function show(releases) {
  for (const card of document.querySelectorAll("article[data-kind]")) {
    const kind = card.dataset.kind, state = card.querySelector(".state"), got = find(releases, kind);
    if (!got) { state.textContent = LATER[kind]; continue; }
    const size = (got.parts.reduce((n, a) => n + a.size, 0) / 1e9).toFixed(1);
    const go = document.createElement("a");
    go.className = "go";
    go.textContent = `Download, ${size} GB`;
    go.href = got.page;
    state.replaceChildren(go);
    if (kind === "arm64") {
      const box = document.getElementById("command");
      go.href = "#command";
      box.querySelector("code").textContent = `cd ~/Downloads && curl -fL ${got.parts.map(a => a.browser_download_url).join(" ")} > ${got.file} && echo "${got.sum}  ${got.file}" | shasum -a 256 -c`;
      box.querySelector(".parts").href = got.page;
      box.hidden = false;
      document.getElementById("now").textContent = `Version ${got.version}, an early release`;
    }
  }
}

document.querySelector("#command button").addEventListener("click", async e => {
  const words = document.querySelector("#command code");
  try {
    await navigator.clipboard.writeText(words.textContent);
    e.target.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(words);
    e.target.textContent = "Selected, now press Command C";
  }
  setTimeout(() => { e.target.textContent = "Copy the line"; }, 3000);
});

fetch(API).then(r => r.ok ? r.json() : r.status === 404 ? [] : Promise.reject(r.status)).then(show).catch(() => {
  for (const s of document.querySelectorAll("article[data-kind] .state")) {
    const a = document.createElement("a");
    a.href = HOME;
    a.textContent = "See the files on GitHub";
    s.replaceChildren(a);
  }
});
