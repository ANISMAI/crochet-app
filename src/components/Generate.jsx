import { useRef, useState } from "react";
import PatternView from "./PatternView.jsx";
import { Spinner } from "./ui.jsx";
import { shrinkImage } from "../lib/ai.js";
import { patternToText } from "../lib/pattern.js";

const STEPS = ["Gambar", "Tetapan", "Pattern"];

function PasswordBox({ onPassword }) {
  const [v, setV] = useState("");
  return (
    <form
      className="passbox"
      onSubmit={(e) => {
        e.preventDefault();
        if (v) onPassword(v);
      }}
    >
      <p>Website ini dilindungi kata laluan. Masukkan kata laluan untuk guna AI.</p>
      <input
        type="password"
        autoComplete="current-password"
        aria-label="Kata laluan"
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      <button className="primary" disabled={!v}>
        Teruskan
      </button>
    </form>
  );
}

export default function Generate({
  gen,
  setGen,
  imgs,
  setImgs,
  busy,
  status,
  needPass,
  onPassword,
  onGenerate,
  onRefine,
  onSave,
  onDemo,
  onReset,
}) {
  const [dragging, setDragging] = useState(false);
  const [refineText, setRefineText] = useState("");
  const [copyMsg, setCopyMsg] = useState("");
  const [imgErr, setImgErr] = useState("");
  const fileRef = useRef(null);

  const step = gen.pattern ? gen.step : Math.min(gen.step, 2);
  const goStep = (n) => setGen((g) => ({ ...g, step: n }));
  const setOpt = (k, v) => setGen((g) => ({ ...g, opts: { ...g.opts, [k]: v } }));

  async function addFiles(list) {
    const files = [...list].filter((f) => f.type.startsWith("image/"));
    const next = [...imgs];
    let err = "";
    for (const f of files) {
      if (next.length >= 3) {
        err = "Maksimum 3 gambar.";
        break;
      }
      try {
        const blob = await shrinkImage(f);
        next.push({ blob, url: URL.createObjectURL(blob) });
      } catch {
        err = "Tak dapat baca satu gambar.";
      }
    }
    setImgErr(err);
    setImgs(next);
  }

  function removeImg(i) {
    URL.revokeObjectURL(imgs[i].url);
    setImgs(imgs.filter((_, j) => j !== i));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(patternToText(gen.pattern));
      setCopyMsg("Disalin!");
    } catch {
      setCopyMsg("Tak dapat salin");
    }
    setTimeout(() => setCopyMsg(""), 1800);
  }

  return (
    <div className="page">
      <ol className="stepper" aria-label="Langkah">
        {STEPS.map((nm, i) => {
          const n = i + 1;
          const enabled = n === 1 || (n === 2 && imgs.length > 0) || (n === 3 && gen.pattern);
          return (
            <li key={nm} className={(step === n ? "on " : "") + (step > n ? "past" : "")}>
              <button disabled={!enabled || busy} onClick={() => goStep(n)}>
                <b>{n}</b>
                {nm}
              </button>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <section className="card wizard">
          <h1>Upload gambar</h1>
          <p className="muted">
            Sampai 3 gambar: hasil siap dari sudut berlainan, atau carta simbol crochet. Lebih jelas gambar, lebih
            tepat pattern.
          </p>
          <div
            className={"drop" + (dragging ? " on" : "")}
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            role="button"
            tabIndex={0}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            {imgs.length > 0 ? (
              <div className="thumbs">
                {imgs.map((im, i) => (
                  <figure key={im.url}>
                    <img src={im.url} alt={"Gambar " + (i + 1)} />
                    <button
                      type="button"
                      aria-label={"Buang gambar " + (i + 1)}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImg(i);
                      }}
                    >
                      ×
                    </button>
                  </figure>
                ))}
              </div>
            ) : (
              <div className="drop-ico" aria-hidden="true">
                ＋
              </div>
            )}
            <span>
              <b>{imgs.length ? `${imgs.length}/3 gambar. Klik untuk tambah` : "Klik untuk pilih gambar"}</b> atau
              seret ke sini
            </span>
          </div>
          {imgErr && <p className="status err">{imgErr}</p>}
          <div className="wiz-nav">
            <button className="ghost" onClick={onDemo}>
              Tengok contoh dulu
            </button>
            <button className="primary" disabled={!imgs.length} onClick={() => goStep(2)}>
              Seterusnya ›
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="card wizard">
          <h1>Tetapan</h1>
          <div className="mini-thumbs">
            {imgs.map((im, i) => (
              <img key={im.url} src={im.url} alt={"Gambar " + (i + 1)} />
            ))}
          </div>
          <div className="form2">
            <div>
              <label htmlFor="level">Tahap kemahiran</label>
              <select id="level" value={gen.opts.level} onChange={(e) => setOpt("level", e.target.value)}>
                <option>Pemula</option>
                <option>Sederhana</option>
                <option>Mahir</option>
              </select>
            </div>
            <div>
              <label htmlFor="terms">Terma jahitan</label>
              <select id="terms" value={gen.opts.terms} onChange={(e) => setOpt("terms", e.target.value)}>
                <option value="US">US (sc, dc)</option>
                <option value="UK">UK (dc, tr)</option>
              </select>
            </div>
          </div>
          <label htmlFor="size">Saiz anggaran (pilihan)</label>
          <input
            id="size"
            type="text"
            placeholder="cth: tinggi 8 cm"
            value={gen.opts.size}
            onChange={(e) => setOpt("size", e.target.value)}
          />
          <label htmlFor="notes">Maklumat tambahan (pilihan)</label>
          <textarea
            id="notes"
            placeholder="cth: benang cotton 4-ply, nak tahu cara buat telinga dia"
            value={gen.opts.notes}
            onChange={(e) => setOpt("notes", e.target.value)}
          />
          {busy && <Spinner>{status.msg}</Spinner>}
          {!busy && status.msg && <p className={"status" + (status.err ? " err" : "")}>{status.msg}</p>}
          {needPass && !busy && <PasswordBox onPassword={onPassword} />}
          <div className="wiz-nav">
            <button className="ghost" disabled={busy} onClick={() => goStep(1)}>
              ‹ Kembali
            </button>
            <button className="primary" disabled={busy || !imgs.length} onClick={onGenerate}>
              {busy ? "Sedang jana…" : "Jana pattern"}
            </button>
          </div>
        </section>
      )}

      {step === 3 && gen.pattern && (
        <PatternView
          pattern={gen.pattern}
          done={gen.done}
          sel={gen.sel}
          demo={gen.demo}
          terms={gen.opts.terms}
          onSel={(sel) => setGen((g) => ({ ...g, sel }))}
          onToggle={(k, v) => setGen((g) => ({ ...g, done: { ...g.done, [k]: v } }))}
          actions={
            <>
              {!gen.demo && (
                <button className="primary" onClick={onSave} disabled={gen.saveState === "saving"}>
                  {gen.savedId ? "Disimpan ✓" : gen.saveState === "saving" ? "Menyimpan…" : "Simpan ke koleksi"}
                </button>
              )}
              <button className="ghost" onClick={copy}>
                {copyMsg || "Salin"}
              </button>
              <button className="ghost" onClick={onReset}>
                Mula baru
              </button>
            </>
          }
        >
          {status.msg && <p className={"status" + (status.err ? " err" : "")}>{status.msg}</p>}
          {!gen.demo && (
            <section className="card refine">
              <h3>Betulkan pattern</h3>
              <p className="small">
                Contoh: "telinga dia lebih panjang", "tukar ke terma UK", "terangkan R3 dengan lebih detail".
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (refineText.trim()) {
                    onRefine(refineText.trim());
                    setRefineText("");
                  }
                }}
              >
                <input
                  type="text"
                  value={refineText}
                  onChange={(e) => setRefineText(e.target.value)}
                  placeholder="Apa yang nak diubah?"
                />
                <button className="primary" disabled={busy || !refineText.trim()}>
                  {busy ? "Sedang ubah…" : "Hantar"}
                </button>
              </form>
              {busy && <Spinner>{status.msg}</Spinner>}
              {needPass && !busy && <PasswordBox onPassword={onPassword} />}
            </section>
          )}
        </PatternView>
      )}
    </div>
  );
}
