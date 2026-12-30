/* Aturan catur lengkap dan lawan komputer sederhana. Murni hitungan, tanpa DOM: dipakai browser dan server.
   Papan p = { b: 64 huruf ('.' kosong, huruf besar = Putih), g: 'w' atau 'b' yang jalan, r: hak rokade 'KQkq', e: petak en passant atau -1, h: setengah langkah tanpa makan/pion }
   Petak 0 = a8, 7 = h8, 56 = a1, 63 = h1. Langkah = [dari, ke, promosi?]. */
(function () {
  const AWAL = 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR', LURUS = [[1, 0], [-1, 0], [0, 1], [0, -1]], MIRING = [[1, 1], [1, -1], [-1, 1], [-1, -1]], KUDA = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], SEMUA = [...LURUS, ...MIRING];
  const putih = c => c !== '.' && c < 'a', warna = c => c === '.' ? '' : putih(c) ? 'w' : 'b', lawan = g => g === 'w' ? 'b' : 'w', baru = () => ({ b: AWAL, g: 'w', r: 'KQkq', e: -1, h: 0 });
  function diserang(B, i, oleh) {
    const x = i & 7, y = i >> 3, U = c => oleh === 'w' ? c.toUpperCase() : c, at = (a, b) => a < 0 || a > 7 || b < 0 || b > 7 ? '' : B[b * 8 + a], d = oleh === 'w' ? 1 : -1;
    if (at(x - 1, y + d) === U('p') || at(x + 1, y + d) === U('p')) return true;
    for (const [a, b] of KUDA) if (at(x + a, y + b) === U('n')) return true; for (const [a, b] of SEMUA) if (at(x + a, y + b) === U('k')) return true;
    for (const [D, m] of [[LURUS, 'r'], [MIRING, 'b']]) for (const [a, b] of D) for (let q = x + a, w = y + b; ; q += a, w += b) { const c = at(q, w); if (c === '.') continue; if (c && (c === U(m) || c === U('q'))) return true; break; }
    return false;
  }
  const skak = (p, g = p.g) => { const i = p.b.indexOf(g === 'w' ? 'K' : 'k'); return i >= 0 && diserang(p.b, i, lawan(g)); };
  function kasar(p, hanyaMakan) {   // langkah tanpa memeriksa raja sendiri
    const L = [], B = p.b, w = p.g === 'w';
    for (let i = 0; i < 64; i++) {
      const c = B[i]; if (warna(c) !== p.g) continue; const x = i & 7, y = i >> 3, t = c.toLowerCase();
      if (t === 'p') {
        const d = w ? -1 : 1, naik = (k) => { if ((k >> 3) === (w ? 0 : 7)) for (const q of 'qrbn') L.push([i, k, q]); else L.push([i, k]); }, m = i + d * 8;
        if (!hanyaMakan || (m >> 3) === (w ? 0 : 7)) if (B[m] === '.') { naik(m); if (!hanyaMakan && y === (w ? 6 : 1) && B[m + d * 8] === '.') L.push([i, m + d * 8]); }
        for (const s of [-1, 1]) if (x + s >= 0 && x + s < 8) { const k = m + s; if ((B[k] !== '.' && warna(B[k]) !== p.g) || k === p.e) naik(k); } continue;
      }
      const jauh = t === 'r' ? LURUS : t === 'b' ? MIRING : t === 'q' ? SEMUA : null;
      for (const [a, b] of jauh || (t === 'n' ? KUDA : SEMUA)) for (let q = x + a, v = y + b; q >= 0 && q < 8 && v >= 0 && v < 8; q += a, v += b) { const k = v * 8 + q, s = B[k]; if (s === '.') { if (!hanyaMakan) L.push([i, k]); } else { if (warna(s) !== p.g) L.push([i, k]); break; } if (!jauh) break; }
      if (t === 'k' && !hanyaMakan && i === (w ? 60 : 4)) { const o = lawan(p.g), R = w ? ['K', 'Q'] : ['k', 'q'], r = w ? 'R' : 'r'; if (p.r.includes(R[0]) && B[i + 1] === '.' && B[i + 2] === '.' && B[i + 3] === r && !diserang(B, i, o) && !diserang(B, i + 1, o)) L.push([i, i + 2]); if (p.r.includes(R[1]) && B[i - 1] === '.' && B[i - 2] === '.' && B[i - 3] === '.' && B[i - 4] === r && !diserang(B, i, o) && !diserang(B, i - 1, o)) L.push([i, i - 2]); }
    }
    return L;
  }
  const HAK = { 0: 'q', 7: 'k', 4: 'kq', 56: 'Q', 63: 'K', 60: 'KQ' };
  function jalan(p, [a, k, q]) {
    const B = [...p.b], c = B[a], t = c.toLowerCase(), w = p.g === 'w', makan = B[k] !== '.' || (t === 'p' && k === p.e); let r = p.r, e = -1;
    if (t === 'p') { if (k === p.e) B[k + (w ? 8 : -8)] = '.'; if (Math.abs(k - a) === 16) e = (a + k) / 2; } if (t === 'k' && Math.abs(k - a) === 2) { const m = k > a; B[m ? k - 1 : k + 1] = B[m ? k + 1 : k - 2]; B[m ? k + 1 : k - 2] = '.'; }
    B[k] = t === 'p' && ((k >> 3) === 0 || (k >> 3) === 7) ? (w ? (q || 'q').toUpperCase() : q || 'q') : c; B[a] = '.'; for (const z of [a, k]) if (HAK[z]) for (const h of HAK[z]) r = r.replace(h, '');
    return { b: B.join(''), g: lawan(p.g), r, e, h: makan || t === 'p' ? 0 : p.h + 1 };
  }
  const sah = p => kasar(p).filter(l => !skak(jalan(p, l), p.g));
  const kunci = p => p.b + p.g + p.r + p.e;
  /* hasil posisi: '' masih jalan, 'mat', 'pat' (buntu), 'seri' */
  function hasil(p, ulang) { if (!sah(p).length) return skak(p) ? 'mat' : 'pat'; const s = p.b.replace(/[.kK]/g, ''); if (p.h >= 100 || ulang >= 3 || !s || /^[bnBN]$/.test(s)) return 'seri'; return ''; }

  /* ---------- lawan komputer ---------- */
  const NILAI = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const TENGAH = i => 3.5 - Math.max(Math.abs((i & 7) - 3.5), Math.abs((i >> 3) - 3.5));
  function skor(p) { let s = 0; const akhir = p.b.replace(/[.pPkK]/g, '').length < 7; for (let i = 0; i < 64; i++) { const c = p.b[i]; if (c === '.') continue; const w = putih(c), t = c.toLowerCase(), y = w ? 7 - (i >> 3) : i >> 3; let v = NILAI[t]; if (t === 'p') v += y * (akhir ? 14 : 5) + (TENGAH(i) > 2 ? 12 : 0); else if (t === 'n' || t === 'b') v += TENGAH(i) * 10 - (y === 0 ? 12 : 0); else if (t === 'k') v += akhir ? TENGAH(i) * 10 : (y === 0 ? 20 : -20) - TENGAH(i) * 8; else v += TENGAH(i) * 2; s += w ? v : -v; } return p.g === 'w' ? s : -s; }
  const urut = (p, L) => L.map(l => [l, (p.b[l[1]] !== '.' ? 10 * NILAI[p.b[l[1]].toLowerCase()] + 1000 - NILAI[p.b[l[0]].toLowerCase()] : 0) + (l[2] ? NILAI[l[2]] : 0)]).sort((a, b) => b[1] - a[1]).map(q => q[0]);
  function tenang(p, a, b, n) { const s = skor(p); if (s >= b || n < 1) return s; if (s > a) a = s; for (const l of urut(p, kasar(p, true))) { const q = jalan(p, l); if (skak(q, p.g)) continue; const v = -tenang(q, -b, -a, n - 1); if (v >= b) return v; if (v > a) a = v; } return a; }
  function cari(p, n, a, b, batas) { if (n < 1) return tenang(p, a, b, 4); let ada = false; for (const l of urut(p, kasar(p))) { const q = jalan(p, l); if (skak(q, p.g)) continue; ada = true; if (Date.now() > batas) return a; const v = -cari(q, n - 1, -b, -a, batas); if (v >= b) return v; if (v > a) a = v; } return ada ? a : skak(p) ? -90000 - n : 0; }
  /* tingkat 1 mudah (kadang asal), 2 sedang, 3 susah. Paling lama sekitar 0,9 detik. */
  function pikir(p, tingkat) {
    const L = urut(p, sah(p)); if (!L.length) return null; if (tingkat === 1 && Math.random() < 0.35) return L[Math.floor(Math.random() * L.length)]; const batas = Date.now() + 900; let terbaik = L[0];
    for (let n = 1; n <= tingkat; n++) { const D = []; let a = -1e6; for (const l of L) { const v = -cari(jalan(p, l), n - 1, -1e6, -a + 12, batas); if (Date.now() > batas) break; D.push([l, v]); if (v > a) a = v; } if (Date.now() > batas && D.length < L.length) break; const T = D.filter(q => q[1] >= a - 10); terbaik = T[Math.floor(Math.random() * T.length)][0]; L.sort((x, y) => (D.find(q => q[0] === y) || [0, -1e6])[1] - (D.find(q => q[0] === x) || [0, -1e6])[1]); }
    return terbaik;
  }
  const nama = i => 'abcdefgh'[i & 7] + (8 - (i >> 3));
  globalThis.NTBCatur = { baru, sah, jalan, skak, hasil, kunci, pikir, nama, warna, lawan };
})();
