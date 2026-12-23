import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Home from "./components/Home.jsx";
import Generate from "./components/Generate.jsx";
import Collection from "./components/Collection.jsx";
import Learn from "./components/Learn.jsx";
import { DEMO_PATTERN } from "./data/demo.js";
import { errorMessage, requestPattern, setPassword } from "./lib/ai.js";
import { deleteItem, loadCollection, newId, saveItem } from "./lib/storage.js";

const PAGES = ["utama", "jana", "koleksi", "belajar"];
const GEN_KEY = "corak-gen-v2";

const EMPTY_GEN = {
  step: 1,
  opts: { level: "Sederhana", terms: "US", size: "", notes: "" },
  pattern: null,
  demo: false,
  done: {},
  sel: { p: 0, s: 0 },
  hist: [], // [jawapan0, minta1, jawapan1, ...]
  savedId: null,
  saveState: "",
};

function loadGen() {
  try {
    const g = JSON.parse(localStorage.getItem(GEN_KEY) || "null") || {};
    const out = { ...EMPTY_GEN, ...g, opts: { ...EMPTY_GEN.opts, ...(g.opts || {}) }, saveState: "" };
    // Gambar tak disimpan, jadi jangan buka semula di langkah Tetapan.
    if (out.step === 2) out.step = 1;
    return out;
  } catch {
    return { ...EMPTY_GEN };
  }
}

function readRoute() {
  const h = decodeURIComponent(location.hash.slice(1));
  const [page, ...rest] = h.split("-");
  return PAGES.includes(page) ? { page, sub: rest.join("-") } : { page: "utama", sub: "" };
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [gen, setGen] = useState(loadGen);
  const [imgs, setImgs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ msg: "", err: false });
  const [needPass, setNeedPass] = useState(false);
  const lastCall = useRef(null);
  const [saved, setSaved] = useState("loading");
  const [savedErr, setSavedErr] = useState("");

  // Simpan keadaan wizard supaya tak hilang bila page dimuat semula.
  useEffect(() => {
    try {
      localStorage.setItem(GEN_KEY, JSON.stringify({ ...gen, saveState: "" }));
    } catch {
      /* storage penuh */
    }
  }, [gen]);

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  const reload = useCallback(() => {
    setSaved("loading");
    loadCollection()
      .then((items) => {
        setSaved(items);
        setSavedErr("");
      })
      .catch((e) => {
        setSaved(null);
        setSavedErr(e?.message || "");
      });
  }, []);
  useEffect(reload, [reload]);

  // Kemas kini item koleksi (kemajuan), simpan selepas 700 ms tanpa perubahan.
  const timers = useRef(new Map());
  const pending = useRef(new Map());
  const updateItem = useCallback((id, patch) => {
    setSaved((list) =>
      Array.isArray(list)
        ? list.map((it) => {
            if (it.id !== id) return it;
            const next = { ...it, ...patch, updated: Date.now() };
            pending.current.set(id, next);
            return next;
          })
        : list,
    );
    clearTimeout(timers.current.get(id));
    timers.current.set(
      id,
      setTimeout(() => {
        const it = pending.current.get(id);
        if (it) saveItem(it).catch((e) => setStatus({ msg: "Gagal simpan kemajuan: " + errorMessage(e), err: true }));
      }, 700),
    );
    // Kalau pattern yang sama sedang dibuka di wizard, selaraskan kemajuan.
    setGen((g) =>
      g.savedId === id
        ? { ...g, ...("done" in patch ? { done: patch.done } : {}), ...("sel" in patch ? { sel: patch.sel } : {}) }
        : g,
    );
  }, []);

  // Kemajuan dalam wizard untuk pattern yang dah disimpan -> kemas kini koleksi.
  const lastSynced = useRef("");
  useEffect(() => {
    if (!gen.savedId) return;
    const sig = JSON.stringify([gen.done, gen.sel]);
    if (lastSynced.current === "") {
      lastSynced.current = sig;
      return;
    }
    if (sig !== lastSynced.current) {
      lastSynced.current = sig;
      updateItem(gen.savedId, { done: gen.done, sel: gen.sel });
    }
  }, [gen.done, gen.sel, gen.savedId, updateItem]);

  async function save() {
    if (!gen.pattern || gen.savedId) return;
    const now = Date.now();
    const item = { id: newId(), pattern: gen.pattern, done: gen.done, sel: gen.sel, opts: gen.opts, created: now, updated: now };
    setGen((g) => ({ ...g, saveState: "saving" }));
    try {
      await saveItem(item);
      lastSynced.current = JSON.stringify([gen.done, gen.sel]);
      setSaved((list) => (Array.isArray(list) ? [item, ...list] : [item]));
      setGen((g) => ({ ...g, savedId: item.id, saveState: "" }));
      setStatus({ msg: "Disimpan dalam koleksi. Kemajuan kau akan disimpan secara automatik.", err: false });
    } catch (e) {
      setGen((g) => ({ ...g, saveState: "" }));
      setStatus({ msg: errorMessage(e), err: true });
    }
  }

  async function remove(id) {
    try {
      await deleteItem(id);
      setSaved((list) => (Array.isArray(list) ? list.filter((x) => x.id !== id) : list));
      setGen((g) => (g.savedId === id ? { ...g, savedId: null } : g));
      location.hash = "#koleksi";
    } catch (e) {
      setStatus({ msg: errorMessage(e), err: true });
    }
  }

  async function callAi(request) {
    lastCall.current = { request };
    setBusy(true);
    setStatus({ msg: "AI sedang tengok gambar…", err: false });
    const isRefine = !!request;
    try {
      const res = await requestPattern(
        { opts: gen.opts, blobs: imgs.map((im) => im.blob), hist: isRefine ? gen.hist : [], request },
        (n) =>
          setStatus({
            msg: n > 20 ? `AI sedang menulis pattern… (${n} aksara)` : "AI sedang berfikir…",
            err: false,
          }),
      );
      setGen((g) => ({
        ...g,
        pattern: res.pattern,
        demo: false,
        done: {},
        sel: { p: 0, s: 0 },
        step: 3,
        hist: isRefine ? [...g.hist, request, res.text] : [res.text],
        savedId: isRefine ? g.savedId : null,
      }));
      if (isRefine && gen.savedId)
        updateItem(gen.savedId, { pattern: res.pattern, done: {}, sel: { p: 0, s: 0 } });
      setStatus({
        msg: res.truncated ? 'Siap, tapi jawapan terpotong. Cuba minta "teruskan" dalam Betulkan pattern.' : "",
        err: !!res.truncated,
      });
    } catch (e) {
      if (e?.code === "password") setNeedPass(true);
      setStatus({ msg: (e?.code === "password" ? "" : "Gagal: ") + errorMessage(e), err: true });
    } finally {
      setBusy(false);
    }
  }

  const onPassword = (pw) => {
    setPassword(pw);
    setNeedPass(false);
    if (lastCall.current) callAi(lastCall.current.request);
  };

  const onGenerate = () => {
    if (!imgs.length) return setStatus({ msg: "Pilih sekurang-kurangnya satu gambar dulu.", err: true });
    callAi("");
  };

  const onRefine = (text) => {
    if (!imgs.length)
      return setStatus({
        msg: "Gambar asal dah hilang (page dimuat semula). Upload semula gambar di langkah 1 dulu.",
        err: true,
      });
    callAi(text);
  };

  const onDemo = () => {
    setStatus({ msg: "", err: false });
    setGen((g) => ({ ...g, pattern: DEMO_PATTERN, demo: true, done: {}, sel: { p: 0, s: 0 }, hist: [], savedId: null, step: 3 }));
  };

  const onReset = () => {
    imgs.forEach((im) => URL.revokeObjectURL(im.url));
    setImgs([]);
    setStatus({ msg: "", err: false });
    setGen((g) => ({ ...EMPTY_GEN, opts: g.opts }));
  };

  let page;
  if (route.page === "jana")
    page = (
      <Generate
        gen={gen}
        setGen={setGen}
        imgs={imgs}
        setImgs={setImgs}
        busy={busy}
        status={status}
        needPass={needPass}
        onPassword={onPassword}
        onGenerate={onGenerate}
        onRefine={onRefine}
        onSave={save}
        onDemo={onDemo}
        onReset={onReset}
      />
    );
  else if (route.page === "koleksi")
    page = (
      <Collection
        saved={saved}
        savedErr={savedErr}
        openId={route.sub}
        onUpdate={updateItem}
        onDelete={remove}
        onRetry={reload}
      />
    );
  else if (route.page === "belajar") page = <Learn sub={route.sub} />;
  else page = <Home saved={saved} />;

  return (
    <div className="app">
      <Sidebar page={route.page} savedCount={Array.isArray(saved) ? saved.length : 0} />
      <main className="main">{page}</main>
    </div>
  );
}
