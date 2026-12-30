/* Cadangan suara lewat server game, untuk pemain yang jaringannya memblokir sambungan langsung (WebRTC).
   Suara 16 kHz dikecilkan 4 kali dengan ADPCM (64 kbps), dikirim 10 paket per detik, dan hanya selama tombol bicara ditahan
   serta ada yang membutuhkannya. Satu paket: penanda 1, nilai awal (2 byte), langkah awal (1 byte), lalu datanya. */
(function () {
  const HZ = 16000, N = 1600, I = [-1, -1, -1, -1, 2, 4, 6, 8], L = []; for (let v = 7, i = 0; i < 89; i++) { L.push(Math.min(32767, Math.floor(v))); v = v * 1.1 + 1; }
  const jepit = (v, a, b) => v < a ? a : v > b ? b : v; let st = { p: 0, i: 0 };
  function geser(s, n) { const q = L[s.i]; let d = q >> 3; if (n & 4) d += q; if (n & 2) d += q >> 1; if (n & 1) d += q >> 2; s.p = jepit(n & 8 ? s.p - d : s.p + d, -32768, 32767); s.i = jepit(s.i + I[n & 7], 0, 88); return s.p; }
  function padat(x) {
    const o = new Uint8Array(4 + (x.length >> 1)), s = st; o[0] = 1; o[1] = s.p & 255; o[2] = (s.p >> 8) & 255; o[3] = s.i;
    for (let k = 0; k < x.length; k++) { let d = Math.round(jepit(x[k], -1, 1) * 32767) - s.p, q = L[s.i], n = 0; if (d < 0) { n = 8; d = -d; } if (d >= q) { n |= 4; d -= q; } if (d >= q >> 1) { n |= 2; d -= q >> 1; } if (d >= q >> 2) n |= 1; geser(s, n); o[4 + (k >> 1)] |= k & 1 ? n << 4 : n; } return o;
  }
  function buka(b) { const s = { p: (b[1] | b[2] << 8) << 16 >> 16, i: Math.min(88, b[3]) }, x = new Float32Array((b.length - 4) * 2); for (let k = 0; k < x.length; k++) x[k] = geser(s, k & 1 ? b[4 + (k >> 1)] >> 4 : b[4 + (k >> 1)] & 15) / 32768; return x; }

  /* ---------- mikrofon ke server ---------- */
  const MESIN = `registerProcessor('ntb-mik',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(${N});this.n=0;this.s=0;this.c=0;this.f=0}
    process(m){const x=m[0][0];if(x)for(let i=0;i<x.length;i++){this.s+=x[i];this.c++;this.f+=${HZ};if(this.f>=sampleRate){this.f-=sampleRate;this.b[this.n++]=this.s/this.c;this.s=this.c=0;if(this.n===${N}){this.port.postMessage(this.b);this.n=0}}}return true}})`;
  let mic = null, micMinta = null;
  async function pasangMik(aliran, f) {
    const c = new (window.AudioContext || window.webkitAudioContext)(), u = URL.createObjectURL(new Blob([MESIN], { type: 'text/javascript' })); try { await c.audioWorklet.addModule(u); } finally { URL.revokeObjectURL(u); }
    const s = c.createMediaStreamSource(aliran), w = new AudioWorkletNode(c, 'ntb-mik', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' }), z = c.createGain(); z.gain.value = 0; w.port.onmessage = e => f(e.data); s.connect(w); w.connect(z); z.connect(c.destination); return { c, aliran, tutup() { w.port.onmessage = null; s.disconnect(); c.close().catch(() => {}); } };
  }

  /* ---------- server ke pengeras suara ---------- */
  let out = null; const orang = new Map();
  const S = NTB.suaraServer = {
    padat, buka, HZ, N,
    bisa: () => !!(window.AudioWorkletNode && (window.AudioContext || window.webkitAudioContext)),
    siap() { try { out = out || new (window.AudioContext || window.webkitAudioContext)({ sampleRate: HZ }); if (out.state !== 'running') out.resume().catch(() => {}); } catch (e) { console.warn('Suara lewat server tidak bisa diputar.', e); } if (mic && mic.c.state !== 'running') mic.c.resume().catch(() => {}); },
    /* aliran null = lepaskan mikrofon */
    mik(aliran, f) {
      if (!aliran) { micMinta = null; if (mic) mic.tutup(); mic = null; return; } if ((mic && mic.aliran === aliran) || micMinta === aliran) return; if (mic) mic.tutup(); mic = null; micMinta = aliran; st = { p: 0, i: 0 };
      pasangMik(aliran, x => f(padat(x))).then(m => { if (micMinta !== aliran) { m.tutup(); return; } mic = m; micMinta = null; if (m.c.state !== 'running') m.c.resume().catch(() => {}); }).catch(e => { micMinta = null; console.warn('Suara lewat server belum bisa dikirim.', e); });
    },
    /* data: panjang id, id pengirim, lalu paketnya */
    terima(data) {
      const b = new Uint8Array(data), n = b[0], id = String.fromCharCode(...b.subarray(1, 1 + n)), q = orang.get(id); if (!q || !out || out.state !== 'running' || b.length < n + 6) return; const x = buka(b.subarray(1 + n)), t = out.currentTime;
      if (q.t < t) q.t = t + 0.16; else if (q.t > t + 0.9) return;   // jeda kecil menutup jaringan yang tersendat; yang terlalu telat dibuang
      const a = out.createBuffer(1, x.length, HZ), s = out.createBufferSource(); a.getChannelData(0).set(x); s.buffer = a; s.connect(q.g); s.start(q.t); q.t += x.length / HZ; q.paket++; for (const v of x) q.energi += v * v / HZ;
    },
    volume(id, v) { if (!out) return; let q = orang.get(id); if (!q) { q = { g: out.createGain(), t: 0, paket: 0, energi: 0 }; q.g.gain.value = v; q.g.connect(out.destination); orang.set(id, q); } else if (Math.abs(q.v - v) > 0.01 || (v === 0 && q.v)) q.g.gain.setTargetAtTime(v, out.currentTime, 0.03); q.v = v; },
    lepas(id) { const q = orang.get(id); if (q) { q.g.disconnect(); orang.delete(id); } }, berhenti() { S.mik(null); [...orang.keys()].forEach(S.lepas); if (out) out.close().catch(() => {}); out = null; }, orang
  };
})();
