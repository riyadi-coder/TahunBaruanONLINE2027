/* Jendela meja giliran di Pos Ronda, dipakai ular tangga dan karambol. Aturannya di meja-aturan.js dan dijalankan server.
   Tiap permainan mendaftar lewat NTB.meja.daftar(g, {...}):
     X, label, judul, ket, elemen(), pasang(S) menampilkan keadaan tanpa animasi, main(lama, S, selesai) menganimasikan S.akhir, langkah(dt, t), kendali(S, i) tombol giliran, skor(S, i), belakang(b, x, tanah, t) */
(function () {
  const U = NTB.util, E = NTB.E, A = NTB.audio, WARNA = ['#d8342b', '#2f7fb8', '#3f9c6d', '#f4b62c', '#e67fa8', '#6b5bb0', '#e87b2f', '#2a9d9d', '#8a5a30', '#5a5468'], GM = {}; let ctx = null;
  const pakaiPanel = g => { const G = GM[g]; if (G.panel) return G.panel; G.sisi = E('div.sisi-catur'); G.panel = NTB.panel(G.judul, { id: 'mMeja' + g, lebar: 860 }); G.panel.isi.append(E('div.catur.meja', null, G.elemen(), G.sisi)); return G.panel; };
  const kirim = (g, m) => ctx.kirim({ f: 'meja', g, ...m }), saya = S => S.D.findIndex(q => q.uid === ctx.aku.id && !q.out), namaOrang = q => (q.bot ? q.nama : NTB.saring(U.bersihTeks(q.nama, 14)) || 'Tamu') + (q.uid === ctx.aku.id ? ' (kamu)' : q.bot ? ' (bot)' : '');
  function status(g, S) {
    const i = saya(S); if (S.st === 'tunggu') return S.D.length < 2 ? 'Butuh minimal 2 pemain.' : 'Siap dimulai.'; if (S.st === 'selesai') { const M = S.hs.menang, aku = M.includes(i); return aku ? (M.length > 1 ? 'Seri di puncak, kamu ikut menang!' : S.hs.sebab === 'pergi' ? 'Lawan pergi. Kamu menang!' : 'Kamu menang!') : (M.length ? M.map(k => namaOrang(S.D[k])).join(' dan ') : 'Tidak ada') + ' menang.'; }
    if (GM[g].sibuk) { const k = GM[g].aksi; return (k === undefined ? '' : k === i ? 'Kamu' : namaOrang(S.D[k])) + ' sedang main...'; }
    return S.giliran === i ? 'Giliranmu!' : 'Giliran ' + namaOrang(S.D[S.giliran]) + '.';
  }
  function isi(g) {
    const G = GM[g]; if (!G.panel || !G.panel.terbuka() || !G.S) return; const S = G.S, i = saya(S), main = S.st === 'main', fokus = document.activeElement && G.sisi.contains(document.activeElement) ? document.activeElement.dataset.k : null, B = (k, t, kelas, m, mati) => E('button.btn' + kelas, { 'data-k': k, disabled: !!mati, klik: () => kirim(g, m) }, t);
    G.sisi.replaceChildren(E('p.status-catur', { role: 'status' }, status(g, S)), main && !G.sibuk ? E('p.kecil.sisa-giliran') : E('p.kecil.sisa-giliran', null, ''),
      ...(main && i >= 0 ? [G.kendali(S, i, G.sibuk)] : []), E('ul.daftar.kursi-meja', null, S.D.length ? S.D.map((q, k) => E('li.lawan' + (main && S.giliran === k ? '.jalan' : '') + (q.out ? '.pergi' : ''), null, E('i.warna', { style: 'background:' + WARNA[k] }), E('b.tengah-baris', null, namaOrang(q)), E('span', null, S.st === 'tunggu' ? '' : q.out ? 'pergi' : G.skor(S, k)))) : E('li.kecil', null, 'Belum ada yang duduk.')),
      ...[E('div.baris-tombol', null, ...[
        !main && i < 0 && S.D.filter(q => !q.out).length < NTBMeja[g === 'ular' ? 'Ular' : 'Karambol'].maks ? B('duduk', 'Ikut main', '.merah', { a: 'duduk' }) : null, !main && i >= 0 ? B('mulai', S.st === 'selesai' ? 'Main lagi' : 'Mulai', '.merah', { a: 'mulai' }, S.D.filter(q => !q.out).length < 2) : null,
        !main && i >= 0 ? B('bot', 'Tambah bot', '.mini', { a: 'bot' }) : null, !main && i >= 0 && S.D.some(q => q.bot) ? B('usir', 'Kurangi bot', '.mini', { a: 'usirBot' }) : null, i >= 0 ? B('berdiri', main ? 'Menyerah' : 'Berdiri', '.mini', { a: 'bangkit' }) : null].filter(Boolean)),
        E('p.kecil', null, G.ket)].filter(Boolean)); if (fokus) { const b = G.sisi.querySelector(`[data-k="${fokus}"]`); if (b && !b.disabled) b.focus(); }
  }
  function hadiah(g, S) {
    const i = S.D.findIndex(q => q.uid === ctx.aku.id && !q.out), a = NTBMeja[g === 'ular' ? 'Ular' : 'Karambol']; if (i < 0) return; if (!S.hs.menang.includes(i)) { A.kena(); return; } A.menang(); if (S.n < a.minimal) { NTB.ui.toast('Kamu menang, tetapi mainnya terlalu singkat untuk dapat hadiah.'); return; }
    const n = S.D.filter(q => !q.bot).length > 1 ? 6 : 2; NTB.ui.toast(`Kamu menang ${GM[g].judul}! +${n} petasan.`); NTB.skor.tambah(n); ctx.hadiah(n).catch(e => { console.warn(e); NTB.ui.toast('Hadiah belum tersimpan. Cek koneksi.'); });
  }
  /* keadaan dari server ditampilkan satu per satu, menunggu animasi sebelumnya selesai */
  function proses(g) {
    const G = GM[g]; if (G.sibuk || !G.antre.length) return; const S = G.antre.shift(), lama = G.S, buka = G.panel && G.panel.terbuka(), akhir = () => { G.sibuk = false; G.S = S; G.pasang(S); if (lama && lama.st === 'main' && S.st === 'selesai') hadiah(g, S); if (S.st === 'main' && S.giliran === saya(S) && (!lama || lama.giliran !== S.giliran || lama.st !== 'main')) { A.nada(660, 880, 0.14, 0.09); if (!(G.panel && G.panel.terbuka())) NTB.ui.toast('Giliranmu di ' + G.judul + '.'); } isi(g); proses(g); };
    if (buka && !document.hidden && lama && lama.st === 'main' && S.akhir && S.n === lama.n + 1 && G.antre.length < 3) { G.sibuk = true; G.aksi = S.akhir.i; isi(g); G.main(lama, S, akhir); } else akhir();
  }
  function terima(g, S) { const G = GM[g], i = saya(S); if (S.st === 'main' && G.S && G.S.st !== 'main' && G.panel) for (const e of [G.panel.el, ...G.panel.el.querySelectorAll('.kotak')]) e.scrollTop = 0; if (S.st === 'main' && i >= 0 && !(G.S && G.S.st === 'main')) { if (!(G.panel && G.panel.terbuka())) { NTB.ui.toast(G.judul + ' dimulai!'); setTimeout(() => ctx && !NTB.ui.modal() && buka(g), 0); } } G.antre.push(S); proses(g); }
  function buka(g) { const p = pakaiPanel(g), G = GM[g]; ctx.lepas(); p.buka(); if (G.S) G.pasang(G.S); isi(g); if (G.dibuka) G.dibuka(); const b = G.sisi.querySelector('button:not([disabled])'); if (b) b.focus(); }
  const dekat = () => Object.keys(GM).find(g => Math.abs(ctx.aku.x - GM[g].X) < 25), tutup = () => Object.values(GM).forEach(G => { if (G.panel) G.panel.tutup(); G.antre = []; G.sibuk = false; if (G.batal) G.batal(); });
  NTB.meja = NTB.fitur.pasang({
    peta: 'ronda', WARNA, buka, kirim, daftar(g, o) { GM[g] = Object.assign(o, { S: null, antre: [], sibuk: false, panel: null }); },
    mulai(c) { ctx = c; }, berhenti() { tutup(); Object.values(GM).forEach(G => { G.S = null; }); ctx = null; }, pindah() { tutup(); Object.values(GM).forEach(G => { G.S = null; }); },
    pesan(m) { if (m.f === 'awal' && m.meja) for (const g in GM) { const G = GM[g]; G.antre = []; G.sibuk = false; if (G.batal) G.batal(); G.S = m.meja[g]; G.pasang(G.S); isi(g); } if (m.f === 'meja' && GM[m.g]) terima(m.g, m.s); },
    update(dt, t) { for (const g in GM) { const G = GM[g]; if (!G.panel || !G.panel.terbuka()) { if (G.sibuk && G.batal) G.batal(true); continue; } G.langkah(dt, t); const e = G.sisi.querySelector('.sisa-giliran'); if (e && G.S && G.S.st === 'main' && !G.sibuk) { const s = Math.max(0, Math.ceil((G.S.batas - ctx.kini()) / 1000)); e.textContent = s <= 12 ? `Sisa waktu ${s} detik` : ''; } } },
    label() { const g = dekat(); return g ? [GM[g].X, 30, GM[g].S && GM[g].S.st === 'main' ? 'Nonton ' + GM[g].judul : 'Main ' + GM[g].judul] : null; }, sapa() { const g = dekat(); if (!g) return false; buka(g); return true; },
    klik(x, y, uji) { const { VW, tanah } = ctx.layar(), wx = x + Math.round(ctx.cam() - VW / 2), g = Object.keys(GM).find(q => Math.abs(wx - GM[q].X) < 20); if (!g || y < tanah - 26 || y > tanah + 10) return false; if (!uji) buka(g); return true; },
    belakang(b, cx, t) { const { tanah } = ctx.layar(); for (const g in GM) GM[g].belakang(b, GM[g].X - cx, tanah, t); }
  });
})();
