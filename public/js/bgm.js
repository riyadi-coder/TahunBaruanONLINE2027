/* Musik latar 8-bit bernuansa Nusantara, komposisi asli untuk game ini.
   Dua tangga nada pentatonis: slendro (ceria) dan degung (lembut).
   Suara: saron, bonang bersahutan (imbal), angklung yang digoyang, gong, dan kendang. */
(function () {
  const SLENDRO = [523.25, 587.33, 659.25, 783.99, 880], DEGUNG = [523.25, 659.25, 698.46, 783.99, 987.77];
  const nada = (sk, i) => sk[((i % 5) + 5) % 5] * Math.pow(2, Math.floor(i / 5));
  /* Satu string = satu birama berisi 8 ketukan. Angka = urutan nada, titik = diam. */
  const A1 = ['2.34.3.2', '1.2.0...', '1.23.4.3', '2.......', '2.34.5.4', '3.4.2...', '1.21.0.1', '0.......'];
  const A2 = ['2.34.3.2', '1.2.0...', '1.23.4.5', '4...3...', '5.43.4.2', '3.2.1...', '1.23.1.2', '0...0...'];
  const B1 = ['4.3.2.3.', '4...2...', '3.2.1.2.', '3.......', '5.4.3.4.', '2.3.1...', '1.2.1.0.', '0.......'];
  const LAGU = [
    { sk: SLENDRO, m: A1, akar: [0, 0, 1, 2, 0, 3, 1, 0], angklung: 0, kendang: 0 },
    { sk: SLENDRO, m: A2, akar: [0, 0, 1, 2, 0, 3, 1, 0], angklung: 1, kendang: 1 },
    { sk: DEGUNG, m: B1, akar: [2, 0, 1, 3, 2, 1, 1, 0], angklung: 1, kendang: 0.6 },
    { sk: SLENDRO, m: A2, akar: [0, 0, 1, 2, 0, 3, 1, 0], angklung: 1, kendang: 1 }
  ];
  const IMBAL = [0, 2, 1, 2, 0, 3, 1, 2], KENDANG = ['d..t.kd.', 'd.kt.dtk'];

  function petik(ac, ke, t, f, dur, vol, tipe) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipe; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(ke); o.start(t); o.stop(t + dur + 0.02);
  }
  const saron = (ac, ke, t, f, dur, v) => { petik(ac, ke, t, f, dur, 0.1 * v, 'square'); petik(ac, ke, t, f * 1.006, dur * 1.3, 0.12 * v, 'triangle'); petik(ac, ke, t, f * 2.76, 0.09, 0.03 * v, 'square'); };   // dua nada nyaris sama = ombak gamelan
  const bonang = (ac, ke, t, f, v) => { petik(ac, ke, t, f, 0.2, 0.1 * v, 'triangle'); petik(ac, ke, t, f * 2, 0.07, 0.022 * v, 'square'); };
  function angklung(ac, ke, t, f, dur, v) {   // digoyang: nada yang sama dipukul cepat berulang
    const o = ac.createOscillator(), p = ac.createOscillator(), g = ac.createGain(), n = Math.floor(dur / 0.062); o.type = 'square'; p.type = 'triangle'; o.frequency.value = f; p.frequency.value = f * 2;
    g.gain.setValueAtTime(0.0001, t); for (let i = 0; i < n; i++) { const a = t + i * 0.062, k = v * 0.042 * Math.sin((i + 1) / (n + 1) * Math.PI); g.gain.setValueAtTime(k + 0.0001, a); g.gain.linearRampToValueAtTime(k * 0.25 + 0.0001, a + 0.055); }
    g.gain.linearRampToValueAtTime(0.0001, t + dur); o.connect(g); p.connect(g); g.connect(ke); [o, p].forEach(q => { q.start(t); q.stop(t + dur + 0.02); });
  }
  const gong = (ac, ke, t) => { petik(ac, ke, t, 98, 2.6, 0.26, 'sine'); petik(ac, ke, t, 99.4, 2.6, 0.2, 'sine'); petik(ac, ke, t, 196, 1.2, 0.07, 'triangle'); };
  function kendang(ac, ke, t, j, v) { const o = ac.createOscillator(), g = ac.createGain(), d = j === 'd', dur = d ? 0.16 : 0.06; o.type = d ? 'sine' : 'square'; o.frequency.setValueAtTime(d ? 170 : j === 't' ? 420 : 300, t); o.frequency.exponentialRampToValueAtTime(d ? 72 : 190, t + dur); g.gain.setValueAtTime((d ? 0.24 : 0.045) * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(ke); o.start(t); o.stop(t + dur + 0.01); }

  /* Menjadwalkan satu ketukan. Murni, jadi bisa juga dipakai untuk merender ke file. */
  function ketuk(ac, ke, n, t, L) {
    const s = n % 8, br = Math.floor(n / 8), bg = LAGU[Math.floor(br / 8) % LAGU.length], b = br % 8, akar = bg.akar[b], sk = bg.sk, m = bg.m[b], c = m[s];
    if (c !== '.') { let d = 1; while (s + d < 8 && m[s + d] === '.') d++; saron(ac, ke, t, nada(sk, +c), Math.min(1.1, 0.22 + d * L * 0.85), s === 0 ? 1 : 0.85); }
    bonang(ac, ke, t, nada(sk, akar + IMBAL[s]) / 2, s % 2 ? 0.55 : 0.8);
    if (s === 0 || s === 4) petik(ac, ke, t, nada(sk, s ? akar + 2 : akar) / 4, L * 3.2, 0.19, 'triangle');
    if (bg.angklung && (s === 2 || s === 6)) { angklung(ac, ke, t, nada(sk, akar + 2), L * 1.8, 1); angklung(ac, ke, t, nada(sk, akar + 4), L * 1.8, 0.8); }
    if (bg.kendang) { const k = KENDANG[b % 4 === 3 ? 1 : 0][s]; if (k !== '.') kendang(ac, ke, t, k, bg.kendang); }
    if (s === 0 && (b === 0 || b === 4)) gong(ac, ke, t);
  }
  const PANJANG = LAGU.length * 64;

  let jalan = null, n = 0, waktu = 0;
  const M = NTB.bgm = {
    cepat: false, ketuk, PANJANG, lama: () => 60 / (M.cepat ? 126 : 104) / 2,
    mulai(ac, ke) {
      if (jalan) return; waktu = ac.currentTime + 0.15;
      jalan = setInterval(() => { if (ac.state !== 'running') return; if (waktu < ac.currentTime) waktu = ac.currentTime + 0.05; while (waktu < ac.currentTime + 0.4) { const L = M.lama(); if (NTB.audio.musik) ketuk(ac, ke, n, waktu, L); waktu += L; n = (n + 1) % PANJANG; } }, 100);
    }
  };
})();
