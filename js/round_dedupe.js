// 1回の 中で 同じ 問題（同じ key）が 2回 出ないように する（Claude の 全問点検 4年・2026-12-10）。
// 重なりが ない 単元では 何も しない。重なった ときだけ、もう一度 問題を 作って、まだ 出て いない ものと 入れかえる。
(() => {
  Object.values(UNITS).forEach(U => {
    if (!U || typeof U.make !== 'function') return;
    const mk = U.make;
    U.make = (...a) => {
      const r = mk(...a);
      if (!Array.isArray(r)) return r;
      const seen = new Set(), dupAt = [];
      r.forEach((q, i) => { if (!q || q.key == null) return; if (seen.has(q.key)) dupAt.push(i); else seen.add(q.key); });
      if (!dupAt.length) return r;
      for (let t = 0; t < 8 && dupAt.length; t++) {
        let more; try { more = mk(...a); } catch (e) { break; }
        for (const q of more || []) { if (!dupAt.length) break; if (q && q.key != null && !seen.has(q.key)) { seen.add(q.key); r[dupAt.shift()] = q; } }
      }
      return r;
    };
  });
})();
