/* Penyaring kata kasar untuk chat dan nama. Tambah atau kurangi kata di daftar ini sesuai kebutuhan.
   Dicocokkan per kata utuh, jadi "asuransi" tidak kena gara-gara "asu". */
(function () {
  const KATA = 'anjing anjg ajg anjay bangsat bgst bajingan kontol kntl memek mmk ngentot ngntot ngewe entot jancok jancuk cok asu goblok gblk tolol idiot pepek pukimak kimak perek lonte pelacur bencong tai taik kampret keparat jembut titit itil silit fuck fucking shit bitch asshole dick pussy cunt nigger nigga faggot'.split(' ');
  const GANTI = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i' }, rapat = s => s.replace(/(.)\1+/g, '$1'), daftar = new Set(KATA.map(rapat));
  const inti = k => rapat([...k.toLowerCase()].map(c => GANTI[c] || c).join('').replace(/[^a-z]/g, ''));
  const kasar = k => { const s = inti(k); return s.length > 1 && (daftar.has(s) || daftar.has(s.replace(/(nya|lu|mu|lo|ku)$/, ''))); };
  NTB.saring = t => {
    const kata = String(t).split(/(\s+)/), hasil = kata.map(k => /\d/.test(k) && !/[a-z]/i.test(k) ? k : kasar(k) ? '*'.repeat(Math.min(6, k.length)) : k);
    // huruf yang dieja terpisah: "a s u"
    return hasil.join('').replace(/(?:^|(?<=\s))(?:[a-z]\s+){2,}[a-z](?=\s|$)/gi, m => daftar.has(rapat(m.replace(/\s/g, '').toLowerCase())) ? '***' : m);
  };
})();
