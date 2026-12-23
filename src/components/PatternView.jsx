import { Fragment, useEffect, useState } from "react";
import { Html, Progress, StitchIcon } from "./ui.jsx";
import { learnKey, partChart, patternTokens, stepTokens, tokenLabel } from "../lib/chart.js";
import { countDone, countSteps, isHex } from "../lib/pattern.js";

const TABS = [
  ["langkah", "Langkah demi langkah"],
  ["senarai", "Semua langkah"],
  ["info", "Bahan dan info"],
];

/**
 * Paparan pattern: langkah demi langkah dengan carta, senarai penuh, dan info.
 * done: { "bahagian-langkah": true }, sel: { p, s }
 */
export default function PatternView({ pattern, done = {}, sel, onSel, onToggle, terms = "US", demo, actions, children }) {
  const [tab, setTab] = useState("langkah");
  const parts = pattern.bahagian || [];
  const p = Math.min(sel?.p ?? 0, Math.max(0, parts.length - 1));
  const part = parts[p];
  const steps = part?.langkah || [];
  const s = Math.min(sel?.s ?? 0, Math.max(0, steps.length - 1));
  const step = steps[s];
  const key = p + "-" + s;
  const total = countSteps(pattern);
  const doneCount = countDone(done);
  const conf = String(pattern.keyakinan || "").toLowerCase();
  const isFirst = p === 0 && s === 0;
  const isLast = p === parts.length - 1 && s === steps.length - 1;

  const move = (delta) => {
    let np = p;
    let ns = s + delta;
    if (ns >= steps.length && p < parts.length - 1) {
      np = p + 1;
      ns = 0;
    } else if (ns < 0 && p > 0) {
      np = p - 1;
      ns = (parts[np].langkah || []).length - 1;
    }
    ns = Math.max(0, Math.min(ns, (parts[np]?.langkah || []).length - 1));
    onSel({ p: np, s: ns });
  };

  // Anak panah kiri/kanan untuk tukar langkah.
  useEffect(() => {
    if (tab !== "langkah") return;
    const onKey = (e) => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === "ArrowRight" && !isLast) move(1);
      if (e.key === "ArrowLeft" && !isFirst) move(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const partDone = (i) => (parts[i].langkah || []).filter((_, j) => done[i + "-" + j]).length;
  const chart = part ? partChart(part, s) : "";

  return (
    <div className="pv">
      <header className="pv-head card">
        <div className="pv-title">
          <div>
            <h1>
              {pattern.nama} {demo && <span className="tag">Contoh</span>}
            </h1>
            <div className="chips">
              {pattern.jenis && <span className="chip">{pattern.jenis}</span>}
              {pattern.tahap && <span className="chip">Tahap: {pattern.tahap}</span>}
              {pattern.saiz_siap && <span className="chip">{pattern.saiz_siap}</span>}
              {conf && <span className={"chip c-" + conf}>Keyakinan AI: {pattern.keyakinan}</span>}
            </div>
          </div>
          {actions && <div className="pv-actions">{actions}</div>}
        </div>
        {pattern.ringkasan && <p className="lead">{pattern.ringkasan}</p>}
        <Progress value={doneCount} total={total} />
      </header>

      <div className="tabs-sub" role="tablist">
        {TABS.map(([k, nm]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            {nm}
          </button>
        ))}
      </div>

      {tab === "langkah" && part && (
        <>
          {parts.length > 1 && (
            <div className="part-pick" aria-label="Bahagian">
              {parts.map((pt, i) => (
                <button key={i} className={i === p ? "on" : ""} onClick={() => onSel({ p: i, s: 0 })}>
                  {isHex(pt.warna_hex) && <i style={{ background: pt.warna_hex }} />}
                  {pt.nama}{" "}
                  <small>
                    {partDone(i)}/{(pt.langkah || []).length}
                  </small>
                </button>
              ))}
            </div>
          )}
          <div className="stepmode">
            <div className="chartbox card">
              {chart ? (
                <Html className="chart" html={chart} />
              ) : (
                <p className="muted center">Bahagian ini tiada carta simbol.</p>
              )}
              <p className="small center">Warna terang = langkah sekarang · pudar = belum dibuat</p>
            </div>
            <div className="stepcard card">
              <p className="eyebrow">
                {part.nama} · langkah {s + 1} daripada {steps.length}
              </p>
              <h2 className="big">{step?.label}</h2>
              <p className="instr">{step?.arahan}</p>
              {step?.jumlah && (
                <p className="count">
                  Jumlah stitch di akhir: <b>{step.jumlah}</b>
                </p>
              )}
              {step && !step.carta && <p className="small">Langkah ini tiada carta.</p>}
              {stepTokens(step).length > 0 && (
                <div className="uses">
                  <p className="small">Jahitan dalam langkah ini (klik untuk belajar):</p>
                  <div className="uses-list">
                    {stepTokens(step).map((t, i) => (
                      <a key={i} href={"#belajar-" + learnKey(t)}>
                        <StitchIcon f={t} /> <b>{tokenLabel(t, terms).title}</b>
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <label className="donebox">
                <input type="checkbox" checked={!!done[key]} onChange={(e) => onToggle(key, e.target.checked)} />
                Dah siap langkah ini
              </label>
              <div className="dots" aria-hidden="true">
                {steps.map((_, i) => (
                  <i key={i} className={(i === s ? "cur " : "") + (done[p + "-" + i] ? "ok" : "")} />
                ))}
              </div>
              <div className="navbtns">
                <button className="ghost" disabled={isFirst} onClick={() => move(-1)}>
                  ‹ Sebelum
                </button>
                <button
                  className="primary"
                  disabled={isLast}
                  onClick={() => {
                    if (!done[key]) onToggle(key, true);
                    move(1);
                  }}
                >
                  {isLast ? "Langkah terakhir" : "Siap, seterusnya ›"}
                </button>
              </div>
              {part.nota && <p className="small note">{part.nota}</p>}
            </div>
          </div>
        </>
      )}

      {tab === "senarai" &&
        parts.map((pt, i) => (
          <section key={i} className="card">
            <h3>
              {isHex(pt.warna_hex) && <i className="dot" style={{ background: pt.warna_hex }} />}
              {pt.nama}
              {pt.warna && <span className="muted"> · {pt.warna}</span>}
            </h3>
            <ol className="steplist">
              {(pt.langkah || []).map((st, j) => {
                const k = i + "-" + j;
                return (
                  <li key={j} className={done[k] ? "done" : ""}>
                    <input
                      type="checkbox"
                      checked={!!done[k]}
                      onChange={(e) => onToggle(k, e.target.checked)}
                      aria-label={"Tanda " + st.label + " siap"}
                    />
                    <button
                      onClick={() => {
                        onSel({ p: i, s: j });
                        setTab("langkah");
                      }}
                    >
                      <b>{st.label}</b>
                      <span>{st.arahan}</span>
                      <em>{st.jumlah ? "(" + st.jumlah + ")" : ""}</em>
                    </button>
                  </li>
                );
              })}
            </ol>
            {pt.nota && <p className="small">{pt.nota}</p>}
          </section>
        ))}

      {tab === "info" && (
        <div className="info-grid">
          <section className="card">
            <h3>Bahan</h3>
            <dl className="kv">
              {(pattern.bahan || []).map((b, i) => (
                <Fragment key={i}>
                  <dt>{b.item}</dt>
                  <dd>{b.butiran}</dd>
                </Fragment>
              ))}
            </dl>
          </section>
          <section className="card">
            <h3>Singkatan ({terms})</h3>
            <dl className="kv">
              {(pattern.singkatan || []).map((a, i) => (
                <Fragment key={i}>
                  <dt>{a.kod}</dt>
                  <dd>{a.maksud}</dd>
                </Fragment>
              ))}
            </dl>
          </section>
          {patternTokens(pattern).length > 0 && (
            <section className="card wide">
              <h3>Petunjuk simbol</h3>
              <div className="legend">
                {patternTokens(pattern).map((t, i) => {
                  const l = tokenLabel(t, terms);
                  return (
                    <a key={i} href={"#belajar-" + learnKey(t)}>
                      <StitchIcon f={t} />
                      <span>
                        <b>{l.title}</b>
                        {l.sub}
                      </span>
                    </a>
                  );
                })}
              </div>
              <p className="small">Klik simbol untuk tengok cara buat.</p>
            </section>
          )}
          {pattern.pemasangan?.length > 0 && (
            <section className="card">
              <h3>Pemasangan</h3>
              <ul>
                {pattern.pemasangan.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {pattern.tips?.length > 0 && (
            <section className="card">
              <h3>Tips</h3>
              <ul>
                {pattern.tips.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {pattern.andaian?.length > 0 && (
            <section className="card wide">
              <h3>Andaian AI</h3>
              <p className="small">Bahagian yang AI agak sebab tak jelas dalam gambar.</p>
              <ul>
                {pattern.andaian.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {children}
    </div>
  );
}
