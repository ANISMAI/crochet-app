// Kandungan pusat "Belajar".
import { stitchSvg } from "../lib/chart.js";

// Ikon khas untuk topik yang bukan jahitan carta.
export const SPECIAL_ICONS = {
  slip: '<path d="M20 44c-8-4-8-16 2-18s14 10 6 16c-5 4-12 0-10-6 2-5 10-6 14-2M34 34l10-14M22 44l-6 8"/>',
  mr:
    '<circle cx="32" cy="32" r="12" stroke-dasharray="3 3"/>' +
    [0, 60, 120, 180, 240, 300]
      .map((a) => `<g transform="translate(32 32) rotate(${a}) translate(0 -13)">${stitchSvg("sc", 10, 12)}</g>`)
      .join(""),
  loop:
    '<path d="M12 36q20-16 40 0" stroke-width="3"/><path d="M12 40q20 12 40 0" stroke-width="3" stroke-dasharray="4 3"/>' +
    '<text x="32" y="22" text-anchor="middle" font-size="9" fill="currentColor" stroke="none">BLO</text>' +
    '<text x="32" y="58" text-anchor="middle" font-size="9" fill="currentColor" stroke="none">FLO</text>',
};

export const STITCHES = [
  {
    k: "slip",
    nm: "Slip knot (simpul awal)",
    codes: ["Tiada singkatan"],
    bila: "Simpulan pertama untuk letak benang atas hook. Hampir semua projek bermula di sini, kecuali yang guna magic ring.",
    langkah: [
      "Buat satu gelung dengan benang. Ekor benang di belakang.",
      "Tarik benang dari bahagian bola melalui gelung itu untuk buat gelung baru.",
      "Masukkan hook dalam gelung baru, tarik kedua-dua hujung benang untuk ketatkan. Jangan terlalu ketat: hook mesti boleh gelongsor.",
    ],
    tip: "Simpul ini tak dikira sebagai stitch.",
  },
  {
    k: "ch",
    f: { k: "one", b: "ch" },
    nm: "Chain (rantai)",
    codes: ["US: ch", "UK: ch"],
    bila: "Asas (foundation) untuk projek baris, turning chain di hujung baris, dan untuk buat ruang atau lubang.",
    langkah: [
      "Mula dengan slip knot atas hook.",
      "Yo: balut benang atas hook dari belakang ke depan.",
      "Tarik benang melalui loop atas hook. Itu 1 ch.",
      "Ulang langkah 2 dan 3 sampai cukup bilangan.",
    ],
    tip: "Loop yang ada atas hook tak dikira. Kira bentuk V di bahagian depan rantai.",
  },
  {
    k: "sl",
    f: { k: "one", b: "sl" },
    nm: "Slip stitch",
    codes: ["US: sl st", "UK: ss"],
    bila: "Sambung hujung pusingan ke awal, gerak ke tempat lain tanpa tambah tinggi, atau kemaskan tepi.",
    langkah: [
      "Masukkan hook ke stitch.",
      "Yo.",
      "Tarik benang melalui stitch DAN loop atas hook sekali gus.",
    ],
    tip: "Stitch paling rendah, hampir tak ada ketinggian.",
  },
  {
    k: "sc",
    f: { k: "one", b: "sc" },
    nm: "Single crochet",
    codes: ["US: sc", "UK: dc"],
    bila: "Jahitan paling asas dan paling banyak digunakan. Padat dan ketat, sesuai untuk amigurumi.",
    langkah: [
      "Masukkan hook ke stitch.",
      "Yo, tarik keluar. Sekarang ada 2 loop atas hook.",
      "Yo, tarik melalui kedua-dua loop. Siap 1 sc.",
    ],
    tip: "Turning chain untuk sc: ch 1 (tak dikira sebagai stitch).",
  },
  {
    k: "hdc",
    f: { k: "one", b: "hdc" },
    nm: "Half double crochet",
    codes: ["US: hdc", "UK: htr"],
    bila: "Tinggi sederhana. Lebih cepat dari sc tapi kain masih padat. Sesuai untuk topi dan selimut.",
    langkah: [
      "Yo dulu sebelum masukkan hook.",
      "Masukkan hook ke stitch, yo, tarik keluar. Ada 3 loop atas hook.",
      "Yo, tarik melalui ketiga-tiga loop sekali gus.",
    ],
    tip: "Turning chain untuk hdc: ch 2.",
  },
  {
    k: "dc",
    f: { k: "one", b: "dc" },
    nm: "Double crochet",
    codes: ["US: dc", "UK: tr"],
    bila: "Stitch tinggi. Kain lebih lembut dan cepat siap. Banyak digunakan dalam granny square dan corak shell.",
    langkah: [
      "Yo, masukkan hook ke stitch.",
      "Yo, tarik keluar. Ada 3 loop.",
      "Yo, tarik melalui 2 loop. Tinggal 2.",
      "Yo, tarik melalui 2 loop terakhir.",
    ],
    tip: "Turning chain untuk dc: ch 3, biasanya dikira sebagai 1 dc.",
  },
  {
    k: "tr",
    f: { k: "one", b: "tr" },
    nm: "Treble crochet",
    codes: ["US: tr", "UK: dtr"],
    bila: "Stitch sangat tinggi, untuk lace dan corak terbuka.",
    langkah: [
      "Yo 2 kali, masukkan hook ke stitch.",
      "Yo, tarik keluar. Ada 4 loop.",
      "Yo, tarik melalui 2. Tinggal 3.",
      "Yo, tarik melalui 2. Tinggal 2.",
      "Yo, tarik melalui 2 terakhir.",
    ],
    tip: "Turning chain untuk tr: ch 4.",
  },
  {
    k: "mr",
    nm: "Magic ring",
    codes: ["MR", "Magic circle"],
    bila: "Mula projek bulat tanpa lubang di tengah. Wajib untuk amigurumi.",
    langkah: [
      "Lilit benang jadi satu gelung, ekor benang di bawah.",
      "Masukkan hook dalam gelung, yo, tarik keluar.",
      "Ch 1 (tak dikira).",
      "Buat sc ke DALAM gelung, melitupi ekor benang, sebanyak yang pattern minta (contoh 6).",
      "Tarik ekor benang untuk rapatkan gelung. Sl st ke sc pertama kalau pattern suruh.",
    ],
    tip: "Cara alternatif yang lebih mudah: ch 2, kemudian buat semua sc dalam ch pertama.",
  },
  {
    k: "inc",
    f: { k: "fan", b: "sc", n: 2 },
    nm: "Increase (tambah stitch)",
    codes: ["US: inc", "UK: inc"],
    bila: "Tambah bilangan stitch supaya kerja jadi lebih besar, contohnya membesarkan bulatan.",
    langkah: [
      "Buat 1 sc dalam stitch.",
      "Buat 1 lagi sc dalam stitch YANG SAMA.",
      "Satu stitch sekarang jadi dua.",
    ],
    tip: "Dalam carta: bentuk V, dua simbol keluar dari satu titik bawah.",
  },
  {
    k: "dec",
    f: { k: "tog", b: "sc", n: 2 },
    nm: "Decrease (kurang stitch)",
    codes: ["US: dec / sc2tog", "UK: dc2tog"],
    bila: "Kurangkan bilangan stitch supaya kerja mengecil, contohnya menutup kepala amigurumi.",
    langkah: [
      "Masukkan hook ke stitch pertama, yo, tarik keluar. Ada 2 loop.",
      "Masukkan hook ke stitch kedua, yo, tarik keluar. Ada 3 loop.",
      "Yo, tarik melalui ketiga-tiga loop. Dua stitch jadi satu.",
    ],
    tip: "Invisible decrease untuk amigurumi: masukkan hook ke front loop stitch pertama, kemudian front loop stitch kedua, yo, tarik melalui 2 loop, yo, tarik melalui 2 loop terakhir. Hasilnya lebih kemas.",
  },
  {
    k: "shell",
    f: { k: "fan", b: "dc", n: 3 },
    nm: "Shell (kipas)",
    codes: ["US: 3dc / shell", "UK: 3tr"],
    bila: "Corak kipas untuk tepi (border), daun dan corak hiasan.",
    langkah: [
      "Buat 3 dc dalam stitch yang sama (atau ikut pattern, contohnya 5 dc).",
      "Selalunya diikuti dengan langkau (sk) beberapa stitch, kemudian sc atau sl st.",
    ],
    tip: "Dalam carta: semua simbol keluar dari satu titik bawah, macam kipas.",
  },
  {
    k: "dctog",
    f: { k: "tog", b: "dc", n: 2 },
    nm: "dc2tog (cluster)",
    codes: ["US: dc2tog", "UK: tr2tog"],
    bila: "Kurangkan stitch dalam kerja dc, atau buat corak cluster.",
    langkah: [
      "Yo, masukkan hook ke stitch pertama, yo, tarik keluar, yo, tarik melalui 2 loop. Tinggal 2.",
      "Yo, masukkan hook ke stitch kedua, yo, tarik keluar, yo, tarik melalui 2 loop. Tinggal 3.",
      "Yo, tarik melalui ketiga-tiga loop.",
    ],
    tip: "Dalam carta: dua simbol bercantum di bahagian atas.",
  },
  {
    k: "loop",
    nm: "Front loop dan back loop",
    codes: ["FLO", "BLO"],
    bila: "Setiap stitch ada 2 loop di atas. Masuk satu loop sahaja buat garisan bertekstur atau lipatan.",
    langkah: [
      "Tengok bahagian atas stitch: ada bentuk V terbaring.",
      "Loop yang dekat dengan kau ialah front loop (FLO). Yang jauh ialah back loop (BLO).",
      "Biasanya masuk kedua-dua loop, melainkan pattern sebut FLO atau BLO.",
    ],
    tip: "BLO selalu digunakan untuk buat dinding tegak, contohnya tepi bakul.",
  },
];

export const TOOLS = [
  ["Hook (jarum kait)", "Saiz dalam mm. Hook lebih besar, stitch lebih besar. Untuk mula, cuba 4 hingga 5 mm."],
  [
    "Benang",
    "Pemula: pilih benang tebal sederhana (DK atau worsted), warna cerah, tak berbulu supaya stitch nampak jelas. Label benang beritahu saiz hook yang sesuai.",
  ],
  ["Gunting dan jarum tapestry", "Jarum tapestry (jarum besar tumpul) untuk sembunyikan hujung benang dan jahit bahagian."],
  ["Penanda stitch", "Klip kecil untuk tanda stitch pertama setiap pusingan. Sangat penting untuk amigurumi."],
  ["Kapas isian", "Untuk amigurumi. Isi padat supaya bentuk cantik."],
];

export const ABBREVIATIONS = [
  ["yo", "yarn over", "Balut benang atas hook dari belakang ke depan"],
  ["st / sts", "stitch / stitches", "Jahitan"],
  ["sk", "skip", "Langkau stitch, jangan buat apa-apa padanya"],
  ["rep", "repeat", "Ulang"],
  ["sp / ch-sp", "space", "Ruang atau lubang yang dibuat oleh chain"],
  ["tog", "together", "Dicantum bersama"],
  ["turn", "turn", "Pusing kerja untuk mula baris baru"],
  ["FO", "fasten off", "Potong benang, tarik melalui loop terakhir untuk tamatkan"],
  ["RS / WS", "right side / wrong side", "Bahagian depan / belakang kerja"],
  ["around", "around", "Buat sepusingan penuh"],
  ["in same st", "in same stitch", "Dalam stitch yang sama"],
  ["join", "join", "Sambung ke stitch pertama, biasanya dengan sl st"],
  ["beg", "beginning", "Permulaan"],
  ["pm", "place marker", "Letak penanda stitch"],
  ["MR", "magic ring", "Gelung permulaan untuk kerja bulat"],
  ["inc", "increase", "2 stitch dalam satu stitch (tambah)"],
  ["dec", "decrease", "2 stitch dicantum jadi satu (kurang)"],
  ["FLO / BLO", "front / back loop only", "Masuk loop depan / belakang sahaja"],
];

export const READING = [
  ["R1, R2", "Round: pusingan ke-1, ke-2 (kerja bulat)"],
  ["B1 / Row 1", "Baris ke-1 (kerja ke depan-belakang)"],
  ["(12)", "Jumlah stitch di hujung pusingan itu. Kira untuk semak kau betul"],
  ["[sc, inc] x6", "Ulang apa yang dalam kurungan sebanyak 6 kali"],
  ["*sc, inc; rep from * around", "Ulang dari tanda * sampai habis pusingan"],
  ["2 sc in next st", "Buat 2 sc dalam stitch yang seterusnya"],
  ["sc in each st around", "Satu sc dalam setiap stitch, sepusingan penuh"],
  ["R7–R10", "Buat pusingan yang sama dari R7 sampai R10 (4 pusingan)"],
];

export const US_UK = [
  ["ch", "ch", "chain"],
  ["sl st", "ss", "slip stitch"],
  ["sc", "dc", "single crochet / double crochet"],
  ["hdc", "htr", "half double / half treble"],
  ["dc", "tr", "double / treble"],
  ["tr", "dtr", "treble / double treble"],
];

export const CHART_TIPS = [
  "Setiap simbol ialah satu stitch. Tengok petunjuk simbol untuk tahu jenisnya.",
  "Carta bulat: mula di tengah (magic ring). Setiap bulatan ialah satu pusingan. Baca lawan arah jam kalau kau guna tangan kanan.",
  "Carta baris: mula di bawah (foundation chain). Anak panah → ← tunjuk arah setiap baris. Pusing kerja di hujung setiap baris.",
  "Simbol bersambung di BAWAH (bentuk V) bermaksud semua dibuat dalam stitch yang sama: increase atau shell.",
  "Simbol bersambung di ATAS (V terbalik) bermaksud dicantum: decrease.",
  'Dalam mod "Langkah demi langkah", pusingan yang sedang dibuat menyala dalam carta.',
];

export const PROBLEMS = [
  [
    "Kerja makin lebar atau makin kecil sendiri",
    "Ada stitch terlebih atau terlepas. Kira stitch setiap pusingan dan banding dengan nombor dalam kurungan.",
  ],
  ["Tepi kerja senget", "Lupa turning chain, atau terlepas stitch terakhir di hujung baris."],
  ["Terlalu ketat, susah masuk hook", "Longgarkan pegangan benang, atau guna hook 0.5 mm lebih besar."],
  ["Ada lubang dalam amigurumi", "Guna hook lebih kecil dari cadangan label benang, dan guna invisible decrease."],
];

export const TOPICS = [
  { k: "mula", nm: "Mula di sini" },
  { k: "jahitan", nm: "Jenis jahitan" },
  { k: "baca", nm: "Cara baca pattern" },
  { k: "singkatan", nm: "Singkatan" },
  { k: "carta", nm: "Cara baca carta" },
  { k: "ukus", nm: "Terma US dan UK" },
  { k: "masalah", nm: "Masalah biasa" },
];
