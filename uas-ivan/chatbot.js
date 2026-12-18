// Sapa • Ivan Hilmi Hersony • 251011701273 • 03SIFE001 • Universitas Pamulang
// Bagian 1. Mengirim pesan ke server (api/chat.js) yang memanggil model AI lewat OpenRouter.
// API key tidak ada di sini; browser hanya berbicara dengan /api/chat.

let riwayat = [];       // { role: "user" | "assistant", content: "..." }
let permintaan = null;  // AbortController untuk permintaan yang sedang berjalan

async function tanyaAI(pesan) {
  riwayat.push({ role: "user", content: pesan });
  permintaan = new AbortController();
  const batas = setTimeout(() => permintaan.abort(), 30000);
  try {
    const respons = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: riwayat }),
      signal: permintaan.signal
    });
    const data = await respons.json().catch(() => ({}));
    if (!respons.ok || !data.reply) throw new Error(data.error || "Server tidak memberi jawaban.");
    riwayat.push({ role: "assistant", content: data.reply });
    return data.reply;
  } catch (err) {
    riwayat.pop(); // pesan yang gagal tidak ikut riwayat, supaya bisa dikirim ulang
    if (err.name === "AbortError") return "Waktu tunggu habis. Coba kirim ulang pesanmu.";
    return "Maaf, aku belum bisa menjawab. " + err.message;
  } finally {
    clearTimeout(batas);
  }
}

// Bagian 2. Menampilkan pesan dan menerima masukan dari pengguna.
const cari = selector => document.querySelector(selector);
const input = cari("#message");
const log = cari("#log");
const area = cari("#scroll");
const kirim = cari("#send");
const awal = cari("#welcome");
const dialog = cari("dialog");
const emoji = cari("#emoji");
const pilihan = cari("#picker");
let sibuk = false;
let sesi = 0; // naik setiap chat baru, agar jawaban lama tidak masuk ke chat baru

function tambahPesan(pengirim, teks) {
  const baris = document.createElement("div");
  baris.className = "row";
  if (pengirim === "Kamu") {
    baris.classList.add("me");
  } else {
    const gambar = document.createElement("img");
    gambar.src = "aset/logo.svg";
    gambar.alt = "";
    baris.append(gambar);
  }
  const isi = document.createElement("div");
  const paragraf = document.createElement("p");
  isi.append(paragraf);
  if (teks) {
    paragraf.textContent = teks;
    const info = document.createElement("small");
    const waktu = new Date().toLocaleTimeString("id-ID", {hour: "2-digit", minute: "2-digit"});
    info.textContent = pengirim + " • " + waktu;
    isi.append(info);
  } else {
    baris.classList.add("wait");
    paragraf.setAttribute("aria-label", "Sapa sedang mengetik");
    for (let i = 0; i < 3; i++) paragraf.append(document.createElement("b"));
  }
  baris.append(isi);
  log.append(baris);
  area.scrollTop = area.scrollHeight;
  return baris;
}

function perbaruiInput() {
  input.style.height = "auto";
  input.style.height = input.scrollHeight + "px";
  kirim.disabled = !input.value.trim() || sibuk;
}

async function mulaiKirim(pesan) {
  if (!pesan || sibuk) return;
  awal.hidden = true;
  log.hidden = false;
  input.value = "";
  tampilEmoji(false);
  tambahPesan("Kamu", pesan);
  const indikator = tambahPesan("Sapa");
  sibuk = true;
  perbaruiInput();
  if (matchMedia("(pointer: fine)").matches) input.focus();
  const sesiIni = sesi;
  const balasan = await tanyaAI(pesan);
  if (sesiIni !== sesi) return; // pengguna sudah memulai chat baru
  indikator.remove();
  tambahPesan("Sapa", balasan);
  sibuk = false;
  perbaruiInput();
}

cari("#composer").addEventListener("submit", event => {
  event.preventDefault();
  mulaiKirim(input.value.trim());
});
input.addEventListener("input", perbaruiInput);
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    mulaiKirim(input.value.trim());
  }
});
document.querySelectorAll("[data-ask]").forEach(tombol => {
  tombol.onclick = () => mulaiKirim(tombol.dataset.ask);
});

// Bagian 3. Chat baru, mode gelap, dan pilihan emoji.
cari("#reset").onclick = () => {
  if (!log.childElementCount && !input.value) return input.focus();
  dialog.returnValue = "";
  dialog.showModal();
};
dialog.onclose = () => {
  if (dialog.returnValue !== "new") return;
  sesi++;
  if (permintaan) permintaan.abort();
  sibuk = false;
  riwayat = [];
  log.replaceChildren();
  log.hidden = true;
  awal.hidden = false;
  input.value = "";
  perbaruiInput();
  area.scrollTop = 0;
  input.focus();
};

const tema = cari("#theme");
tema.onclick = () => {
  const gelap = document.documentElement.classList.toggle("dark");
  tema.title = gelap ? "Aktifkan mode terang" : "Aktifkan mode gelap";
  tema.setAttribute("aria-label", tema.title);
};

function tampilEmoji(buka) {
  pilihan.hidden = !buka;
  emoji.setAttribute("aria-expanded", String(buka));
}
for (const ikon of ["😊","😂","👋","❤️","👍","😢","🤔","🙏","🤩","🔥","✨","🎉"]) {
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.textContent = ikon;
  tombol.onclick = () => {
    if (input.value.length - (input.selectionEnd - input.selectionStart) + ikon.length <= input.maxLength)
      input.setRangeText(ikon, input.selectionStart, input.selectionEnd, "end");
    tampilEmoji(false);
    perbaruiInput();
    input.focus();
  };
  pilihan.append(tombol);
}
emoji.onclick = () => tampilEmoji(pilihan.hidden);
document.addEventListener("click", event => {
  if (!emoji.contains(event.target) && !pilihan.contains(event.target)) tampilEmoji(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !pilihan.hidden) {
    tampilEmoji(false);
    emoji.focus();
  }
});
