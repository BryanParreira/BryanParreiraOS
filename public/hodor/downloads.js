// The newest Hodor for each kind of computer comes from a small list next to the files, so this page
// needs no edit when a new version comes out:
// { "arm64": { "version": "0.1.0-122", "file": "hodor-arm64-0.1.0-122.iso", "size": 2736660480, "sha256": "..." } }
const FILES = "https://get.bryanparreira.com/hodor/";
const make = (tag, text, name) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: name ?? "" });
const every = (what, inside = document) => [...inside.querySelectorAll(what)];

function show(list) {
  const check = document.getElementById("check"), versions = [], listed = new Set();
  for (const slot of every("[data-file]")) {
    const kind = slot.dataset.file, got = list[kind], state = slot.querySelector(".state");
    if (!got) { state.textContent = "Coming soon"; continue; }
    const go = make("a", `Download, ${(got.size / 1e9).toFixed(1)} GB`, "go");
    go.href = FILES + encodeURIComponent(got.file);
    go.setAttribute("aria-label", `${go.textContent}, ${slot.querySelector("b").textContent}`);
    state.replaceWith(go);
    if (listed.has(kind)) continue;
    listed.add(kind);
    versions.push(got.version);
    const line = make("p", got.file + ": ");
    line.append(make("code", got.sha256));
    check.append(line);
    check.hidden = false;
  }
  if (versions.length) document.getElementById("now").textContent = `Version ${versions[0]}, an early release`;
}
fetch(FILES + "index.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).then(show).catch(() => show({}));

// One of a few, chosen with buttons.
const press = (buttons, one) => buttons.forEach(b => b.setAttribute("aria-pressed", b === one));

// The tour. Without this script the pictures simply follow each other.
const tour = document.querySelector(".tour"), stops = make("div", "", "stops");
for (const f of every("figure", tour)) {
  const b = make("button"), [name, ...rest] = f.querySelector("figcaption").childNodes;
  b.type = "button";
  b.append(name.cloneNode(true), make("span", rest.map(n => n.textContent).join("").trim()));
  b.onclick = () => { press(every("button", stops), b); every("figure", tour).forEach(x => x.classList.toggle("on", x === f)); };
  stops.append(b);
}
tour.prepend(stops);
tour.classList.add("on");
stops.firstChild.click();

// The tools, one subject at a time, or all that match a word. Without this script they are all listed.
const all = document.querySelector(".all"), kinds = every(".kinds a"), find = document.getElementById("find"), items = every(".group li");
function pick(link) {
  for (const li of items) li.hidden = false;
  document.querySelector(".none").hidden = true;
  for (const k of kinds) {
    k.classList.toggle("on", k === link);
    k.setAttribute("aria-pressed", k === link);
    document.querySelector(k.hash).classList.toggle("on", k === link);
  }
}
all.classList.add("tabbed");
for (const k of kinds) { k.role = "button"; k.onclick = e => { e.preventDefault(); find.value = ""; pick(k); }; }
const first = kinds.find(k => k.hash === location.hash) || kinds[0];
pick(first);
document.querySelector(".find").hidden = false;
find.oninput = () => {
  const word = find.value.trim().toLowerCase();
  if (!word) { pick(first); return; }
  let any = false;
  for (const k of kinds) {
    const group = document.querySelector(k.hash), whole = k.textContent.toLowerCase().includes(word);
    let some = false;
    for (const li of every("li", group)) { li.hidden = !whole && !li.textContent.toLowerCase().includes(word); some ||= !li.hidden; }
    group.classList.toggle("on", some);
    k.classList.toggle("on", some);
    k.setAttribute("aria-pressed", some);
    any ||= some;
  }
  document.querySelector(".none").hidden = any;
};

// The privacy switch.
const route = document.querySelector(".route"), modes = every(".modes button");
route.classList.add("on");
for (const b of modes) b.onclick = () => { press(modes, b); route.dataset.now = b.dataset.mode; };
