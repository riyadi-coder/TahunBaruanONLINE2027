/* Basis data mini untuk mode lokal. Bentuknya pohon bercabang, disimpan di
   localStorage, dan tersambung antar-tab. Fitur teman dan mabar memakai kontrak yang sama di dua mode:
     baca(jalur)  ubah({jalur: nilai|null})  dengar(jalur, f) -> berhenti  klaim(jalur, nilai) -> berhasil?
     cari(jalur, anak, nilai)  saatPutus(jalur)  batalPutus(jalur)  tutup() */
(function () {
  const S = NTB.util.store;
  class DataLokal {
    constructor() {
      this.memori = {}; this.pendengar = new Set(); this.putus = new Set();
      if ('BroadcastChannel' in window) { this.ch = new BroadcastChannel('ntb-db'); this.ch.onmessage = () => this.kabari(); }
      this.pergi = () => { if (this.putus.size) this.tulis(Object.fromEntries([...this.putus].map(j => [j, null]))); }; addEventListener('pagehide', this.pergi);
    }
    pohon() { return S.get('db', null) || this.memori; }
    ambil(p, j) { return j.split('/').reduce((a, k) => (a == null ? null : a[k] ?? null), p); }
    tulis(u) {
      const p = this.pohon();
      for (const j in u) {
        const k = j.split('/'), akhir = k.pop(), jejak = []; let a = p;
        for (const q of k) { jejak.push([a, q]); a = a[q] && typeof a[q] === 'object' ? a[q] : (a[q] = {}); }
        if (u[j] === null) delete a[akhir]; else a[akhir] = JSON.parse(JSON.stringify(u[j]));
        for (const [x, q] of jejak.reverse()) if (!Object.keys(x[q]).length) delete x[q];
      }
      this.memori = p; S.set('db', p); this.kabari(); if (this.ch) this.ch.postMessage(1);
    }
    kabari() { const p = this.pohon(); for (const d of [...this.pendengar]) { const v = this.ambil(p, d.j), s = JSON.stringify(v); if (s !== d.lalu) { d.lalu = s; d.f(v); } } }
    async baca(j) { return this.ambil(this.pohon(), j); }
    async ubah(u) { this.tulis(u); }
    dengar(j, f) { const d = { j, f, lalu: undefined }; this.pendengar.add(d); const v = this.ambil(this.pohon(), j); d.lalu = JSON.stringify(v); f(v); return () => this.pendengar.delete(d); }
    async klaim(j, v) { if (this.ambil(this.pohon(), j) != null) return false; this.tulis({ [j]: v }); return true; }
    async cari(j, anak, v) { const o = this.ambil(this.pohon(), j) || {}; return Object.fromEntries(Object.entries(o).filter(([, q]) => q[anak] === v).slice(0, 10)); }
    saatPutus(j) { this.putus.add(j); }
    batalPutus(j) { this.putus.delete(j); }
    tutup() { this.pergi(); this.putus.clear(); this.pendengar.clear(); removeEventListener('pagehide', this.pergi); if (this.ch) this.ch.close(); }
  }
  NTB.DataLokal = DataLokal;
})();
