const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwl6SkrpUnymgJ_zuGEiZ0VCLcBntfKmTKEyQy1PtY_pIV3zO9WYjQkBfizP-P2IYmD/exec";

const QUARTERS = ["1st Quarter", "2nd Quarter", "3rd Quarter", "4th Quarter"];
const select = document.getElementById("juz");
const cards = document.getElementById("cards");
const statusEl = document.getElementById("status");
let rows = [];

for (let i = 1; i <= 30; i++) {
  const o = document.createElement("option");
  o.value = i;
  o.textContent = "Juz " + i;
  select.appendChild(o);
}

function setStatus(msg, err) {
  statusEl.textContent = msg;
  statusEl.className = err ? "err" : "";
}

async function load() {
  setStatus("Loading...");
  try {
    const res = await fetch(WEB_APP_URL);
    rows = await res.json();
    setStatus("Updated " + new Date().toLocaleTimeString());
    render();
  } catch (e) {
    setStatus("Could not load sheet: " + e.message, true);
  }
}

function cell(row, i) {
  const v = row[i] || {};
  return { text: v.t || "", note: v.n || "" };
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function noteBlock(label, note) {
  const d = el("div", "note");
  d.appendChild(el("small", "", label));
  d.appendChild(document.createTextNode(note));
  return d;
}

function render() {
  cards.replaceChildren();
  const juz = select.value;
  const row = rows.find(r => cell(r, 0).text === juz);
  if (!row) { cards.appendChild(el("p", "empty", "No data for Juz " + juz)); return; }
  const status = cell(row, 1).text;
  QUARTERS.forEach((name, q) => {
    const base = 2 + q * 4;
    const date = cell(row, base), days = cell(row, base + 1);
    const stucks = cell(row, base + 2), mistakes = cell(row, base + 3);
    const card = el("section", "card q" + (q + 1));
    card.appendChild(el("h2", "", name));
    if (!date.text) {
      card.appendChild(el("p", "empty", "Not revised yet"));
      cards.appendChild(card);
      return;
    }
    const meta = el("div", "meta");
    meta.appendChild(el("span", "", "Last: " + date.text));
    meta.appendChild(el("span", "", days.text + " days ago"));
    card.appendChild(meta);
    const stats = el("div", "stats");
    const s = el("div", "stat" + (+stucks.text > 0 ? " warn" : ""));
    s.append(el("b", "", stucks.text || "0"), el("span", "", "Stucks"));
    const m = el("div", "stat" + (+mistakes.text > 0 ? " bad" : ""));
    m.append(el("b", "", mistakes.text || "0"), el("span", "", "Mistakes"));
    stats.append(s, m);
    card.appendChild(stats);
    if (stucks.note) card.appendChild(noteBlock("Stucks", stucks.note));
    if (mistakes.note) card.appendChild(noteBlock("Mistakes", mistakes.note));
    cards.appendChild(card);
  });
  if (status) statusEl.textContent += "  |  Status: " + status;
}

select.addEventListener("change", render);
load();
