/* Aturan ular tangga dan karambol, plus meja giliran yang dipakai keduanya. Murni hitungan, tanpa DOM: dipakai browser dan server.
   Fisika karambol hanya memakai + - * / dan akar, jadi hasilnya sama persis di server dan di semua layar. */
(function () {
  /* ---------- ular tangga ---------- */
  const TANGGA = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 }, ULAR = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 }, LEWAT = { ...TANGGA, ...ULAR };
  const Ular = {
    TANGGA, ULAR, maks: 10, batas: 15000, minimal: 8,
    baru: n => ({ pos: Array(n).fill(0), enam: 0 }),
    aksi(x, i, m, rnd) {
      const d = 1 + Math.floor(rnd() * 6), dari = x.pos[i]; let ke = dari + d; if (ke > 100) ke = 200 - ke; const akhir = LEWAT[ke] || ke, pos = [...x.pos]; pos[i] = akhir; const lagi = d === 6 && x.enam < 2 && akhir !== 100;
      return { x: { pos, enam: lagi ? x.enam + 1 : 0 }, akhir: { d, dari, ke, akhir }, lagi, habis: akhir === 100 ? [i] : null, ms: 1050 + d * 160 + (akhir !== ke ? 800 : 0) };
    },
    bot: () => ({}), otomatis: () => ({})   // yang kelamaan diam dikocokkan otomatis
  };

  /* ---------- karambol ----------
     Papan 200x200, sisi pemain sendiri di bawah. P = letak 19 buah (null = sudah masuk): 0 merah, 1-9 putih, 10-18 hitam. */
  const L = 200, RB = 5.2, RS = 7, RK = 10, GARIS = 166, KIRI = 42, KANAN = 158, LUBANG = [[9, 9], [191, 9], [9, 191], [191, 191]], MAKS_V = 430, DT = 1 / 120, GESEK = 95;
  const poin = i => i === 0 ? 5 : i < 10 ? 2 : 1;
  const T = 0.8660254037844386, S1 = 10.8, S2 = 21.6, HEKS = [[1, 0], [0.5, T], [-0.5, T], [-1, 0], [-0.5, -T], [0.5, -T]];
  const LUAR = HEKS.flatMap((a, k) => { const b = HEKS[(k + 1) % 6]; return [[a[0] * S2, a[1] * S2], [(a[0] + b[0]) * S1, (a[1] + b[1]) * S1]]; });
  const AWAL = (() => { const P = Array(19).fill(null); P[0] = [100, 100]; let w = 1, h = 10; HEKS.forEach(([a, b], k) => { P[k % 2 ? h++ : w++] = [100 + a * S1, 100 + b * S1]; }); LUAR.forEach(([a, b], k) => { P[k % 2 ? h++ : w++] = [100 + a, 100 + b]; }); return P; })();
  /* sisi: 0 bawah, 1 atas, 2 kiri, 3 kanan. putar = dari sudut pandang pemain ke papan */
  const putar = (k, x, y) => k === 1 ? [L - x, L - y] : k === 2 ? [L - y, x] : k === 3 ? [y, L - x] : [x, y], putarV = (k, x, y) => k === 1 ? [-x, -y] : k === 2 ? [-y, x] : k === 3 ? [y, -x] : [x, y], balik = k => k === 2 ? 3 : k === 3 ? 2 : k;
  const sisi = (i, n) => n < 3 ? i : [0, 2, 1, 3][i];
  const bulat = v => Math.round(v * 100) / 100;
  class Sim {
    constructor(P, s, v) { this.B = [...P.map((p, i) => p && { i, x: p[0], y: p[1], vx: 0, vy: 0, r: RB, m: 1 }).filter(Boolean), { i: -1, x: s[0], y: s[1], vx: v[0], vy: v[1], r: RS, m: 1.7 }]; this.masuk = []; this.bentur = 0; this.n = 0; }
    langkah() {
      const B = this.B; let gerak = false; this.n++; this.bentur = 0;
      for (const b of B) { const v2 = b.vx * b.vx + b.vy * b.vy; if (!v2) continue; const v = Math.sqrt(v2), k = Math.max(0, v - GESEK * DT) / v; b.vx *= k; b.vy *= k; b.x += b.vx * DT; b.y += b.vy * DT; if (k) gerak = true; }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= R * R || d2 === 0) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, M = a.m + b.m, t = R - d; a.x -= nx * t * b.m / M; a.y -= ny * t * b.m / M; b.x += nx * t * a.m / M; b.y += ny * t * a.m / M;
        const u = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (u > 0) { const p = 1.92 * u / M; a.vx -= p * b.m * nx; a.vy -= p * b.m * ny; b.vx += p * a.m * nx; b.vy += p * a.m * ny; if (u > this.bentur) this.bentur = u; gerak = true; }
      }
      for (let i = B.length - 1; i >= 0; i--) {
        const b = B[i]; let jatuh = false; for (const [x, y] of LUBANG) if ((b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) < RK * RK) jatuh = true; if (jatuh) { this.masuk.push(b.i); B.splice(i, 1); continue; }
        if (b.x < b.r) { b.x = b.r; if (b.vx < 0) b.vx *= -0.78; } else if (b.x > L - b.r) { b.x = L - b.r; if (b.vx > 0) b.vx *= -0.78; } if (b.y < b.r) { b.y = b.r; if (b.vy < 0) b.vy *= -0.78; } else if (b.y > L - b.r) { b.y = L - b.r; if (b.vy > 0) b.vy *= -0.78; }
      }
      return gerak && this.n < 1400;
    }
  }
  const tembakan = (k, m) => [putar(k, m.p, GARIS), putarV(k, m.vx, m.vy)];
  const kosong = (P, x, y, r) => P.every(q => !q || (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y) >= (r + RB) * (r + RB));
  const angka = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
  const Karambol = {
    L, RB, RS, RK, GARIS, KIRI, KANAN, LUBANG, MAKS_V, Sim, putar, putarV, balik, sisi, tembakan, poin, maks: 4, batas: 45000, minimal: 6, MAKS_TEMBAK: 60,
    boleh: (P, k, p) => { const [x, y] = putar(k, p, GARIS); return kosong(P, x, y, RS); },
    baru: n => ({ P: AWAL.map(p => p.map(bulat)), skor: Array(n).fill(0), nt: 0 }),
    aksi(x, i, m) {
      const n = x.skor.length, k = sisi(i, n); if (!m || !angka(m.p, KIRI, KANAN) || !angka(m.vx, -MAKS_V, MAKS_V) || !angka(m.vy, -MAKS_V, MAKS_V)) return null; const v2 = m.vx * m.vx + m.vy * m.vy; if (v2 < 600 || v2 > (MAKS_V + 1) * (MAKS_V + 1) || !Karambol.boleh(x.P, k, m.p)) return null;
      const s = new Sim(x.P, ...tembakan(k, m)); while (s.langkah()); const P = Array(19).fill(null); for (const b of s.B) if (b.i >= 0) P[b.i] = [bulat(b.x), bulat(b.y)];
      const skor = [...x.skor], buah = s.masuk.filter(q => q >= 0), salah = s.masuk.includes(-1); let dapat = 0;
      if (salah) { skor[i] = Math.max(0, skor[i] - 1); for (const b of buah) P[b] = Karambol.taruh(P); } else { dapat = buah.reduce((a, q) => a + poin(q), 0); skor[i] += dapat; }   // gacuk masuk: buahnya kembali ke tengah
      const nt = x.nt + 1, tamat = P.every(q => !q) || nt >= Karambol.MAKS_TEMBAK, top = Math.max(...skor);
      return { x: { P, skor, nt }, akhir: { p: m.p, vx: m.vx, vy: m.vy, dapat, salah, buah }, lagi: dapat > 0, habis: tamat ? skor.map((v, q) => v === top ? q : -1).filter(q => q >= 0) : null, ms: 700 + s.n * DT * 1000 };
    },
    taruh(P) { for (let r = 0; r < 9; r++) for (const [a, b] of r ? [...HEKS] : [[0, 0]]) { const x = bulat(100 + a * r * 11), y = bulat(100 + b * r * 11); if (kosong(P, x, y, RB)) return [x, y]; } return [100, 60]; },
    /* bot membidik buah acak ke lubang, mencoba beberapa kali di kepalanya, lalu memilih yang terbaik */
    bot(x, i, rnd, coba = 4) {
      const k = sisi(i, x.skor.length), P = x.P.map(q => q && putar(balik(k), q[0], q[1])), ada = P.map((q, j) => q ? j : -1).filter(j => j >= 0); let best = null, nilai = -99;
      for (let c = 0; c < coba * 5 && coba > 0; c++) {
        const q = P[ada[Math.floor(rnd() * ada.length)]], h = LUBANG[Math.floor(rnd() * 4)], p = bulat(KIRI + rnd() * (KANAN - KIRI)); let dx = h[0] - q[0], dy = h[1] - q[1], d = Math.sqrt(dx * dx + dy * dy); dx /= d; dy /= d; const tx = q[0] - dx * (RB + RS) - p, ty = q[1] - dy * (RB + RS) - GARIS, e = Math.sqrt(tx * tx + ty * ty); if (e < 1) continue; const ux = tx / e, uy = ty / e;
        if (ux * dx + uy * dy < 0.3 || !Karambol.boleh(x.P, k, p)) continue; coba--; const v = 190 + rnd() * 220, m = { p, vx: bulat(ux * v + (rnd() - 0.5) * 12), vy: bulat(uy * v + (rnd() - 0.5) * 12) }, r = Karambol.aksi(x, i, m); if (!r) continue; const w = (r.akhir.salah ? -4 : r.akhir.dapat) + rnd() * 0.5; if (w > nilai) { nilai = w; best = m; }
      }
      if (best) { const g = () => 1 + (rnd() - 0.5) * 0.12, vx = bulat(best.vx * g()), vy = bulat(best.vy * g()); return { ...best, vx, vy }; }   // tangannya tidak selalu mantap
      for (let p = KIRI; p <= KANAN; p += 4) if (Karambol.boleh(x.P, k, p)) return { p, vx: (rnd() - 0.5) * 120, vy: -300 }; return null;
    },
    otomatis: () => null   // yang kelamaan diam dilewati
  };

  /* ---------- meja giliran ----------
     st: 'tunggu', 'main', 'selesai'. D: [{uid, nama, bot?, out?}]. akhir = kejadian terakhir untuk dianimasikan. batas = kapan giliran ini diambil alih. */
  const GAME = { ular: Ular, karambol: Karambol }, BOT = ['Pak Hansip', 'Mang Udin', 'Bu Lurah', 'Kang Ojek', 'Mas Kopi', 'Teh Lilis', 'Cak Man', 'Bang Doel', 'Mpok Nori'];
  class Meja {
    constructor(g, siar, rnd = Math.random) { this.g = g; this.G = GAME[g]; this.siar = siar; this.rnd = rnd; this.jam = null; this.s = { D: [], st: 'tunggu', hs: null, giliran: 0, n: 0, x: this.G.baru(2), akhir: null, batas: 0 }; }
    kabar() { this.siar({ f: 'meja', g: this.g, s: this.salin() }); }
    salin() { return JSON.parse(JSON.stringify(this.s)); }   // layar tidak boleh memegang data asli
    orang() { return this.s.D.filter(q => !q.bot && !q.out).length; }
    siap() { if (this.s.st === 'selesai') Object.assign(this.s, { st: 'tunggu', hs: null, akhir: null }); this.s.D = this.s.D.filter(q => !q.out); }
    kosongkan() { clearTimeout(this.jam); Object.assign(this.s, { D: [], st: 'tunggu', hs: null, akhir: null }); }
    terima(uid, nama, m, t) {
      const s = this.s, i = s.D.findIndex(q => q.uid === uid && !q.out); 
      if (m.a === 'duduk') { if (s.st === 'main' || i >= 0) return; this.siap(); if (s.D.length >= this.G.maks) return; s.D.push({ uid, nama }); }
      else if (i < 0) return;
      else if (m.a === 'bangkit') this.keluar(uid, t);
      else if (m.a === 'bot') { if (s.st === 'main') return; this.siap(); if (s.D.length >= this.G.maks) return; const n = BOT.find(b => !s.D.some(q => q.bot && q.nama === b)); if (!n) return; s.D.push({ uid: 'bot-' + n.replace(/ /g, ''), nama: n, bot: 1 }); }
      else if (m.a === 'usirBot') { if (s.st === 'main') return; this.siap(); const k = s.D.map(q => !!q.bot).lastIndexOf(true); if (k < 0) return; s.D.splice(k, 1); }
      else if (m.a === 'mulai') { if (s.st === 'main') return; const lagi = s.st === 'selesai'; this.siap(); if (s.D.length < 2) return; if (lagi) s.D.push(s.D.shift()); Object.assign(s, { st: 'main', n: 0, x: this.G.baru(s.D.length), giliran: 0, akhir: null }); this.lanjut(t, 600); }
      else if (m.a === 'main') { if (s.st !== 'main' || s.giliran !== i || t < this.buka) return; if (!this.jalan(i, m.m, t)) return; }
      else return;
      this.kabar();
    }
    jalan(i, m, t) {
      const s = this.s, r = this.G.aksi(s.x, i, m, this.rnd); if (!r) return false; s.n++; s.x = r.x; s.akhir = { i, ...r.akhir };
      if (r.habis) { clearTimeout(this.jam); s.st = 'selesai'; s.hs = { menang: r.habis }; return true; } if (!r.lagi) this.maju(); this.lanjut(t, r.ms); return true;
    }
    maju() { const s = this.s; let k = 0; do s.giliran = (s.giliran + 1) % s.D.length; while (s.D[s.giliran].out && ++k < s.D.length); }
    /* ms = lama animasi sebelum giliran berikutnya boleh jalan */
    lanjut(t, ms) {
      const s = this.s, q = s.D[s.giliran], tunda = ms + (q.bot ? 500 : this.G.batas), n = s.n, i = s.giliran; this.buka = t + ms - 900; s.batas = t + ms + this.G.batas; clearTimeout(this.jam);
      this.jam = setTimeout(() => { if (s.st !== 'main' || s.n !== n || s.giliran !== i) return; const w = t + tunda, m = q.bot ? this.G.bot(s.x, i, this.rnd) : this.G.otomatis(); if (!m || !this.jalan(i, m, w)) { s.n++; s.akhir = null; if (this.G.baru(2).nt !== undefined) s.x = { ...s.x }; this.maju(); this.lanjut(w, 300); } this.kabar(); }, tunda);
    }
    keluar(uid, t) {
      const s = this.s, i = s.D.findIndex(q => q.uid === uid && !q.out); if (i < 0) return false; if (s.st !== 'main') { this.siap(); s.D = s.D.filter(q => q.uid !== uid); if (!this.orang()) this.kosongkan(); return true; }
      s.D[i].out = 1; if (!this.orang()) { this.kosongkan(); return true; } const sisa = s.D.map((q, k) => q.out ? -1 : k).filter(k => k >= 0); if (sisa.length < 2) { clearTimeout(this.jam); s.st = 'selesai'; s.akhir = null; s.hs = { menang: sisa, sebab: 'pergi' }; } else if (s.giliran === i) { s.akhir = null; this.maju(); this.lanjut(t, 300); } return true;
    }
  }

  /* ---------- photobox ----------
     Beberapa bilik bisa dipakai bersamaan, masing-masing paling banyak 4 orang. Server yang menentukan saat jepret dan pose tiap orang, jadi stripnya sama di semua layar. */
  const EMAS = [Date.parse('2026-12-31T18:00:00+07:00'), Date.parse('2027-01-01T06:00:00+07:00')], JEDA = 3600, bulatKe = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  class Photobox {
    constructor(siar) { this.siar = siar; this.B = new Map(); this.no = 0; }
    daftar() { return [...this.B.values()].map(b => this.lihat(b)); }
    lihat({ id, D, latar, bingkai, kunci, st, t0, pose }) { return { id, D: [...D], latar, bingkai, kunci, st, t0, pose: { ...pose } }; }
    kabar(b) { this.siar({ f: 'booth', id: b.id, b: this.B.has(b.id) ? this.lihat(b) : null }); }
    punya(uid) { return [...this.B.values()].find(b => b.D.some(q => q.uid === uid)); }
    keluar(uid) { const b = this.punya(uid); if (!b) return; b.D = b.D.filter(q => q.uid !== uid); delete b.pose[uid]; if (!b.D.length) { clearTimeout(b.jam); this.B.delete(b.id); } this.kabar(b); }
    terima(uid, nama, m, t) {
      const b = this.punya(uid);
      if (m.a === 'baru') { if (b || this.B.size >= 12) return; const q = { id: t.toString(36) + (this.no++).toString(36), D: [{ uid, nama }], latar: 0, bingkai: 0, kunci: 0, st: 'tunggu', t0: 0, pose: {}, jam: null }; this.B.set(q.id, q); this.kabar(q); return; }
      if (m.a === 'masuk') { const q = this.B.get(m.id); if (b || !q || q.kunci || q.st !== 'tunggu' || q.D.length >= 4) return; q.D.push({ uid, nama }); this.kabar(q); return; }
      if (!b) return; if (m.a === 'keluar') { this.keluar(uid); return; }
      if (m.a === 'pose') { if (!bulatKe(m.p, 8)) return; b.pose[uid] = m.p; }
      else if (m.a === 'atur') { if (b.st !== 'tunggu') return; if (bulatKe(m.latar, 5)) b.latar = m.latar; if (bulatKe(m.bingkai, 4) && (m.bingkai < 3 || (t >= EMAS[0] && t < EMAS[1]))) b.bingkai = m.bingkai; if (m.kunci === 0 || m.kunci === 1) b.kunci = m.kunci; }
      else if (m.a === 'mulai') { if (b.st !== 'tunggu') return; b.st = 'foto'; b.t0 = t; this.jepret(b, 0); }
      else return; this.kabar(b);
    }
    jepret(b, k) { b.jam = setTimeout(() => { if (!this.B.has(b.id)) return; this.siar({ f: 'jepret', id: b.id, k, D: b.D, pose: { ...b.pose }, latar: b.latar, bingkai: b.bingkai }); if (k < 3) this.jepret(b, k + 1); else { b.st = 'tunggu'; this.kabar(b); } }, JEDA); }
  }
  globalThis.NTBMeja = { Ular, Karambol, Meja, Photobox, EMAS, JEDA };
})();
