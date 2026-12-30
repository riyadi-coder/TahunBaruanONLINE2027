/* Aturan fitur bersama satu ruang: lampion harapan dan meriam raksasa.
   Berkas ini dipakai dua kali: oleh server Cloudflare (src/worker.js) dan oleh mode lokal (net-local.js),
   jadi tidak boleh menyentuh DOM. Semua pesan pemain diperiksa di sini. */
(function () {
  const teks = (v, n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
  const HARI = 86400e3, MAKS_LAMPION = 40, DINGIN = 40000;
  /* bara: panasnya turun sendiri dengan tetapan waktu PADAM (ms) */
  const PADAM = 9000;
  /* Hujan Kado: 40 kado turun selama 42 detik, lalu 13 detik sisa untuk berebut. Isinya hanya bergantung pada nomor jam. */
  const LAMA_KADO = 55000, JATUH = 3.2, KADO = 40, MAKS_KADO = 8;
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function daftarKado(jam, lebar) { const r = rng(jam * 2654435761 | 0); return Array.from({ length: KADO }, (_, i) => { const t0 = 1 + i / KADO * 41 + r(), x = Math.round(24 + r() * (lebar - 48)), d = Math.round((0.1 + r() * 0.8) * 100) / 100, q = r(); return { t0, x, d, j: q < 0.08 ? 'naga' : q < 0.36 ? 'koin' : 'petasan' }; }); }
  class RuangFitur {
    /* siar(m): kirim ke semua pemain di ruang. simpan(lampion): dipanggil saat daftar lampion berubah. */
    constructor({ siar, simpan, lebar = 960 }) { this.lebar = lebar; this.bara = { h: 0, t: 0 }; this.baraNanti = null; this.K = { j: -1, D: null, ambil: new Set(), n: new Map() }; this.siar = siar; this.simpan = simpan || (() => {}); this.lampion = []; this.jeda = new Map(); this.meriam = { n: 0, maks: 0, istirahat: 0 }; this.kabarT = 0; this.kabarNanti = null; this.pulangT = new Map(); const M = globalThis.NTBMeja, kabar = m => this.siar(m); this.meja = { ular: new M.Meja('ular', kabar), karambol: new M.Meja('karambol', kabar) }; this.booth = new M.Photobox(kabar); this.C = { D: [null, null], p: globalThis.NTBCatur.baru(), lama: null, n: 0, st: 'tunggu', hs: null, t: 0, lagi: [], ulang: {} }; }
    muat(v) { if (Array.isArray(v)) this.lampion = v.concat(this.lampion); }
    /* batas laju per pemain dan jenis; true = terlalu cepat */
    cepat(uid, jenis, ms, t) { const k = jenis + uid; if (t - (this.jeda.get(k) ?? -1e15) < ms) return true; if (this.jeda.size > 2000) this.jeda.clear(); this.jeda.set(k, t); return false; }
    lihat(q, uid) { return { k: q.k, uid: q.uid, nama: q.nama, teks: q.teks, t: q.t, n: q.a.length, ...(uid && q.a.includes(uid) ? { s: 1 } : {}) }; }
    awal(uid, t) { this.lampion = this.lampion.filter(q => t - q.t < HARI); return { lampion: this.lampion.map(q => this.lihat(q, uid)), meriam: this.keadaanMeriam(), bara: this.bara, ...(this.K.j === Math.floor(t / 3600e3) && t % 3600e3 < LAMA_KADO ? { kado: { j: this.K.j, a: [...this.K.ambil] } } : {}), catur: (this.kembali(uid), this.lihatCatur()), booth: this.booth.daftar(), meja: { ular: this.meja.ular.salin(), karambol: this.meja.karambol.salin() } }; }
    keadaanMeriam() { return { n: this.meriam.n, maks: this.meriam.maks, istirahat: this.meriam.istirahat }; }

    /* x = letak terakhir pemain, untuk memeriksa pengambilan kado */
    terima(uid, nama, m, t, orang, x) {
      if (!m || typeof m !== 'object') return;
      if (m.f === 'lampion') {
        if (!teks(m.teks, 60) || this.cepat(uid, 'l', 15000, t)) return;
        const q = { k: t.toString(36) + uid.replace(/[^A-Za-z0-9]/g, '').slice(0, 6), uid, nama, teks: m.teks.trim(), t, a: [] };
        const lama = this.lampion.find(x => x.uid === uid); this.lampion = this.lampion.filter(x => x.uid !== uid).slice(-(MAKS_LAMPION - 1)); this.lampion.push(q);   // satu harapan per orang
        this.siar({ f: 'lampion', q: this.lihat(q), ...(lama ? { ganti: lama.k } : {}) }); this.simpan(this.lampion);
      } else if (m.f === 'aamiin') {
        const q = this.lampion.find(x => x.k === m.k); if (!q || q.uid === uid || q.a.includes(uid) || q.a.length >= 500) return;
        q.a.push(uid); this.siar({ f: 'aamiin', k: q.k, n: q.a.length, uid, nama }); this.simpan(this.lampion);
      } else if (m.f === 'percik') {
        const n = Math.floor(Number(m.n)); if (!(n > 0) || this.cepat(uid, 'p', 800, t)) return; this.isi(Math.min(5, n), t, orang);
      } else if (m.f === 'kipas') {
        const n = Math.floor(Number(m.n)); if (!(n > 0) || this.cepat(uid, 'b', 380, t)) return; const h = this.bara.h * Math.exp(-(t - this.bara.t) / PADAM); this.bara = { h: Math.min(100, h + 5 * Math.min(6, n)), t };
        if (!this.baraNanti) this.baraNanti = setTimeout(() => { this.baraNanti = null; this.siar({ f: 'bara', b: this.bara }); }, 250);
      } else if (m.f === 'kado') {
        const j = Math.floor(t / 3600e3), u = t - j * 3600e3, i = m.i; if (u > LAMA_KADO || !Number.isInteger(i) || i < 0 || i >= KADO) return; if (this.K.j !== j) this.K = { j, D: daftarKado(j, this.lebar), ambil: new Set(), n: new Map() };
        const K = this.K, q = K.D[i], n = K.n.get(uid) || 0; if (K.ambil.has(i) || n >= MAKS_KADO || u / 1000 < q.t0 + JATUH - 0.6 || !(Math.abs(x - q.x) < 230)) return; K.ambil.add(i); K.n.set(uid, n + 1); this.siar({ f: 'kado', j, i, uid });
      } else if (m.f === 'catur') this.catur(uid, nama, m, t);
      else if (m.f === 'meja') { const M = m.g === 'ular' || m.g === 'karambol' ? this.meja[m.g] : null; if (M && !this.cepat(uid, 'm', 120, t)) M.terima(uid, nama, m, t); }
      else if (m.f === 'booth') { if (!this.cepat(uid, 'f' + (m.a === 'pose' ? 'p' : m.a === 'atur' ? 'a' : ''), 30, t)) this.booth.terima(uid, nama, m, t); }
    }

    /* ---------- papan catur Pos Ronda ----------
       D: [Putih, Hitam]. st: 'tunggu', 'main', atau 'selesai'. Setiap langkah diperiksa dengan aturan catur yang sama seperti di layar pemain. */
    lihatCatur() { const { D, p, lama, n, st, hs, t, lagi } = this.C; return { D, p, lama, n, st, hs, t, lagi }; }
    kembali(uid) { clearTimeout(this.pulangT.get(uid)); this.pulangT.delete(uid); }
    kabarCatur() { this.siar({ f: 'catur', c: this.lihatCatur() }); }
    mulaiCatur(t) { Object.assign(this.C, { p: globalThis.NTBCatur.baru(), lama: null, n: 0, st: 'main', hs: null, t, lagi: [], ulang: {} }); }
    /* menang: 0 Putih, 1 Hitam, -1 seri */
    tamatCatur(menang, sebab) { this.C.st = 'selesai'; this.C.hs = { menang, sebab }; this.C.lagi = []; }
    bangkit(i, sebab) { const C = this.C; if (C.st === 'main') this.tamatCatur(1 - i, sebab); C.D[i] = null; C.lagi = []; }
    pergi(uid, segera) {   // keluar ruang: kursinya dijaga 45 detik kalau sambungannya hanya terputus
      this.booth.keluar(uid); const diCatur = this.C.st === 'main' && this.C.D.some(q => q && q.uid === uid), diMeja = Object.values(this.meja).some(M => M.s.st === 'main' && M.s.D.some(q => q.uid === uid && !q.out));
      if (segera || !(diCatur || diMeja)) { this.lepasKursi(uid); return; } this.kembali(uid); this.pulangT.set(uid, setTimeout(() => { this.pulangT.delete(uid); this.lepasKursi(uid); }, 45000));
    }
    lepasKursi(uid) { const k = this.C.D.findIndex(q => q && q.uid === uid); if (k >= 0) { this.bangkit(k, 'pergi'); this.kabarCatur(); } for (const M of Object.values(this.meja)) if (M.keluar(uid, Date.now())) M.kabar(); }
    catur(uid, nama, m, t) {
      const C = this.C, A = globalThis.NTBCatur, i = C.D.findIndex(q => q && q.uid === uid), giliran = C.p.g === 'w' ? 0 : 1;
      if (m.a === 'duduk') { const w = m.w === 1 ? 1 : 0; if (C.st === 'main' || C.D[w]) return; if (i >= 0) C.D[i] = null; C.D[w] = { uid, nama }; if (C.D[0] && C.D[1]) this.mulaiCatur(t); }
      else if (i < 0) return;
      else if (m.a === 'bangkit') this.bangkit(i, 'menyerah');
      else if (m.a === 'menyerah') { if (C.st !== 'main') return; this.tamatCatur(1 - i, 'menyerah'); }
      else if (m.a === 'klaim') { if (C.st !== 'main' || giliran === i || t - C.t < 120000) return; this.tamatCatur(i, 'waktu'); }
      else if (m.a === 'lagi') { if (C.st !== 'selesai' || !C.D[0] || !C.D[1]) return; if (!C.lagi.includes(uid)) C.lagi.push(uid); if (C.lagi.length > 1) { C.D.reverse(); this.mulaiCatur(t); } }
      else if (m.a === 'jalan') {
        if (C.st !== 'main' || giliran !== i || !Array.isArray(m.l)) return; const l = A.sah(C.p).find(q => q[0] === m.l[0] && q[1] === m.l[1] && (q[2] || null) === (m.l[2] || null)); if (!l) return;
        C.p = A.jalan(C.p, l); C.lama = [l[0], l[1]]; C.n++; C.t = t; const k = A.kunci(C.p); C.ulang[k] = (C.ulang[k] || 0) + 1; const h = A.hasil(C.p, C.ulang[k]); if (h) this.tamatCatur(h === 'mat' ? i : -1, h);
      } else return;
      this.kabarCatur();
    }
    petasan(biaya, t, orang) { this.isi(3 * biaya, t, orang); }
    /* makin ramai ruangnya, makin banyak percikan yang dibutuhkan */
    isi(n, t, orang) {
      const M = this.meriam; if (t < M.istirahat) return; if (!M.maks) M.maks = Math.max(60, Math.min(500, 45 + orang * 15)); M.n = Math.min(M.maks, M.n + n);
      if (M.n >= M.maks) { clearTimeout(this.kabarNanti); this.kabarNanti = null; Object.assign(M, { n: 0, maks: 0, istirahat: t + DINGIN }); this.siar({ f: 'ledak', seed: t % 4294967296, t, istirahat: M.istirahat }); return; }
      if (!this.kabarNanti) this.kabarNanti = setTimeout(() => { this.kabarNanti = null; this.siar({ f: 'meriam', m: this.keadaanMeriam() }); }, 350);   // paling banyak 3 kabar per detik
    }
  }
  globalThis.NTBAturan = { RuangFitur, daftarKado, PADAM, LAMA_KADO, JATUH, KADO, MAKS_KADO, MAKS_ROOM: 10 };
})();
