/* Keamanan antar-pemain: bisukan (suara saja), blokir (suara, chat, permintaan, undangan), dan lapor.
   Laporan dan hanya bisa dibaca pemilik game lewat Supabase (tabel laporan). */
(function () {
  const U = NTB.util, E = NTB.E, ALASAN = ['Kata kasar atau menghina', 'Pelecehan atau konten seksual', 'Ancaman', 'Mengganggu lewat suara', 'Lainnya'];
  let net, db, aku, blokir = {}, bisu = {}, lepas = null, panel, laporT = 0; const catatan = [], ubah = new Set();
  const kabari = () => ubah.forEach(f => f());
  const M = NTB.aman = {
    mulai(ctx) { ({ net, aku } = ctx); db = net.db; bisu = U.store.get('bisukan', {}) || {}; lepas = db.dengar(`users/${aku.id}/blokir`, v => { blokir = v || {}; kabari(); }, e => console.warn('Daftar blokir gagal dimuat.', e)); },
    berhenti() { if (lepas) lepas(); lepas = null; blokir = {}; catatan.length = 0; if (panel) panel.tutup(); aku = null; },
    saatBerubah: f => ubah.add(f), diblokir: id => !!blokir[id], dibisukan: id => !!bisu[id],
    daftarBlokir: () => Object.entries(blokir).map(([id, v]) => ({ id, nama: U.bersihTeks(v.nama, 14) || 'Pemain' })),
    ingat(id, nama, teks) { catatan.push({ id, nama, teks }); if (catatan.length > 60) catatan.shift(); },
    bisukan(id, nama) { if (bisu[id]) delete bisu[id]; else bisu[id] = 1; U.store.set('bisukan', bisu); NTB.ui.toast(bisu[id] ? `Suara ${nama} dibisukan.` : `Suara ${nama} terdengar lagi.`); kabari(); },
    async blokir(id, nama) {
      blokir = { ...blokir, [id]: { nama, t: net.waktu() } }; NTB.ui.chat.hapusDari(id); kabari(); NTB.ui.toast(`${nama} diblokir. Suara, chat, permintaan, dan undangannya tidak akan sampai ke kamu.`);
      try { await db.ubah({ [`users/${aku.id}/blokir/${id}`]: { nama, t: net.waktu() } }); } catch (e) { console.warn(e); NTB.ui.toast('Blokir berlaku sekarang, tapi belum tersimpan. Cek koneksi.'); }
      NTB.teman.putus(id);
    },
    bukaBlokir(id, nama) { delete blokir[id]; kabari(); NTB.ui.toast(`${nama} tidak diblokir lagi.`); return db.ubah({ [`users/${aku.id}/blokir/${id}`]: null }).catch(() => {}); },
    lapor(id, nama, ruang) {
      panel = panel || NTB.panel('', { id: 'mLapor', lebar: 520 }); panel.judul('Laporkan ' + nama); const pilih = E('div.alasan', { role: 'radiogroup', 'aria-label': 'Alasan' }, ALASAN.map((a, i) => { const r = E('input', { type: 'radio', name: 'alasan', value: String(i) }); if (!i) r.checked = true; return E('label', null, r, a); })), b = E('input', { type: 'checkbox' }); b.checked = true;
      const kirim = async () => {
        if (Date.now() - laporT < 20000) { NTB.ui.toast('Tunggu sebentar sebelum mengirim laporan lagi.'); return; }
        const alasan = ALASAN[+pilih.querySelector('input:checked').value], bukti = catatan.filter(c => c.id === id).slice(-5).map(c => c.teks).join(' | ').slice(0, 400);
        try { await db.ubah({ ['laporan/' + net.waktu().toString(36) + Math.random().toString(36).slice(2, 8)]: { dari: aku.id, ke: id, nama, alasan, bukti, ruang: ruang || '-', t: net.waktu() } }); laporT = Date.now(); panel.tutup(); NTB.ui.toast('Laporan terkirim. Terima kasih.'); } catch (e) { console.warn(e); NTB.ui.toast('Laporan belum terkirim. Coba lagi.'); return; }
        if (b.checked) M.blokir(id, nama);
      };
      panel.isikan(pilih, E('label', null, b, 'Sekalian blokir ' + nama), E('p.kecil', null, 'Laporan berisi alasan dan paling banyak 5 pesan chat terakhirnya. Suara tidak direkam.'), E('div.kaki', null, E('button.btn', { klik: () => panel.tutup() }, 'Batal'), E('button.btn.merah', { klik: kirim }, 'Kirim laporan'))); panel.buka();
    }
  };
})();
