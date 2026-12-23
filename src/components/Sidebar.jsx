import { Icon } from "./ui.jsx";

const MENU = [
  { k: "utama", nm: "Utama", icon: "home" },
  { k: "jana", nm: "Jana pattern", icon: "magic" },
  { k: "koleksi", nm: "Koleksi", icon: "folder" },
  { k: "belajar", nm: "Belajar", icon: "book" },
];

export default function Sidebar({ page, savedCount }) {
  return (
    <nav className="side" aria-label="Menu utama">
      <a className="brand" href="#utama">
        <Icon name="yarn" size={30} />
        <span>
          Corak
          <br />
          Crochet
        </span>
      </a>
      <ul>
        {MENU.map((m) => (
          <li key={m.k}>
            <a href={"#" + m.k} aria-current={page === m.k ? "page" : undefined}>
              <Icon name={m.icon} />
              <span>{m.nm}</span>
              {m.k === "koleksi" && savedCount > 0 && <b className="count">{savedCount}</b>}
            </a>
          </li>
        ))}
      </ul>
      <p className="side-foot">Pattern dijana AI ialah anggaran. Semak sebelum mula.</p>
    </nav>
  );
}
