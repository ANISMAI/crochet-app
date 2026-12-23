import { Fragment, useEffect, useState } from "react";
import { Html, StitchIcon } from "./ui.jsx";
import { heightsSvg, partChart } from "../lib/chart.js";
import { DEMO_PATTERN } from "../data/demo.js";
import {
  ABBREVIATIONS,
  CHART_TIPS,
  PROBLEMS,
  READING,
  STITCHES,
  TOOLS,
  TOPICS,
  US_UK,
} from "../data/learn.js";

export default function Learn({ sub }) {
  const stitch = STITCHES.find((s) => s.k === sub);
  const topic = stitch ? "jahitan" : TOPICS.some((t) => t.k === sub) ? sub : "mula";

  return (
    <div className="page learn">
      <nav className="learn-nav" aria-label="Topik belajar">
        {TOPICS.map((t) => (
          <Fragment key={t.k}>
            <a href={"#belajar-" + t.k} aria-current={topic === t.k && !stitch ? "page" : undefined}>
              {t.nm}
            </a>
            {t.k === "jahitan" && (
              <div className="learn-sub">
                {STITCHES.map((s) => (
                  <a key={s.k} href={"#belajar-" + s.k} aria-current={stitch?.k === s.k ? "page" : undefined}>
                    {s.nm}
                  </a>
                ))}
              </div>
            )}
          </Fragment>
        ))}
      </nav>
      <div className="learn-body">{stitch ? <StitchLesson s={stitch} /> : <Topic k={topic} />}</div>
    </div>
  );
}

function StitchLesson({ s }) {
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [s.k]);
  const idx = STITCHES.indexOf(s);
  const prev = STITCHES[idx - 1];
  const next = STITCHES[idx + 1];

  return (
    <article className="stitch">
      <a className="back" href="#belajar-jahitan">
        ‹ Semua jahitan
      </a>
      <header className="st-head card">
        <StitchIcon f={s.f} k={s.k} className="sicon big" />
        <div>
          <h1>{s.nm}</h1>
          <div className="chips">
            {s.codes.map((c) => (
              <span key={c} className="chip">
                {c}
              </span>
            ))}
          </div>
          <p className="lead">{s.bila}</p>
        </div>
      </header>

      <section className="card stepper-card">
        <p className="eyebrow">
          Langkah {i + 1} daripada {s.langkah.length}
        </p>
        <p className="instr">{s.langkah[i]}</p>
        <div className="dots">
          {s.langkah.map((_, j) => (
            <i key={j} className={j === i ? "cur" : j < i ? "ok" : ""} />
          ))}
        </div>
        <div className="navbtns">
          <button className="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
            ‹ Sebelum
          </button>
          <button className="primary" disabled={i === s.langkah.length - 1} onClick={() => setI(i + 1)}>
            Seterusnya ›
          </button>
        </div>
      </section>

      <section className="card">
        <h3>Semua langkah</h3>
        <ol className="plain-ol">
          {s.langkah.map((l, j) => (
            <li key={j} className={j === i ? "cur" : ""}>
              {l}
            </li>
          ))}
        </ol>
        <p className="tip">
          <b>Tip:</b> {s.tip}
        </p>
      </section>

      <div className="pn">
        {prev ? <a href={"#belajar-" + prev.k}>‹ {prev.nm}</a> : <span />}
        {next ? <a href={"#belajar-" + next.k}>{next.nm} ›</a> : <span />}
      </div>
    </article>
  );
}

function Table({ head, rows, code = [0] }) {
  return (
    <table className="tbl">
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            {r.map((c, j) => (
              <td key={j}>{code.includes(j) ? <code>{c}</code> : c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Topic({ k }) {
  const [q, setQ] = useState("");

  if (k === "mula")
    return (
      <article>
        <h1>Mula di sini</h1>
        <p className="lead">
          Crochet guna satu hook untuk tarik benang melalui loop, satu demi satu. Setiap gabungan tarikan dipanggil{" "}
          <b>stitch</b> (jahitan). Pattern ialah resipi: ia beritahu stitch mana nak buat, di mana, dan berapa banyak.
        </p>
        <h2>Alat dan bahan</h2>
        <div className="tools">
          {TOOLS.map(([t, d]) => (
            <div key={t} className="card">
              <b>{t}</b>
              <span>{d}</span>
            </div>
          ))}
        </div>
        <h2>Cara terbaik belajar</h2>
        <ol className="plain-ol">
          <li>
            Buat 20 <a href="#belajar-ch">chain</a> sampai tangan biasa pegang hook dan benang.
          </li>
          <li>
            Buat beberapa baris <a href="#belajar-sc">single crochet</a>. Kira stitch setiap baris.
          </li>
          <li>
            Cuba <a href="#belajar-hdc">hdc</a> dan <a href="#belajar-dc">dc</a>.
          </li>
          <li>
            Untuk amigurumi, belajar <a href="#belajar-mr">magic ring</a>, <a href="#belajar-inc">increase</a> dan{" "}
            <a href="#belajar-dec">decrease</a>.
          </li>
          <li>
            Lepas tu, cuba <a href="#jana">contoh pattern strawberi</a> langkah demi langkah.
          </li>
        </ol>
      </article>
    );

  if (k === "jahitan")
    return (
      <article>
        <h1>Jenis jahitan</h1>
        <p className="lead">
          Beza utama antara stitch ialah <b>ketinggian</b>. Lebih banyak yo sebelum masuk hook, lebih tinggi stitch
          tu. Simbol ini sama dengan simbol dalam carta.
        </p>
        <Html className="heights card" html={heightsSvg()} />
        <h2>Pilih jahitan untuk belajar</h2>
        <div className="tiles">
          {STITCHES.map((s) => (
            <a key={s.k} className="tile card" href={"#belajar-" + s.k}>
              <StitchIcon f={s.f} k={s.k} />
              <b>{s.nm}</b>
              <span className="muted">{s.codes.join(" · ")}</span>
            </a>
          ))}
        </div>
      </article>
    );

  if (k === "baca")
    return (
      <article>
        <h1>Cara baca pattern</h1>
        <p className="lead">Pattern guna tulisan ringkas. Ini maksud tulisan yang paling biasa.</p>
        <Table head={["Tulisan", "Maksud"]} rows={READING} />
      </article>
    );

  if (k === "singkatan") {
    const rows = ABBREVIATIONS.filter((r) => r.join(" ").toLowerCase().includes(q.toLowerCase()));
    return (
      <article>
        <h1>Singkatan</h1>
        <input
          type="search"
          className="search"
          placeholder="Cari singkatan, cth: yo"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Cari singkatan"
        />
        <Table head={["Singkatan", "Penuh", "Maksud"]} rows={rows} />
        {!rows.length && <p className="muted">Tiada padanan.</p>}
      </article>
    );
  }

  if (k === "carta")
    return (
      <article>
        <h1>Cara baca carta simbol</h1>
        <div className="carta-demo">
          <Html className="chart card" html={partChart(DEMO_PATTERN.bahagian[0], 3)} />
          <ol className="plain-ol">
            {CHART_TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
        <p className="small">Contoh: carta badan strawberi. Pusingan R4 menyala.</p>
      </article>
    );

  if (k === "ukus")
    return (
      <article>
        <h1>Terma US dan UK</h1>
        <p className="lead">
          Nama yang sama boleh maksudkan stitch berlainan. "dc" dalam pattern UK ialah sc dalam pattern US. Tip: kalau
          pattern ada "sc", ia mesti terma US, sebab UK tak guna singkatan sc.
        </p>
        <Table head={["US", "UK", "Nama"]} rows={US_UK} code={[0, 1]} />
      </article>
    );

  return (
    <article>
      <h1>Masalah biasa</h1>
      <div className="tools">
        {PROBLEMS.map(([t, d]) => (
          <div key={t} className="card">
            <b>{t}</b>
            <span>{d}</span>
          </div>
        ))}
      </div>
    </article>
  );
}
