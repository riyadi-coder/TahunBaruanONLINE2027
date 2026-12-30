/* Daftar mini game. Untuk menambah yang baru: buat file seperti tangkap.js,
   panggil NTB.minigame.pasang({...}) dengan id yang sama seperti slot di bawah. */
(function () {
  const slot = [
    { id: 'tangkap', judul: 'Tangkap Petasan', ket: 'Tangkap petasan yang jatuh, hindari ember air.' },
    { id: 'terompet', judul: 'Tiup Terompet', ket: 'Tiup tepat saat not masuk lingkaran.' },
    { id: 'kejar', judul: 'Kejar Bintang', ket: 'Naik petasan raksasa, kumpulkan bintang, hindari awan petir.' }
    // Slot baru cukup ditambah di sini. Selama file game-nya belum ada, kartunya tampil "Segera hadir".
  ];
  /* Satu rumus untuk semua game: tiap `poin` angka = 1 petasan. Skor kecil tetap dapat 1, paling banyak 12 per ronde
     (batas 12 sama dengan aturan database). */
  const MAKS = 12, hadiah = (skor, poin) => skor > 0 ? Math.min(MAKS, Math.max(1, Math.floor(skor / poin))) : 0;
  NTB.minigame = { MAKS, hadiah, slot, pasang(def) { const s = slot.find(q => q.id === def.id); if (s) Object.assign(s, def, { siap: true }); else slot.push({ ...def, siap: true }); } };
})();
