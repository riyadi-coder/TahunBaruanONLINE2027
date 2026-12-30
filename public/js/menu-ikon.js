/* Menu ringkas di desktop: tiap ikon membuka satu laci kecil, dan hanya satu yang terbuka. Di HP isinya tampil di jendela Menu (hp.js). */
(function () {
  const $ = id => document.getElementById(id), W = { '#': '#1b1220', m: '#d8342b', k: '#f4b62c', c: '#fff6e4', b: '#2f7fb8', h: '#3f9c6d', a: '#8d8798', o: '#e0a070', t: '#7a4a2a' };
  const IKON = {
    gTeman: ['................', '..####..........', '.#tttt#..####...', '.#oooo#.#tttt#..', '.#o#o##.#oooo#..', '.#oooo#.#o#o##..', '..####..#oooo#..', '.######..####...', '#mmmmmm######...', '#mmmmmm#bbbbb#..', '#mommom#bbbbbb#.', '#mommom#obbobb#.', '.#mmmm##obbobb#.', '.#aaaa#.#bbbb#..', '.##..##.#aaaa#..', '........##..##..'],
    gMisi: ['.......##.......', '......#kk#......', '......#kk#......', '.....#kkkk#.....', '.....#kckk#.....', '######kckk######', '#kkkkkckkkkkkkk#', '.#kkcckkkkkkkk#.', '..#kkkkkkkkkk#..', '...#kkkkkkkk#...', '...#kkkkkkkk#...', '..#kkkkkkkkkk#..', '..#kkkk##kkkk#..', '.#kkk##..##kkk#.', '.#k##......##k#.', '.##..........##.'],
    gKreasi: ['................', '................', '.....#####......', '....#aaaaa#.....', '.#############..', '#mmmmmmmmmmmmm#.', '#mkmm####mmccm#.', '#mmm#bbbb#mmmm#.', '#ccc#bcbb#cccc#.', '#ccc#bbbb#cccc#.', '#ccc#bbbb#cccc#.', '#cccc####ccccc#.', '#aaaaaaaaaaaaa#.', '.#############..', '................', '................'],
    gSuara: ['................', '......##........', '.....#k#....##..', '....#kk#...#..#.', '.####kk#.#....#.', '#kkkkkk#..#....#', '#kkkkkk#..#.#..#', '#kkkkkk#...#.#.#', '#kkkkkk#...#.#.#', '#kkkkkk#..#.#..#', '#tttkkk#..#....#', '.####tk#.#....#.', '....#tk#...#..#.', '.....#t#....##..', '......##........', '................'],
    gSkor: ['................', '...##########...', '.###kkkkkkkk###.', '#..#kckkkkkk#..#', '#..#kckkkkkk#..#', '#..#kckkkkkk#..#', '.#.#kckkkkkk#.#.', '..##kkkkkkkk##..', '....#kkkkkk#....', '.....##kk##.....', '.......kk.......', '......#kk#......', '.....######.....', '....#tttttt#....', '....########....', '................'],
    gAtur: ['................', '......####......', '..##..#aa#..##..', '.#aa###aa###aa#.', '.#aaaaaaaaaaaa#.', '..#aaaa##aaaa#..', '..#aa##..##aa#..', '###aa#....#aa###', '#aaa#......#aaa#', '###aa#....#aa###', '..#aa##..##aa#..', '..#aaaa##aaaa#..', '.#aaaaaaaaaaaa#.', '.#aa###aa###aa#.', '..##..#aa#..##..', '......####......']
  };
  for (const id in IKON) $(id).append(NTB.gambar(16, 16, g => IKON[id].forEach((s, y) => [...s].forEach((z, x) => { if (W[z]) { g.fillStyle = W[z]; g.fillRect(x, y, 1, 1); } }))));
  const T = [...document.querySelectorAll('.tombol-laci')], buka = b => T.forEach(q => { const v = q === b; q.parentNode.classList.toggle('buka', v); q.setAttribute('aria-expanded', v); }), terbuka = () => T.find(b => b.getAttribute('aria-expanded') === 'true');
  T.forEach(b => { b.onclick = () => { NTB.audio.siap(); NTB.audio.klik(); buka(terbuka() === b ? null : b); b.blur(); }; });
  // memilih menu menutup laci; pengaturan waktu, cuaca, dan volume tetap terbuka supaya bisa dicoba-coba
  document.addEventListener('click', e => { if (e.target.closest('#menu .laci button,#bKeluar,#bSim,#bKado')) buka(null); });
  addEventListener('pointerdown', e => { if (terbuka() && !(e.target.closest && e.target.closest('.grup'))) buka(null); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' || (terbuka() && /^Key[A-Z]$/.test(e.code) && !/^Key[WASD]$/.test(e.code))) buka(null); });
  $('gSkor').onclick = () => { $('gSkor').blur(); buka(null); $('bSkor').click(); };
  new MutationObserver(() => $('gSkor').setAttribute('aria-expanded', $('bSkor').getAttribute('aria-expanded'))).observe($('bSkor'), { attributes: true, attributeFilter: ['aria-expanded'] });
  /* angka pemberitahuan di dalam laci dijumlahkan ke ikonnya */
  T.forEach(b => {
    const D = [...b.parentNode.querySelectorAll('.lencana')]; if (!D.length) return; const L = NTB.E('b.lencana'); L.hidden = true; b.append(L);
    const f = () => { const A = D.filter(d => !d.hidden), n = A.reduce((s, d) => s + (parseInt(d.textContent) || 0), 0); L.hidden = !A.length; L.textContent = n || '!'; }; D.forEach(d => new MutationObserver(f).observe(d, { attributes: true, childList: true, characterData: true, subtree: true })); f();
  });
})();
