/* Fungsi bantu kecil yang dipakai di semua modul. */
window.NTB = window.NTB || {};
(function () {
  const U = NTB.util = {
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    rnd: (a, b) => a + Math.random() * (b - a),
    pick: a => a[Math.floor(Math.random() * a.length)],
    // Angka acak dengan benih: semua pemain melihat ledakan yang sama persis.
    rng(seed) {
      let s = (seed >>> 0) || 1;
      return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    },
    canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
    hex: h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    bersihTeks: (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, n),
    store: {
      get(k, d) { try { const v = localStorage.getItem('ntb.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem('ntb.' + k, JSON.stringify(v)); } catch (e) { /* penyimpanan diblokir */ } }
    },
    kurangiGerak: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches
  };
})();
