/* Semua yang berhubungan dengan DOM: HUD, jendela karakter, jendela mini game. */
(function () {
  const U = NTB.util, S = NTB.sprites, P = NTB.pilihan, A = NTB.audio, $ = id => document.getElementById(id);
  let toastT = 0, sebelum = null;
  const buka = id => { sebelum = document.activeElement; $(id).hidden = false; const b = $(id).querySelector(NTB.hp() ? 'button:not([disabled])' : 'button:not([disabled]),input'); if (b) b.focus(); };
  const tutup = id => { $(id).hidden = true; if (document.activeElement) document.activeElement.blur(); if (sebelum && sebelum.tagName !== 'BUTTON' && sebelum.focus) sebelum = null; };
  const tampil = (cv, look, pegang, dx, dy) => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(S.karakter(look, 0, pegang || 0), dx, dy); };

  const UI = NTB.ui = {
    modal: () => !!document.querySelector('.lapisan:not([hidden])'),
    toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); },
    ajakGame() { const b = $('bGame'); b.classList.remove('ajak'); void b.offsetWidth; b.classList.add('ajak'); },

    masuk({ diatur, google, tamu }) {
      $('masuk').hidden = false; $('hud').hidden = true; $('pesanMasuk').textContent = '';
      const jalankan = async f => {
        A.siap(); A.klik(); $('bGoogle').disabled = $('bTamu').disabled = true; $('pesanMasuk').textContent = 'Menghubungkan...';
        try { await f(); $('masuk').hidden = true; $('pesanMasuk').textContent = ''; }
        catch (e) { console.warn(e); $('pesanMasuk').textContent = PESAN[e.code] || (/failed to fetch/i.test(e.message) && 'Server tidak bisa dihubungi. Cek koneksi internetmu.') || 'Belum berhasil masuk (' + (e.code || e.message) + '). Coba lagi.'; }
        $('bGoogle').disabled = $('bTamu').disabled = false;
      };
      const PESAN = {
        'belum-diatur': 'Login Google aktif setelah game ditayangkan online (lihat PANDUAN-ONLINE.md). Untuk sekarang, masuk sebagai tamu.',
        'google-gagal': 'Login Google dibatalkan atau belum diatur dengan benar. Coba lagi.',
        over_request_rate_limit: 'Terlalu banyak tamu baru dari jaringan ini. Masuk dengan Google, atau coba lagi nanti.',
        validation_failed: 'Login Google belum diaktifkan di Supabase.'
      };
      $('bGoogle').onclick = () => jalankan(google); $('bTamu').onclick = () => jalankan(tamu); (diatur ? $('bGoogle') : $('bTamu')).focus();
    },
    galatMasuk(e) { $('pesanMasuk').textContent = e.code === 'google-gagal' ? 'Login Google belum berhasil: ' + e.message : 'Belum berhasil masuk. Coba lagi.'; },

    hud(h) {
      $('hud').hidden = false; $('petunjuk').style.opacity = 1; setTimeout(() => { $('petunjuk').style.opacity = 0; }, 12000);
      const g = $('ikStok').getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 9, 13); S.petasan(g, 3, 2); S.garisTepi(g, 9, 13);
      const klik = (id, f) => { $(id).onclick = e => { A.siap(); A.klik(); e.currentTarget.blur(); f(); }; };
      UI.segarSuara(); klik('bMusik', UI.gantiMusik); klik('mMusik', UI.gantiMusik); klik('mEfek', () => { A.bisu = !A.bisu; UI.segarSuara(); }); klik('bPapan', h.papan);
      klik('bSuara', () => { const p = $('panelSuara'); p.hidden = !p.hidden; $('bSuara').setAttribute('aria-expanded', !p.hidden); });
      [['vMusik', 'volMusik', () => { A.musik = A.volMusik > 0; }], ['vEfek', 'volEfek', () => { A.bisu = A.volEfek === 0; }], ['vOrang', 'volSuara', () => {}]].forEach(([id, k, f]) => { $(id).oninput = () => { A.siap(); A[k] = $(id).value / 100; f(); UI.segarSuara(); }; $(id).onchange = () => { $(id).blur(); if (id === 'vEfek') A.pop(); }; });
      klik('bSim', h.simulasi); klik('bKeluar', h.keluar); klik('bKarakter', h.karakter); klik('bGame', h.game); klik('bNyala', h.nyala); klik('bJenis', h.jenis); klik('bTeman', () => NTB.teman.buka()); klik('bMisi', () => NTB.misi.buka()); klik('bMabar', () => NTB.mabar.buka()); klik('bGarasi', h.garasi); klik('bNgobrol', () => NTB.suaraDekat.buka()); klik('bMakan', h.makan); klik('bKlakson', h.klakson); klik('bLompat', h.lompat); klik('bIkut', h.ikut); klik('bFoto', () => NTB.foto.buka()); klik('bKamera', () => NTB.foto.buka()); klik('bLampion', () => NTB.lampion.buka()); klik('bSpanduk', () => NTB.spanduk.buka()); klik('bRoom', () => NTB.ronda.buka()); klik('bPulang', () => NTB.ronda.pulang()); $('bKamera').replaceChildren(NTB.gambar(13, 11, g => { const R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; R(0, 2, 13, 9, '#2a1420'); R(3, 0, 6, 3, '#2a1420'); R(1, 3, 11, 7, '#8d8798'); R(4, 4, 5, 5, '#2a1420'); R(5, 5, 3, 3, '#9fdcf5'); R(10, 4, 1, 1, '#ffe08a'); })); $('bEmote').replaceChildren(NTB.gambar(9, 9, g => g.drawImage(S.ikon('senyum') || S.ikon(S.emote[1]), 0, 0))); NTB.musikLokal.pasang();
      $('bSim').hidden = !NTB.config.tombolSimulasi;
      $('emote').replaceChildren(...S.emote.map((n, i) => { const b = document.createElement('button'), c = U.canvas(9, 9); c.getContext('2d').drawImage(S.ikon(n), 0, 0); b.className = 'btn'; b.title = n + ' (' + (i + 1) + ')'; b.setAttribute('aria-label', 'Emote ' + n); b.append(c); b.onclick = () => { b.blur(); h.emote(n); }; return b; }));
      klik('bChat', () => { if ($('chat').hidden) UI.chat.buka(!NTB.hp()); else UI.chat.tutup(); }); klik('bTutupChat', () => UI.chat.tutup());
      // Enter mengirim dan kursor tetap di kotak. Enter saat kosong: kembali berjalan, panel tetap terbuka.
      $('fChat').onsubmit = e => { e.preventDefault(); const t = U.bersihTeks($('iChat').value, 60); if (!t) { $('iChat').blur(); return; } if (h.chat(t)) { $('iChat').value = ''; UI.chat.keBawah(); } $('iChat').focus(); };
      $('chat').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); UI.chat.tutup(); } };
    },
    waktu(h) {
      const N = [['', 'Otomatis'], ['pagi', 'Pagi'], ['siang', 'Siang'], ['sore', 'Sore'], ['malam', 'Malam']]; $('waktu').hidden = !NTB.config.tombolWaktu;
      $('waktu').replaceChildren(...N.map(([v, n]) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', v === (h.nilai || '')); b.onclick = () => { b.blur(); A.klik(); h.pilih(v); UI.waktu({ ...h, nilai: v }); }; return b; }));
    },
    papan(sembunyi) { const b = $('bPapan'); b.textContent = sembunyi ? 'Tampilkan hitung mundur' : '\u2013'; b.className = 'btn mini' + (sembunyi ? ' tengah' : ''); b.setAttribute('aria-label', sembunyi ? 'Tampilkan hitung mundur' : 'Sembunyikan hitung mundur'); b.title = (sembunyi ? 'Tampilkan' : 'Sembunyikan') + ' hitung mundur (H)'; },
    gantiMusik() { A.siap(); A.musik = !A.musik; if (A.musik && !A.volMusik) A.volMusik = 0.5; UI.segarSuara(); },
    segarSuara() {
      A.terapkan(); if (!A.bisu && !A.volEfek) A.volEfek = 0.8;
      [['bMusik', 'musik', A.musik], ['bSuara', 'suara', A.musik || !A.bisu]].forEach(([id, n, on]) => { const c = U.canvas(11, 11), g = c.getContext('2d'); g.globalAlpha = on ? 1 : 0.45; g.drawImage(S.ikon(n), 1, 1); g.globalAlpha = 1; if (!on) { g.fillStyle = '#d8342b'; for (let i = 0; i < 11; i++) g.fillRect(i, i, 2, 1); } $(id).replaceChildren(c); });
      $('bMusik').title = (A.musik ? 'Matikan' : 'Nyalakan') + ' musik (N)'; $('bMusik').setAttribute('aria-label', A.musik ? 'Matikan musik' : 'Nyalakan musik');
      $('vMusik').value = A.musik ? A.volMusik * 100 : 0; $('vEfek').value = A.bisu ? 0 : A.volEfek * 100; $('vOrang').value = A.volSuara * 100; $('mMusik').textContent = A.musik ? 'Matikan' : 'Nyalakan'; $('mEfek').textContent = A.bisu ? 'Nyalakan' : 'Matikan';
    },
    /* Panel obrolan dengan riwayat. Isi pesan selalu dipasang lewat textContent, tidak pernah sebagai HTML. */
    chat: {
      baru: 0,
      buka(fokus) { $('chat').hidden = false; $('bChat').setAttribute('aria-expanded', true); $('petunjuk').hidden = true; UI.chat.baru = 0; UI.chat.lencana(); UI.chat.keBawah(); if (fokus) $('iChat').focus(); },
      tutup() { $('chat').hidden = true; $('bChat').setAttribute('aria-expanded', false); if (document.activeElement) document.activeElement.blur(); },
      keBawah() { $('logChat').scrollTop = 1e6; },
      lencana() { $('chatBaru').hidden = !UI.chat.baru; $('chatBaru').textContent = UI.chat.baru > 99 ? '99+' : UI.chat.baru; },
      kosong() { UI.chat.baru = 0; UI.chat.lencana(); const li = document.createElement('li'); li.className = 'sepi'; li.textContent = 'Belum ada obrolan. Sapa duluan, yuk!'; $('logChat').replaceChildren(li); UI.chat.tutup(); },
      tambah(m) {
        const L = $('logChat'), dekat = L.scrollHeight - L.scrollTop - L.clientHeight < 40, li = document.createElement('li'), j = document.createElement('time'), n = document.createElement('b'), s = document.createElement('span'), d = new Date(m.t);
        const sepi = L.querySelector('.sepi'); if (sepi) sepi.remove();
        j.textContent = [d.getHours(), d.getMinutes()].map(v => String(v).padStart(2, '0')).join('.'); n.textContent = m.aku ? m.nama + ' (kamu)' : m.nama + (m.bot ? ' (bot)' : ''); s.textContent = m.teks; li.dataset.k = m.kunci; li.dataset.dari = m.dari || ''; if (m.aku) li.className = 'aku';
        let h = 0; for (const c of m.nama) h = (h * 31 + c.charCodeAt(0)) >>> 0; if (!m.aku) n.style.color = ['#1f6b49', '#1f5a86', '#8a3468', '#8a431c', '#4c3390', '#7a4a2c'][h % 6];
        li.append(j, n, s); L.append(li); while (L.children.length > 100) L.firstChild.remove();
        if (dekat || m.aku) UI.chat.keBawah(); if ($('chat').hidden && !m.aku && !m.lama) { UI.chat.baru++; UI.chat.lencana(); }
      },
      hapusDari(id) { for (const li of [...$('logChat').children]) if (li.dataset.dari === id) li.remove(); },
      hapus(k) { for (const li of $('logChat').children) if (li.dataset.k === k) { li.remove(); return; } }
    },
    segar({ nama, look, stok }) { $('hNama').textContent = nama; $('hStok').textContent = stok; tampil($('potret'), look, 0, 0, -4); },
    online(teks, on) { if ($('hOnline').textContent !== teks) $('hOnline').textContent = teks; $('titik').className = on ? 'on' : ''; },
    simulasi(on) { $('bSim').textContent = on ? 'Hentikan simulasi' : 'Simulasi 2027'; },

    /* Mengembalikan {nama, look}, atau null kalau dibatalkan. */
    karakter(awal, wajib) {
      return new Promise(ok => {
        let look = S.rapikan(awal.look), tab = 0; $('iNama').value = awal.nama; $('bBatalK').hidden = !!wajib;
        const manusia = () => !look.jenis, bebas = () => !look.kostum;
        /* [kunci, judul, syarat tampil] */
        const TAB = [
          ['Wujud', [['jenis', 'Karakter'], ['kulit', 'Kulit', manusia], ['gaya', 'Rambut', manusia], ['wrambut', 'Warna rambut', manusia], ['muka', 'Ekspresi']]],
          ['Pakaian', [['topi', 'Topi', () => !S.BERTOPI.includes(look.kostum)], ['motif', 'Baju', bebas], ['baju', 'Warna baju', bebas], ['bawahan', 'Bawahan', bebas]]],
          ['Kostum khas', [['kostum', '']]]
        ];
        const isi = () => {
          const fokus = document.activeElement && document.activeElement.dataset.k;
          tampil($('cPra'), look, 1, 0, 0);
          $('tab').replaceChildren(...TAB.map(([n], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.k = 'tab' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === tab); b.onclick = () => { tab = i; A.klik(); isi(); }; return b; }));
          const baris = TAB[tab][1].filter(b => !b[2] || b[2]()).map(([k, judul]) => {
            const r = document.createElement('div'), l = document.createElement('span'), p = document.createElement('div'), besar = k === 'kostum' || k === 'jenis'; r.className = 'opsi' + (judul ? '' : ' penuh'); p.className = 'pil'; l.textContent = judul; p.setAttribute('role', 'group'); p.setAttribute('aria-label', judul || 'Kostum khas');
            P[k].forEach((v, i) => {
              const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k + i; b.setAttribute('aria-pressed', look[k] === i); const warna = v[0] === '#';
              b.setAttribute('aria-label', warna ? judul + ' ' + (i + 1) : v); if (!warna) b.title = v;
              if (warna) b.style.background = v;
              else {
                const c = U.canvas(26, k === 'kostum' ? 34 : 22), l2 = { ...look, [k]: i }; if (k === 'gaya') l2.topi = 0; if (k === 'jenis') { l2.topi = 0; l2.kostum = 0; } if (k === 'muka') { l2.topi = 0; if ([5, 6, 8].includes(l2.kostum)) l2.kostum = 0; }
                tampil(c, l2, 0, 0, k === 'motif' || k === 'bawahan' ? -11 : k === 'kostum' ? 0 : -2); b.className = 'gbr' + (besar ? ' nama-kartu' : '') + (k === 'kostum' ? ' tinggi' : ''); b.append(c); if (besar) { const s = document.createElement('span'); s.textContent = v; b.append(s); }
              }
              const kunci = k === 'kostum' && NTB.misi.terkunci(i) && NTB.misi.syarat(i);
              if (kunci) { b.classList.add('terkunci'); b.setAttribute('aria-label', v + ', terkunci. Misi: ' + kunci.teks); const s = document.createElement('span'); s.className = 'syarat'; s.textContent = 'Terkunci: ' + kunci.teks; b.append(s); }
              b.onclick = () => { if (kunci) { A.kena(); UI.toast('Selesaikan misi "' + kunci.teks + '" untuk membuka kostum ' + v + '.'); return; } look = { ...look, [k]: i }; A.klik(); isi(); }; p.append(b);
            });
            r.append(l, p); return r;
          });
          if (tab === 1 && look.kostum) { const n = document.createElement('p'); n.className = 'kecil'; n.textContent = 'Kostum ' + P.kostum[look.kostum] + ' sedang dipakai. Pilih "Tanpa kostum" di tab Kostum khas untuk mengatur baju sendiri.'; baris.unshift(n); }
          $('opsi').replaceChildren(...baris);
          if (fokus) { const f = $('mKarakter').querySelector(`[data-k="${fokus}"]`); if (f) f.focus(); }
        };
        const akhir = v => { tutup('mKarakter'); removeEventListener('keydown', esc); ok(v); };
        const esc = e => { if (e.key === 'Escape' && !wajib) akhir(null); }; addEventListener('keydown', esc);
        $('bAcak').onclick = () => { look = S.acak(); if (NTB.misi.terkunci(look.kostum)) look.kostum = 0; A.pop(); isi(); };
        $('bBatalK').onclick = () => akhir(null);
        $('bSimpan').onclick = () => { const nama = U.bersihTeks($('iNama').value, 14); if (nama && NTB.saring(nama) !== nama) { $('iNama').focus(); UI.toast('Nama itu mengandung kata kasar. Pilih nama lain, ya.'); return; } if (!nama) { $('iNama').focus(); UI.toast('Isi nama dulu, ya.'); return; } A.klik(); akhir({ nama, look }); };
        isi(); buka('mKarakter');
      });
    },

    /* Jendela mini game. hadiah(n) dipanggil otomatis begitu permainan selesai. */
    game: {
      aktif: null, k: {},
      buka(look, hadiah) {
        const G = UI.game; G.look = look; G.hadiah = hadiah; G.menu(); buka('mGame'); $('toast').classList.remove('on'); const m1 = $('slotGame').querySelector('button:not([disabled])'); if (m1) m1.focus();
        $('bTutupG').onclick = $('bBalik').onclick = () => { A.klik(); G.tutup(); }; $('bLagi').onclick = () => G.main(G.slot);
        const mx = e => { const r = $('cGame').getBoundingClientRect(); G.k.mx = (e.clientX - r.left) / r.width * $('cGame').width; G.k.my = (e.clientY - r.top) / r.height * $('cGame').height; if (e.type === 'pointerdown') G.k.tekan = true; }; 
        // Sentuh: jari boleh di mana saja di jendela, supaya tidak menutupi permainan. Game dengan `geser` mengikuti arah geseran.
        const L = $('mGame'); let jari = null, a0, b0; L.onpointerdown = e => { if (e.pointerType === 'mouse' || !G.aktif || e.target.closest('button')) return; e.preventDefault(); jari = e.pointerId; if (G.aktif.pos) { a0 = [e.clientX, e.clientY]; b0 = G.aktif.pos(); [G.k.mx, G.k.my] = b0; G.k.tekan = true; } else mx(e); };
        L.onpointermove = e => { if (e.pointerId !== jari || !G.aktif) return; if (G.aktif.pos) { const z = $('cGame').width / $('cGame').getBoundingClientRect().width * 1.3; G.k.mx = b0[0] + (e.clientX - a0[0]) * z; G.k.my = b0[1] + (e.clientY - a0[1]) * z; } else mx(e); };
        L.onpointerup = L.onpointercancel = e => { if (e.pointerId === jari) { jari = null; G.k.mx = null; } };
        const tikus = f => e => { if (e.pointerType === 'mouse') f(e); }; $('cGame').onpointermove = tikus(mx); $('cGame').onpointerdown = tikus(mx); $('cGame').onpointerleave = tikus(() => { G.k.mx = null; });
      },
      menu() {
        $('arena').hidden = $('hasil').hidden = true; $('slotGame').hidden = false; $('jG').textContent = 'Mini Game';
        $('slotGame').replaceChildren(...NTB.minigame.slot.map(s => {
          const d = document.createElement('div'), c = U.canvas(64, 32), g = c.getContext('2d'), h = document.createElement('h3'), p = document.createElement('p'), b = document.createElement('button');
          d.className = 'slot' + (s.siap ? '' : ' belum'); if (s.siap && s.kartu) s.kartu(g, UI.game.look);
          if (!s.siap) { g.fillStyle = '#55807f'; g.fillRect(24, 12, 16, 13); g.fillStyle = '#142a4d'; g.fillRect(31, 17, 2, 4); g.fillStyle = '#55807f'; g.fillRect(27, 6, 2, 6); g.fillRect(35, 6, 2, 6); g.fillRect(27, 5, 10, 2); }
          h.textContent = s.judul; p.textContent = s.ket; b.className = 'btn' + (s.siap ? ' merah' : ''); b.textContent = s.siap ? 'Main' : 'Segera hadir'; b.disabled = !s.siap; b.onclick = () => UI.game.main(s); const n = document.createElement('div'); n.className = 'tarif';
          if (s.poin) { const u = document.createElement('ul'), k = document.createElement('b'), m = document.createElement('span'); (s.nilai || []).forEach(v => { const li = document.createElement('li'); li.textContent = v; u.append(li); }); k.textContent = s.poin + ' poin = 1 petasan + 1 koin'; m.textContent = 'Maksimal ' + NTB.minigame.MAKS + ' petasan (' + s.poin * NTB.minigame.MAKS + ' poin)'; n.append(u, k, m); }
          d.append(c, h, p, n, b); return d;
        }));
      },
      main(s) {
        const G = UI.game; A.siap(); A.redamMusik(s.sunyi); G.slot = s; G.k = {}; $('slotGame').hidden = $('hasil').hidden = true; $('arena').hidden = false; $('jG').textContent = s.judul; $('ketGame').replaceChildren(...((NTB.hp() && s.kontrolHP) || s.kontrol || '').split(/(\[[^\]]+\])/).map(q => { if (q[0] !== '[') return q; const k = document.createElement('kbd'); k.textContent = q.slice(1, -1); return k; }), s.poin ? ' \u00b7 ' + s.poin + ' poin = 1 petasan' : ''); if (document.activeElement) document.activeElement.blur();
        const m = s.buat({ look: G.look, selesai: async r => {
          G.aktif = null; A.redamMusik(false); $('arena').hidden = true; $('hasil').hidden = false; $('hSkor').textContent = 'Skor kamu: ' + r.skor + ' poin' + (s.poin ? ' (' + s.poin + ' poin = 1 petasan, maksimal ' + NTB.minigame.MAKS + ')' : ''); $('hHadiah').textContent = r.hadiah ? '+' + r.hadiah + ' petasan, +' + r.hadiah + ' koin' : 'Belum dapat petasan'; NTB.misi.catat('game');
          // fokus ditunda supaya Spasi terakhir dari permainan tidak menekan tombol
          setTimeout(() => { if (!$('hasil').hidden) $('bBalik').focus(); }, 900); if (r.hadiah) { try { await G.hadiah(r.hadiah); } catch (e) { console.warn(e); $('hHadiah').textContent = 'Hadiah gagal disimpan. Cek koneksi internetmu.'; } }
        } });
        const c = $('cGame'); c.width = m.W; c.height = m.H; NTB.skalaArena(c, m.W, m.H, 90, 200); G.ctx = c.getContext('2d'); G.aktif = m;
      },
      langkah(dt) { const m = UI.game.aktif; if (!m) return; m.update(dt, UI.game.k); if (UI.game.aktif) m.gambar(UI.game.ctx); },
      tombol(e, turun) {
        if ($('mGame').hidden) return; const k = e.code, G = UI.game;
        if (turun && k === 'Escape') { G.tutup(); return; }
        if (!G.aktif) return;
        if (k === 'ArrowLeft' || k === 'KeyA') { G.k.kiri = turun; G.k.mx = null; e.preventDefault(); } if (k === 'ArrowRight' || k === 'KeyD') { G.k.kanan = turun; G.k.mx = null; e.preventDefault(); }
        if (k === 'ArrowUp' || k === 'KeyW') { G.k.atas = turun; G.k.mx = null; e.preventDefault(); } if (k === 'ArrowDown' || k === 'KeyS') { G.k.bawah = turun; G.k.mx = null; e.preventDefault(); }
        if (k === 'Space') { e.preventDefault(); if (turun && !e.repeat) G.k.tekan = true; }
      },
      tutup() { UI.game.aktif = null; A.redamMusik(false); tutup('mGame'); }
    }
  };
})();
