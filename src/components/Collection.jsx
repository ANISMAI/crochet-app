import { useRef, useState } from "react";
import PatternView from "./PatternView.jsx";
import { Progress, Spinner, Swatches } from "./ui.jsx";
import { exportCollection, importCollection } from "../lib/storage.js";
import { countDone, countSteps, patternToText } from "../lib/pattern.js";

const fmtDate = (t) =>
  t ? new Date(t).toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" }) : "";

function Backup({ saved, onImported }) {
  const fileRef = useRef(null);
  const [msg, setMsg] = useState({ t: "", err: false });

  async function doImport(file) {
    if (!file) return;
    try {
      const n = await importCollection(file);
      setMsg({ t: `${n} pattern diimport.`, err: false });
      onImported();
    } catch (e) {
      setMsg({ t: e.message, err: true });
    }
  }

  return (
    <div className="backup">
      <button className="ghost" disabled={!saved.length} onClick={() => exportCollection(saved)}>
        Eksport koleksi
      </button>
      <button className="ghost" onClick={() => fileRef.current?.click()}>
        Import fail
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          doImport(e.target.files[0]);
          e.target.value = "";
        }}
      />
      {msg.t && <span className={"status" + (msg.err ? " err" : "")}>{msg.t}</span>}
    </div>
  );
}

export default function Collection({ saved, savedErr, openId, onUpdate, onDelete, onRetry }) {
  const [confirmDel, setConfirmDel] = useState(false);
  const [copyMsg, setCopyMsg] = useState("");

  if (saved === "loading")
    return (
      <div className="page">
        <h1>Koleksi saya</h1>
        <Spinner>Memuatkan koleksi…</Spinner>
      </div>
    );

  if (saved === null)
    return (
      <div className="page">
        <h1>Koleksi saya</h1>
        <section className="card empty">
          <b>Koleksi tak dapat dimuatkan</b>
          <p className="muted">{savedErr || "Browser ini mungkin menyekat storage."}</p>
          <button className="ghost" onClick={onRetry}>
            Cuba lagi
          </button>
        </section>
      </div>
    );

  const item = openId && saved.find((x) => x.id === openId);

  if (openId && !item)
    return (
      <div className="page">
        <a className="back" href="#koleksi">
          ‹ Semua pattern
        </a>
        <section className="card empty">
          <b>Pattern ini tak dijumpai.</b>
          <p className="muted">Mungkin dah dipadam.</p>
        </section>
      </div>
    );

  if (item) {
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(patternToText(item.pattern));
        setCopyMsg("Disalin!");
      } catch {
        setCopyMsg("Tak dapat salin");
      }
      setTimeout(() => setCopyMsg(""), 1800);
    };
    return (
      <div className="page">
        <a className="back" href="#koleksi">
          ‹ Semua pattern
        </a>
        <PatternView
          pattern={item.pattern}
          done={item.done || {}}
          sel={item.sel}
          terms={item.opts?.terms || "US"}
          onSel={(sel) => onUpdate(item.id, { sel })}
          onToggle={(k, v) => onUpdate(item.id, { done: { ...(item.done || {}), [k]: v } })}
          actions={
            <>
              <button className="ghost" onClick={copy}>
                {copyMsg || "Salin"}
              </button>
              {confirmDel ? (
                <>
                  <button
                    className="danger"
                    onClick={() => {
                      setConfirmDel(false);
                      onDelete(item.id);
                    }}
                  >
                    Ya, padam
                  </button>
                  <button className="ghost" onClick={() => setConfirmDel(false)}>
                    Batal
                  </button>
                </>
              ) : (
                <button className="ghost" onClick={() => setConfirmDel(true)}>
                  Padam
                </button>
              )}
            </>
          }
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="coll-head">
        <div>
          <h1>Koleksi saya</h1>
          <p className="muted">
            Disimpan dalam browser ini sahaja. Guna Eksport dan Import untuk pindah ke phone atau komputer lain.
          </p>
        </div>
        <Backup saved={saved} onImported={onRetry} />
      </div>
      {saved.length === 0 ? (
        <section className="card empty">
          <b>Belum ada pattern disimpan</b>
          <p className="muted">Jana pattern dari gambar, kemudian tekan "Simpan ke koleksi".</p>
          <a className="btn primary" href="#jana">
            Jana pattern
          </a>
        </section>
      ) : (
        <div className="coll-grid">
          {saved.map((it) => (
            <a key={it.id} className="coll card" href={"#koleksi-" + it.id}>
              <div className="coll-top">
                <b>{it.pattern.nama}</b>
                <Swatches pattern={it.pattern} />
              </div>
              <span className="muted">{[it.pattern.jenis, it.pattern.tahap].filter(Boolean).join(" · ")}</span>
              <Progress value={countDone(it.done)} total={countSteps(it.pattern)} />
              <span className="small">Dikemas kini {fmtDate(it.updated)}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
