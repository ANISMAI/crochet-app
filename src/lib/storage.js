// Koleksi pattern disimpan dalam localStorage browser.

const KEY = "corak-koleksi-v1";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function writeAll(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    throw new Error("Tak dapat simpan dalam browser ini (storage penuh atau disekat).");
  }
}

const sortItems = (items) =>
  items.filter((x) => x && x.id && x.pattern).sort((a, b) => (b.updated || 0) - (a.updated || 0));

export async function loadCollection() {
  return sortItems(Object.values(readAll()));
}

export async function saveItem(item) {
  const all = readAll();
  all[item.id] = item;
  writeAll(all);
}

export async function deleteItem(id) {
  const all = readAll();
  delete all[id];
  writeAll(all);
}

export const newId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function exportCollection(items) {
  const blob = new Blob([JSON.stringify({ app: "corak-crochet", version: 1, items }, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `koleksi-crochet-${new Date().toLocaleDateString("en-CA")}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Pulangkan bilangan pattern yang diimport (yang lebih baru sahaja ditimpa).
export async function importCollection(file) {
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("Fail ini bukan fail koleksi yang sah.");
  }
  const items = (Array.isArray(data?.items) ? data.items : []).filter(
    (x) => x && typeof x.id === "string" && x.pattern && Array.isArray(x.pattern.bahagian),
  );
  if (!items.length) throw new Error("Tiada pattern dijumpai dalam fail ini.");
  const all = readAll();
  let n = 0;
  for (const it of items) {
    if (!all[it.id] || (it.updated || 0) > (all[it.id].updated || 0)) {
      all[it.id] = it;
      n++;
    }
  }
  writeAll(all);
  return n;
}
