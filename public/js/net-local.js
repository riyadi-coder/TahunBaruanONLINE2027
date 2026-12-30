/* Jaringan mode lokal: tanpa server. Data disimpan di browser,
   tab lain di browser yang sama ikut terlihat, dan bot meramaikan plaza. */
(function () {
  const U = NTB.util;
  /* Kontrak yang sama dipakai net-online.js:
     pulihkan() google() tamu() keluar() muatProfil() simpanProfil(p) ubahStok(n)
     gabung(keadaan, {pemain, hilang, kejadian, ruang}) kirimKeadaan(s) kirimKejadian(e) waktu() */
  class NetLokal {
    constructor() { this.jenis = 'lokal'; this.db = new NTB.DataLokal(); this.uid = this.pilihUid(); this.lihat = new Map(); this.timer = []; }
    /* Akun tamu tetap sama setelah browser ditutup, tetapi dua tab yang terbuka bersamaan jadi dua pemain. */
    pilihUid() {
      const baru = () => 'L' + Math.random().toString(36).slice(2, 10), S = U.store; let u = null; try { u = sessionStorage.getItem('ntb.uid'); } catch (e) { /* diblokir */ }
      if (!u) { u = S.get('uid', null); const o = u && this.db.ambil(this.db.pohon(), 'online/' + u); if (!u) S.set('uid', u = baru()); else if (o && Date.now() - o.t < 10000) u = baru(); } try { sessionStorage.setItem('ntb.uid', u); } catch (e) { /* diblokir */ } return u;
    }
    async pulihkan() { return null; }
    async google() { const e = new Error('belum-diatur'); e.code = 'belum-diatur'; throw e; }
    async tamu() { return { uid: this.uid, nama: 'Tamu' + Math.floor(U.rnd(100, 999)), tamu: true }; }
    async keluar() { this.berhenti(); this.db.tutup(); }
    waktu() { return Date.now(); }
    async muatProfil() { return { profil: U.store.get('profil', null), stok: Math.max(0, U.store.get('stok', 0) | 0), data: U.store.get('data', null) }; }
    async simpanData(d) { U.store.set('data', d); }
    async simpanProfil(p) { U.store.set('profil', p); }
    async catatSkor(n) { const q = U.store.get('skor', {}); q.game = (q.game || 0) + n; U.store.set('skor', q); }
    /* mode lokal: skor sendiri ditemani angka contoh untuk bot */
    async papanSkor() { const q = U.store.get('skor', {}), nama = this.s ? this.s.nama : 'Kamu', D = (k, B) => [...B.map(([n, v], i) => ({ id: 'contoh' + i, nama: n, bot: true, n: v })), ...(q[k] ? [{ id: this.uid, nama, n: q[k] }] : [])].sort((a, b) => b.n - a.n), P = D('nyala', [['Joko', 48], ['Mbak Tuti', 31], ['Dodi', 17], ['Sari', 9]]), G = D('game', [['Neng Rini', 62], ['Bang Jago', 40], ['Kang Asep', 22], ['Ucup', 8]]), s = (L, k) => ({ n: q[k] || 0, r: L.findIndex(x => x.id === this.uid) + 1 }); return { petasan: P, game: G, saya: { petasan: s(P, 'nyala'), game: s(G, 'game') } }; }
    async ubahStok(n) { if (n < 0) { const q = U.store.get('skor', {}); q.nyala = (q.nyala || 0) - n; U.store.set('skor', q); } const s = Math.max(0, (U.store.get('stok', 0) | 0) + n); U.store.set('stok', s); return s; }
    async gabung(s, h) {
      this.h = h; this.s = s; this.r = this.r || ((new URLSearchParams(location.search).get('ruang') || '').match(/^ronda-[a-z0-9]{4}$/) || ['lokal'])[0]; h.ruang(this.r); const orang = () => 1 + this.lihat.size;
      this.fitur = new NTBAturan.RuangFitur({ lebar: this.r === 'lokal' ? 960 : 560, siar: m => h.fitur(m), simpan: v => { if (this.r === 'lokal') U.store.set('lampion', v); } }); const lama = this.r === 'lokal' ? U.store.get('lampion', null) : [], T = Date.now();
      this.fitur.muat(lama || [['bot3', 'Neng Rini', 'Lulus kuliah tahun ini', 5], ['bot4', 'Kang Asep', 'Warung makin laris', 9], ['bot1', 'Sari', 'Bisa liburan bareng ibu', 2]].map(([uid, nama, teks, n], i) => ({ k: 'contoh' + i, uid, nama, teks, t: T - 60000 * (i + 1), a: Array.from({ length: n }, (_, j) => 'x' + j) })));
      this.oleh = (uid, nama, m, t, x) => this.fitur.terima(uid, nama, m, t, orang(), x); this.nyala = e => { if (e.jenis === 'petasan') this.fitur.petasan(e.jp === 5 ? 2 : 1, Date.now(), orang()); };
      h.fitur({ f: 'awal', ...this.fitur.awal(this.uid, T) });
      if ('BroadcastChannel' in window) {
        const ch = new BroadcastChannel('ntb-plaza'); this.ch = { postMessage: m => ch.postMessage({ ...m, r: this.r }), close: () => ch.close(), set onmessage(f) { ch.onmessage = f; } };
        this.ch.onmessage = ({ data: m }) => {
          if (!m || m.id === this.uid || m.r !== this.r) return;
          if (m.k === 'turun') { if (m.ke === this.uid) h.turun(); return; }
          if (m.k === 'pamit') { this.fitur.pergi(m.id, true); this.lihat.delete(m.id); h.hilang(m.id); return; }
          if (m.k === 'halo') this.siar();
          if (m.k === 'keadaan') { this.lihat.set(m.id, Date.now()); h.pemain(m.id, m.s); }
          if (m.k === 'kejadian') { h.kejadian(m.id, m.e); this.nyala(m.e); }
          if (m.k === 'fitur') this.oleh(m.id, m.nama, m.m, m.t, m.x);
        };
        this.ch.postMessage({ k: 'halo', id: this.uid }); this.siar();
        this.timer.push(setInterval(() => { if (!this.s.v && !this.s.w) this.siar(); for (const [id, t] of this.lihat) if (Date.now() - t > 90000) { this.lihat.delete(id); h.hilang(id); } }, 2000));
        this.pamit = () => this.ch && this.ch.postMessage({ k: 'pamit', id: this.uid }); addEventListener('pagehide', this.pamit);
      }
      this.mulaiBot(h);
    }
    siar() { if (this.ch) this.ch.postMessage({ k: 'keadaan', id: this.uid, s: this.s }); }
    kirimKeadaan(s) { this.s = s; this.siar(); }
    async cekRuang() { return null; }   // mode lokal tidak tahu ruang lain
    async pindah(r, s) { const h = this.h; for (const id of [...this.lihat.keys(), ...this.bot.map(b => b.id)]) h.hilang(id); this.berhenti(); this.r = r || 'lokal'; await this.gabung(s, h); }
    kirimFitur(m) {
      const t = Date.now(); const x = NTB.fitur.ctx.aku.x; this.oleh(this.uid, this.s.nama, m, t, x); if (this.ch) this.ch.postMessage({ k: 'fitur', id: this.uid, nama: this.s.nama, m, t, x }); if (m.f === 'booth' && m.a === 'baru') this.botFoto();
      if (m.f === 'lampion') { const k = (this.fitur.lampion.find(q => q.uid === this.uid) || {}).k; this.bot.slice(0, 3).forEach((b, i) => this.timer.push(setTimeout(() => this.oleh(b.id, b.s.nama, { f: 'aamiin', k }, Date.now()), 5000 + i * 3500 + Math.random() * 2000))); }
    }
    /* dua bot ikut masuk bilik yang baru dibuat, lalu berganti-ganti gaya */
    botFoto() {
      const B = () => this.fitur.booth.punya(this.uid), T = f => Date.now(); this.bot.filter(b => !b.s.kend && !b.s.ikut).slice(0, 2).forEach((b, i) => this.timer.push(setTimeout(() => { const q = B(); if (!q) return; this.oleh(b.id, b.s.nama, { f: 'booth', a: 'masuk', id: q.id }, T()); const j = setInterval(() => { if (!B()) { this.fitur.booth.keluar(b.id); clearInterval(j); return; } this.oleh(b.id, b.s.nama, { f: 'booth', a: 'pose', p: Math.floor(Math.random() * 8) }, T()); }, 1500 + i * 400); this.timer.push(j); }, 1500 + i * 1300)));
    }
    kirimKejadian(e) { this.nyala(e); if (e.tl) for (const b of this.bot) if (b.s.kend && Math.abs(b.s.x - this.s.x) < 260) setTimeout(() => { if (this.bot.includes(b)) this.h.kejadian(b.id, { jenis: 'klakson', tl: 1 + Math.floor(Math.random() * 3) }); }, 900 + Math.random() * 1600); if (this.ch) this.ch.postMessage({ k: 'kejadian', id: this.uid, e }); }
    turunkan(id) { const b = (this.bot || []).find(q => q.id === id); if (b) this.botTurun(b); else if (this.ch) this.ch.postMessage({ k: 'turun', id: this.uid, ke: id }); }
    /* bot ikut naik motor roda tiga yang ada di dekatnya, lalu turun setelah beberapa saat */
    botIkut(b) {
      const S = [[this.uid, this.s], ...this.bot.filter(q => q !== b).map(q => [q.id, q.s])], v = b.s.ikut && S.find(([id]) => id === b.s.ikut.slice(2));
      if (b.s.ikut) { if (!v || v[1].kend !== 5 || Date.now() > b.turunT) this.botTurun(b, v && v[1].x); return true; }
      if (b.s.kend) return false; const isi = [this.s, ...this.bot.map(q => q.s)].map(s => s.ikut);
      for (const [id, s] of S) if (s.kend === 5 && Math.abs(s.x - b.s.x) < 130) { const k = [1, 2].find(n => !isi.includes(n + ':' + id)); if (k) { b.turunT = Date.now() + U.rnd(20000, 40000); b.s = { ...b.s, ikut: k + ':' + id }; this.h.pemain(b.id, b.s); return true; } }
      return false;
    }
    botTurun(b, x) { const s = { ...b.s }; delete s.ikut; const q = x ?? (this.bot.find(o => o.s.kend === 5) || { s: this.s }).s.x; s.x = U.clamp((b.s.ikut || '').slice(2) === this.uid ? this.s.x - 40 : q - 40, 20, NTB.DUNIA - 20); b.s = s; this.h.pemain(b.id, s); }
    mulaiBot(h) {
      const nama = ['Ucup', 'Sari', 'Bang Jago', 'Neng Rini', 'Kang Asep', 'Mbak Tuti', 'Dodi', 'Lala', 'Pak RT'];
      const obrol = ['Bentar lagi 2027!', 'Jagung bakarnya enak', 'Ada yang punya petasan?', 'Siap-siap ya', 'Rame banget!', 'Resolusi: rajin olahraga', 'Ngantuk tapi seru', 'Wih keren', 'Kopi mana kopi'];
      const ronda = this.r !== 'lokal'; this.bot = (ronda ? ['Pak RT', 'Ucup'] : nama.slice(0, NTB.config.bot)).map((n, i) => ({ id: 'bot' + i, s: { nama: n, look: NTB.sprites.acak(), kend: ronda ? 0 : i === 2 ? 5 : Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 4) : 0, x: U.rnd(60, NTB.DUNIA - 60), d: Math.random(), arah: 1, pegang: Math.random() < 0.5, bot: true, ...(ronda ? {} : i === 0 ? { pp: 'Info bakar-bakar' } : i === 5 ? { pp: 'Jomblo 2027' } : {}) } }));
      this.bot.forEach(b => {
        h.pemain(b.id, b.s);
        const lagi = () => {
          const ikut = this.botIkut(b), q = ikut ? U.rnd(0.45, 0.84) : Math.random();
          if (q < 0.55 && !ikut) { const x = U.clamp(b.s.x + U.rnd(-140, 140), 20, NTB.DUNIA - 20); b.s = { ...b.s, arah: x > b.s.x ? 1 : -1, x, d: U.clamp(b.s.d + U.rnd(-0.4, 0.4), 0, 1), jalan: true }; h.pemain(b.id, b.s); }
          else if (q < 0.7) h.kejadian(b.id, { jenis: 'chat', teks: U.pick(obrol) });
          else if (q < 0.84) h.kejadian(b.id, { jenis: 'emote', nama: U.pick(NTB.sprites.emote) });
          else if (q < 0.92) h.kejadian(b.id, { jenis: 'lompat' });
          else if (b.s.pegang) { const e = { jenis: 'petasan', x: b.s.x, seed: Math.floor(Math.random() * 1e9), jp: Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 5) }; h.kejadian(b.id, e); this.nyala(e); }
          b.t = setTimeout(lagi, U.rnd(2500, 8000));
        };
        b.t = setTimeout(lagi, U.rnd(500, 6000));
      });
    }
    berhenti() {
      this.timer.forEach(clearInterval); this.timer = []; (this.bot || []).forEach(b => clearTimeout(b.t)); this.bot = [];
      if (this.pamit) { this.pamit(); removeEventListener('pagehide', this.pamit); this.pamit = null; }
      if (this.ch) { this.ch.close(); this.ch = null; } this.lihat.clear();
    }
  }
  NTB.NetLokal = NetLokal;
})();
