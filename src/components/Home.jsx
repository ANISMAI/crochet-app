import { Icon, Progress, StitchIcon, Swatches } from "./ui.jsx";
import { STITCHES } from "../data/learn.js";
import { countDone, countSteps } from "../lib/pattern.js";

export default function Home({ saved }) {
  const recent = Array.isArray(saved) ? saved.slice(0, 3) : [];
  const first = ["ch", "sc", "mr", "inc"].map((k) => STITCHES.find((s) => s.k === k));

  return (
    <div className="page home">
      <section className="hero">
        <div>
          <h1>Nak buat apa hari ni?</h1>
          <p>
            Upload gambar hasil crochet atau carta, dan dapat pattern step by step. Baru belajar? Mula dengan asas
            dulu.
          </p>
        </div>
      </section>

      <div className="actions3">
        <a className="action a1" href="#jana">
          <Icon name="magic" size={32} />
          <b>Jana pattern dari gambar</b>
          <span>Upload gambar, pilih tetapan, AI tulis pattern dengan carta simbol.</span>
        </a>
        <a className="action a2" href="#koleksi">
          <Icon name="folder" size={32} />
          <b>Koleksi saya</b>
          <span>{Array.isArray(saved) ? `${saved.length} pattern disimpan` : "Sambung projek yang disimpan"}</span>
        </a>
        <a className="action a3" href="#belajar">
          <Icon name="book" size={32} />
          <b>Belajar asas</b>
          <span>Jenis jahitan, singkatan dan cara baca carta.</span>
        </a>
      </div>

      {recent.length > 0 && (
        <section>
          <h2>Sambung projek</h2>
          <div className="coll-grid">
            {recent.map((it) => (
              <a key={it.id} className="coll card" href={"#koleksi-" + it.id}>
                <div className="coll-top">
                  <b>{it.pattern.nama}</b>
                  <Swatches pattern={it.pattern} />
                </div>
                <span className="muted">{it.pattern.jenis}</span>
                <Progress value={countDone(it.done)} total={countSteps(it.pattern)} />
              </a>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2>Jahitan pertama untuk dipelajari</h2>
        <div className="tiles">
          {first.map((s) => (
            <a key={s.k} className="tile card" href={"#belajar-" + s.k}>
              <StitchIcon f={s.f} k={s.k} />
              <b>{s.nm}</b>
              <span className="muted">{s.codes[0]}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
