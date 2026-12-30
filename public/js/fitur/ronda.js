/* Room privat dengan kode 4 huruf/angka, bertempat di Pos Ronda. Juga kentongan yang bisa dipukul bareng. */
(function () {
  const U = NTB.util, E = NTB.E, A = NTB.audio, S = NTB.sprites, $ = id => document.getElementById(id), X = 190; let ctx = null, panel = null, pukul = { t: -9, n: 0 }, sibuk = false, tunggu = 0, kodeKini = '';
  const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', acak = () => Array.from({ length: 4 }, () => HURUF[Math.floor(Math.random() * HURUF.length)]).join(''), rapi = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4), tautan = k => location.origin + location.pathname + '?ruang=ronda-' + k.toLowerCase();
  const salin = async (s, apa) => { try { await navigator.clipboard.writeText(s); NTB.ui.toast(apa + ' disalin. Kirim ke temanmu.'); } catch (e) { NTB.ui.toast('Salin sendiri, ya: ' + s); } };
  /* cara: 'buat', 'gabung', atau kosong (dari undangan) */
  async function masuk(k, cara) {
    k = rapi(k); if (k.length !== 4) { NTB.ui.toast('Kodenya harus 4 huruf atau angka.'); return; } if (sibuk) return; if (k === kodeKini) { NTB.ui.toast('Kamu sudah di room itu.'); return; } sibuk = true;
    try {
      const n = await ctx.cekRuang('ronda-' + k.toLowerCase());
      if (cara === 'buat' && n != null && n >= 0) { NTB.ui.toast(`Kode ${k} sedang dipakai orang lain. Coba kode lain, atau pilih Gabung.`); return; } if (cara !== 'buat' && n === -1) { NTB.ui.toast(`Belum ada room ${k}. Cek kodenya, atau pilih Buat.`); return; } if (n >= NTBAturan.MAKS_ROOM) { NTB.ui.toast(`Room ${k} sudah penuh (${NTBAturan.MAKS_ROOM} orang).`); return; }
      if (panel) panel.tutup(); await ctx.pindahRuang('ronda-' + k.toLowerCase()); if (kodeKini === k) NTB.ui.toast(cara === 'buat' ? `Room ${k} jadi. Bagikan kodenya ke temanmu.` : `Selamat datang di Pos Ronda ${k}.`); else NTB.ui.toast('Room itu penuh, jadi kamu masuk plaza.');
    } catch (e) { console.warn(e); NTB.ui.toast('Belum bisa pindah room. Cek koneksi, lalu coba lagi.'); } finally { sibuk = false; }
  }
  async function pulang() { if (sibuk || !kodeKini) return; sibuk = true; try { if (panel) panel.tutup(); await ctx.pindahRuang(null); NTB.ui.toast('Kembali ke Plaza Publik.'); } catch (e) { console.warn(e); NTB.ui.toast('Belum bisa kembali ke plaza. Coba lagi.'); } finally { sibuk = false; } }
  function isi() {
    if (kodeKini) {
      const T = NTB.teman.daftar().filter(o => o.on && !o.bot && !ctx.pemain.has(o.uid)); panel.judul('Pos Ronda ' + kodeKini);
      panel.isikan(E('p', null, 'Kode room: ', E('b.kode.besar-kode', null, kodeKini)), E('div.baris-tombol', null, E('button.btn', { 'data-k': 'kode', klik: () => salin(kodeKini, 'Kode') }, 'Salin kode'), ctx.jenis === 'online' ? E('button.btn', { 'data-k': 'link', klik: () => salin(tautan(kodeKini), 'Link') }, 'Salin link') : null), E('p.kecil', null, 'Siapa pun yang tahu kodenya bisa masuk. Room hilang sendiri setelah kosong, termasuk obrolan dan lampionnya.'),
        E('h3', null, 'Undang teman yang online'), T.length ? E('ul.daftar', null, T.map(o => E('li.baris-orang', null, E('b.tengah-baris', null, o.nama), E('button.btn.kuning', { 'data-k': 'u' + o.uid, klik: () => NTB.teman.undang(o.uid, o.nama, 'ronda-' + kodeKini.toLowerCase(), 'ronda') }, 'Undang')))) : E('p.kecil', null, 'Belum ada teman yang online di luar room ini.'), E('div.kaki', null, E('button.btn.hijau', { klik: pulang }, 'Kembali ke Plaza Publik'))); return;
    }
    panel.judul('Room privat'); const bidang = (id, ph, nilai) => { const i = E('input.kode-isi', { maxlength: '4', placeholder: ph, 'aria-label': 'Kode 4 huruf atau angka', autocomplete: 'off', id }); i.value = nilai || ''; i.oninput = () => { i.value = rapi(i.value); }; return i; }, form = (i, tombol, cara, kelas) => { const f = E('form.cari', null, i, E('button.btn' + kelas, null, tombol)); f.onsubmit = e => { e.preventDefault(); masuk(i.value, cara); }; return f; };
    panel.isikan(E('p', null, 'Nongkrong satu sirkel saja di Pos Ronda. Muat sampai 10 orang. Ada kentongan, catur, karambol, ular tangga, dan photobox.'), E('h3', null, 'Gabung room teman'), form(bidang('kodeGabung', 'KOST'), 'Gabung', 'gabung', '.merah'), E('h3', null, 'Buat room baru'), form(bidang('kodeBuat', '2027', acak()), 'Buat', 'buat', '.kuning'), E('p.kecil', null, 'Kodenya boleh diganti sesukamu, asal 4 huruf atau angka. Yang mudah ditebak bisa dimasuki orang lain.'));
  }
  const buka = () => { panel = panel || NTB.panel('Room privat', { id: 'mRoom', lebar: 560 }); isi(); panel.buka(); };
  const dekat = () => Math.abs(ctx.aku.x - X) < 34; function ketuk() { const t = ctx.t(); if (t < tunggu) return; tunggu = t + 0.2; ctx.lakukan({ jenis: 'kentong' }); }
  NTB.ronda = NTB.fitur.pasang({
    peta: 'ronda', buka, masuk, pulang, mulai(c) { ctx = c; }, berhenti() { if (panel) panel.tutup(); $('bPulang').hidden = true; kodeKini = ''; ctx = null; }, pindah() { if (panel) panel.tutup(); pukul = { t: -9, n: 0 }; },
    segar(r) { kodeKini = /^ronda-/.test(r) ? r.slice(6).toUpperCase() : ''; $('bPulang').hidden = !kodeKini; document.documentElement.classList.toggle('di-ronda', !!kodeKini); },
    pukul(p) { if (!ctx || NTB.peta !== 'ronda') return; const v = p === ctx.aku ? 1 : 0.6; pukul = { t: ctx.t(), n: ctx.t() - pukul.t < 1.2 ? pukul.n + 1 : 1 }; A.nada(620, 430, 0.09, 0.3 * v, 'triangle'); A.nada(1240, 800, 0.03, 0.12 * v, 'square'); A.nada(310, 215, 0.14, 0.2 * v, 'sine'); },
    label: () => dekat() ? [X, 36, 'Pukul kentongan'] : null, sapa() { if (!dekat()) return false; ketuk(); return true; },
    klik(x, y, uji) { const { VW, tanah } = ctx.layar(), wx = x + Math.round(ctx.cam() - VW / 2); if (Math.abs(wx - X) > 11 || y < tanah - 60 || y > tanah - 14) return false; if (!uji) { if (Math.abs(ctx.aku.x - X) < 90) ketuk(); else NTB.ui.toast('Dekati kentongannya dulu, ya.'); } return true; },
    belakang(b, cx, t) {
      const { tanah } = ctx.layar(), u = t - pukul.t, a = u < 1.2 ? Math.sin(u * 22) * 0.24 * (1 - u / 1.2) : Math.sin(t) * 0.02, x = X - cx; b.save(); b.translate(x, tanah - 62); b.rotate(a); const R = (p, q, w, h, k) => { b.fillStyle = k; b.fillRect(p, q, w, h); };
      R(0, 0, 1, 10, '#d9c08a'); R(-5, 9, 11, 36, S.INK); R(-4, 10, 9, 34, '#a5713a'); R(-4, 10, 3, 34, '#cf9a56'); R(3, 10, 2, 34, '#7c4f24'); R(-1, 15, 3, 23, '#2a1420'); R(-4, 12, 9, 1, '#7c4f24'); R(-4, 41, 9, 1, '#7c4f24'); b.restore(); if (u < 0.16) { b.save(); b.translate(x + 9, tanah - 36); b.rotate(-0.7); b.fillStyle = '#8a5a30'; b.fillRect(0, -1, 14, 3); b.restore(); }
    },
    teks(g, s, f, t) { const u = (t - pukul.t) / 0.9; if (u >= 1) return; const { VW, tanah } = ctx.layar(); g.globalAlpha = Math.min(1, (1 - u) * 3); NTB.fitur.tulisan(g, pukul.n > 2 ? 'TOK TOK TOK!' : 'TOK!', (X - Math.round(ctx.cam() - VW / 2)) * s, (tanah - 70 - u * 10) * s, Math.round(f * (1.2 + Math.min(4, pukul.n) * 0.08)), '#ffe08a'); g.globalAlpha = 1; }
  });
})();
