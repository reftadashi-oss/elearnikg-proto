// 1回の 中で 同じ 問題（同じ key）が 2回 出ないように する（Claude の 全問点検 4年・2026-12-10）。
// 重なりが ない 単元では 何も しない。重なった ときだけ、もう一度 問題を 作って、まだ 出て いない ものと 入れかえる。
// 2026-12-12（点検 第196回）：key が ちがっても、ふりがな・空白・えらびを のぞいた 問題文が 同じなら 重なりと みなす（図の ある 問題は のぞく）
(() => {
  const norm = q => { const t = String(q.text || ''); if (/<svg|<img|<canvas/.test(t)) return null; return t.split('<span class="ch">')[0].replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\(([ぁ-ゖー]+)\)/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ''); };
  const ids = q => { const n = norm(q); return n ? ['k:' + q.key, 't:' + n] : ['k:' + q.key]; };
  Object.values(UNITS).forEach(U => {
    if (!U || typeof U.make !== 'function') return;
    const mk = U.make;
    U.make = (...a) => {
      const r = mk(...a);
      if (!Array.isArray(r)) return r;
      const seen = new Set(), dupAt = [];
      r.forEach((q, i) => { if (!q || q.key == null) return; const d = ids(q); if (d.some(x => seen.has(x))) dupAt.push(i); else d.forEach(x => seen.add(x)); });
      if (!dupAt.length) return r;
      for (let t = 0; t < 8 && dupAt.length; t++) {
        let more; try { more = mk(...a); } catch (e) { break; }
        for (const q of more || []) { if (!dupAt.length) break; if (q && q.key != null) { const d = ids(q); if (!d.some(x => seen.has(x))) { d.forEach(x => seen.add(x)); r[dupAt.shift()] = q; } } }
      }
      return r;
    };
  });
})();
