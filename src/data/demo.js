// Contoh pattern untuk butang "Tengok contoh dulu" dan halaman "Cara baca carta".
export const DEMO_PATTERN = {
  nama: "Strawberi amigurumi kecil",
  jenis: "Amigurumi",
  tahap: "Mudah",
  keyakinan: "tinggi",
  saiz_siap: "Lebih kurang 6 cm tinggi",
  ringkasan:
    "Badan strawberi dikait dalam pusingan berterusan dari hujung bawah ke atas, diisi kapas, kemudian dipasang daun dan biji disulam dengan benang kuning.",
  bahan: [
    { item: "Benang", butiran: "Cotton milk 4-ply: merah (±15 g), hijau (±3 g), sedikit kuning" },
    { item: "Hook", butiran: "2.5 mm" },
    { item: "Lain-lain", butiran: "Kapas isian, jarum tapestry, penanda stitch" },
  ],
  singkatan: [
    { kod: "MR", maksud: "magic ring" },
    { kod: "sc", maksud: "single crochet" },
    { kod: "inc", maksud: "2 sc dalam stitch sama" },
    { kod: "dec", maksud: "2 sc dicantum (invisible decrease)" },
    { kod: "dc", maksud: "double crochet" },
    { kod: "sl st", maksud: "slip stitch" },
  ],
  bahagian: [
    {
      nama: "Badan",
      warna: "Merah",
      warna_hex: "#d8344f",
      carta_jenis: "bulat",
      langkah: [
        { label: "R1", arahan: "6 sc dalam MR", jumlah: "6", carta: "sc*6" },
        { label: "R2", arahan: "[sc, inc] x3", jumlah: "9", carta: "(sc inc)*3" },
        { label: "R3", arahan: "[2 sc, inc] x3", jumlah: "12", carta: "(sc*2 inc)*3" },
        { label: "R4", arahan: "[sc, inc] x6", jumlah: "18", carta: "(sc inc)*6" },
        { label: "R5", arahan: "[2 sc, inc] x6", jumlah: "24", carta: "(sc*2 inc)*6" },
        { label: "R6", arahan: "[3 sc, inc] x6", jumlah: "30", carta: "(sc*3 inc)*6" },
        { label: "R7–R10", arahan: "sc sekeliling (4 pusingan)", jumlah: "30", carta: "sc*30", ulang: 4 },
        { label: "R11", arahan: "[3 sc, dec] x6", jumlah: "24", carta: "(sc*3 dec)*6" },
        { label: "R12", arahan: "[2 sc, dec] x6. Mula isi kapas", jumlah: "18", carta: "(sc*2 dec)*6" },
        { label: "R13", arahan: "[sc, dec] x6. Tambah kapas sampai padat", jumlah: "12", carta: "(sc dec)*6" },
        { label: "R14", arahan: "dec x6. Potong benang, tutup lubang", jumlah: "6", carta: "dec*6" },
      ],
      nota: "Carta pusingan untuk bentuk 3D: pusingan dec (R11 ke atas) sebenarnya mengecil ke dalam, bukan melebar.",
    },
    {
      nama: "Daun",
      warna: "Hijau",
      warna_hex: "#3f8f4a",
      carta_jenis: "bulat",
      langkah: [
        { label: "R1", arahan: "10 sc dalam MR", jumlah: "10", carta: "sc*10" },
        {
          label: "R2",
          arahan: "[3 dc dalam stitch sama, sl st di stitch seterusnya] x5",
          jumlah: "5 daun",
          carta: "(3dc sl)*5",
        },
        { label: "Tangkai", arahan: "Dari tengah: ch 4, sl st balik sepanjang 3 ch", jumlah: "1" },
      ],
      nota: "Tinggalkan ekor benang panjang untuk jahit ke atas badan.",
    },
  ],
  pemasangan: [
    "Jahit daun di bahagian atas badan, tutup lubang R14.",
    "Sulam biji dengan benang kuning guna jahitan pendek (backstitch), berselang-seli antara pusingan.",
  ],
  tips: [
    "Kait agak ketat supaya kapas tak nampak.",
    "Kalau bentuk terlalu bulat, tambah satu lagi pusingan sc di R7–R10.",
  ],
  andaian: ["Saiz dianggar daripada ketebalan jahitan dalam gambar."],
};
