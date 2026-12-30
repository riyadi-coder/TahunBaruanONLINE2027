/* =====================================================================
   PENGATURAN GAME
   ===================================================================== */
window.NTB = window.NTB || {};

NTB.config = {
  // Alamat dan kunci Supabase TIDAK diisi di sini, tetapi di wrangler.jsonc. Lihat PANDUAN-ONLINE.md.
  // Kalau dibuka langsung dari file, game otomatis memakai mode lokal (tamu + bot).

  // Obrolan suara berdasarkan jarak. Jarak dalam piksel dunia (lebar plaza 960).
  suara: {
    aktif: true,
    jarakPenuh: 70,       // sampai sejauh ini suara terdengar penuh
    jarakHabis: 280,      // lebih jauh dari ini tidak terdengar
    maksTersambung: 8,    // paling banyak tersambung ke sekian pemain terdekat
    // STUN membantu pemain saling menemukan. Sebagian jaringan (sering di data seluler) juga butuh TURN, contoh:
    // { urls: 'turn:ALAMAT:3478', username: 'NAMA', credential: 'SANDI' }
    ice: [{ urls: 'stun:stun.l.google.com:19302' }],
    hanyaRelay: false     // true = semua suara lewat TURN, alamat IP pemain tidak saling terlihat (wajib ada TURN)
  },

  // Semua pemain merayakan di detik yang sama. +07:00 = WIB.
  target: '2027-01-01T00:00:00+07:00',
  labelZona: 'WIB',

  bot: 7,               // teman bot, hanya muncul di mode lokal
  // Tombol tes hanya muncul kalau game dibuka langsung dari file. Di alamat online otomatis tersembunyi.
  tombolSimulasi: location.protocol === 'file:',
  tombolWaktu: location.protocol === 'file:',   // tes waktu, cuaca, dan kado
  detikSimulasi: 10
};
