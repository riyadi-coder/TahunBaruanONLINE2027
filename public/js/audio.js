/* Efek suara dan pengatur volume, dibuat langsung lewat WebAudio (tanpa file audio). Musiknya ada di bgm.js. */
(function () {
  let ac = null, out = null, mus = null, noise = null, redam = 1, kecil = 1; const simpan = NTB.util.store;
  const A = NTB.audio = {
    bisu: simpan.get('bisu', false), musik: simpan.get('musik', !simpan.get('bisu', false)), volEfek: simpan.get('volEfek', 0.8), volMusik: simpan.get('volMusik', 0.5), volSuara: simpan.get('volSuara', 1),
    terapkan() {
      ['bisu', 'musik', 'volEfek', 'volMusik', 'volSuara'].forEach(k => simpan.set(k, A[k])); if (!ac) return; const t = ac.currentTime;
      out.gain.setTargetAtTime(A.bisu ? 0 : 0.62 * A.volEfek, t, 0.03); const L = NTB.musikLokal, sendiri = L && L.aktif(); mus.gain.setTargetAtTime(A.musik && !sendiri ? 1.8 * A.volMusik * redam * kecil : 0, t, 0.08); if (sendiri) L.volume(A.musik ? A.volMusik * redam * kecil : 0);
    },
    /* mengecilkan musik sementara, misalnya saat mini game yang punya nada sendiri */
    /* musik mengecil selama ada yang bicara */
    kecilkan(v) { const k = v ? 0.25 : 1; if (k !== kecil) { kecil = k; A.terapkan(); } },
    redamMusik(v) { redam = v ? 0 : 1; A.terapkan(); },
    siap() {
      if (!ac) {
        try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
        out = ac.createGain(); out.gain.value = 0; mus = ac.createGain(); mus.gain.value = 0;
        const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
        const lembut = ac.createBiquadFilter(); lembut.type = 'lowpass'; lembut.frequency.value = 5200; mus.connect(lembut); lembut.connect(k);
        noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noise.getChannelData(0); for (let i = 0, n = 0; i < d.length; i++) { if (i % 7 === 0) n = Math.round((Math.random() * 2 - 1) * 4) / 4; d[i] = n; }   // derau kasar ala 8-bit
        A.terapkan(); NTB.bgm.mulai(ac, mus);
        document.addEventListener('visibilitychange', () => { if (document.hidden) ac.suspend(); else ac.resume(); });   // hening saat tab ditinggal
      }
      if (ac.state === 'suspended') ac.resume();
    },
    nada(f1, f2, dur, vol, tipe, tunda) {
      if (!ac || A.bisu) return;
      const t = ac.currentTime + (tunda || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = tipe || 'square'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur);
    },
    desis(freq, dur, vol, tunda) {
      if (!ac || A.bisu) return;
      const t = ac.currentTime + (tunda || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur);
    },
    /* deret nada bertangga khas konsol 8-bit */
    tangga(nada, langkah, vol, tipe, tunda) {
      if (!ac || A.bisu) return;
      const t = ac.currentTime + (tunda || 0), o = ac.createOscillator(), g = ac.createGain(), n = nada.length * langkah;
      o.type = tipe || 'square'; nada.forEach((f, i) => o.frequency.setValueAtTime(f, t + i * langkah));
      g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + n * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + n);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + n);
    },
    sumbu(v) { A.desis(6500, 0.8, 0.1 * v); for (let i = 0; i < 7; i++) A.desis(8000, 0.03, 0.12 * v, i * 0.11 + Math.random() * 0.05); },
    /* derau hujan yang terus berjalan; v 0-1 */
    hujan(v) {
      if (!ac) return; if (!A._hujan) { if (!v) return; const s = ac.createBufferSource(), h = ac.createBiquadFilter(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = 0.8; h.type = 'highpass'; h.frequency.value = 900; l.type = 'lowpass'; l.frequency.value = 5200; g.gain.value = 0; s.connect(h); h.connect(l); l.connect(g); g.connect(out); s.start(); A._hujan = g; }
      if (Math.abs((A._hujanV || 0) - v) > 0.01 || (v === 0 && A._hujanV)) { A._hujanV = v; A._hujan.gain.setTargetAtTime(0.09 * v, ac.currentTime, 0.25); }
    },
    luncur(v) { A.tangga(Array.from({ length: 22 }, (_, i) => 260 + i * 62 + (i % 2) * 50), 0.048, 0.04 * v); A.desis(4500, 0.7, 0.06 * v); },
    gemericik(v, tunda) { A.tangga(Array.from({ length: 16 }, () => 1100 + Math.floor(Math.random() * 9) * 260), 0.045, 0.028 * v, 'square', tunda || 0); for (let i = 0; i < 4; i++) A.desis(7000, 0.04, 0.09 * v, (tunda || 0) + Math.random() * 0.6); },
    ledak(v, bentuk) {
      A.desis(2400, bentuk === 'willow' ? 1.3 : 0.75, 0.55 * v); A.tangga([190, 140, 105, 80, 60, 45], 0.055, 0.2 * v); A.tangga([95, 70, 52, 40], 0.09, 0.3 * v, 'triangle');
      if (bentuk !== 'krisan') A.gemericik(v, 0.28);
    },
    terompet(f, d) { A.tangga([f * 0.94, f, f, f * 1.01, f, f * 1.01, f], (d || 0.24) / 7, 0.13, 'sawtooth'); A.tangga([f / 2], d || 0.24, 0.06); },
    pesta() { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => { A.tangga([f], i > 6 ? 0.5 : 0.13, 0.1, 'square', i * 0.13); A.tangga([f / 2], i > 6 ? 0.5 : 0.13, 0.12, 'triangle', i * 0.13); }); },
    dapat(emas) { A.nada(660, 680, 0.07, 0.12); A.nada(emas ? 1180 : 880, emas ? 1200 : 890, 0.1, 0.12, 'square', 0.06); },
    kena() { A.nada(220, 70, 0.3, 0.2, 'sawtooth'); },
    klik() { A.nada(520, 540, 0.04, 0.07); },
    pop() { A.nada(420, 760, 0.07, 0.07, 'sine'); },
    lompat() { A.nada(240, 520, 0.12, 0.05); },
    menang() { [523, 659, 784, 1047].forEach((f, i) => A.nada(f, f, 0.16, 0.12, 'square', i * 0.11)); },
    tik() { A.nada(900, 880, 0.08, 0.16); }
  };
})();
