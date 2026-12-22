// 元の 文の 読みを なおす（2026年12月12日・v627点検）。
// 画面に 出す ときは furigana.js の render で なおって いたが、元の 文（点検用の 書き出し など）には まちがいが 残って いた。
// 全単元の 講義・問題文・解き方・選択肢に、Furigana.fixYomi（分＝ふん/ぷん、1人＝ひとり・2人＝ふたり など）を かける。
(() => {
  const f = Furigana.fixYomi;
  const deep = x => typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map(deep) : x;
  Object.values(UNITS).forEach(U => {
    if (!U) return;
    // 講義は、はじめて 使う ときに 作る。ここで 全部 読むと、全単元の 講義を 作って しまい、開くのに 約15秒 かかって いた（2026年12月22日・v=693）
    const d = Object.getOwnPropertyDescriptor(U, 'lecture');
    if (d && d.get) {
      let made = false, out; const put = v => Object.defineProperty(U, 'lecture', { value: v, writable: true, configurable: true, enumerable: true });
      Object.defineProperty(U, 'lecture', { configurable: true, enumerable: true, set: put, get() { if (!made) { const v = d.get.call(U); out = Array.isArray(v) ? deep(v) : v; made = true; } return out; } });
    } else if (Array.isArray(U.lecture)) U.lecture = deep(U.lecture);
    if (typeof U.make !== 'function') return;
    const mk = U.make;
    U.make = (...a) => {
      const r = mk(...a);
      if (!Array.isArray(r)) return r;
      return r.map(q => {
        if (!q || typeof q !== 'object') return q;
        const o = { ...q };
        if (typeof o.text === 'string') o.text = f(o.text);
        if (Array.isArray(o.steps)) o.steps = deep(o.steps);
        // 選択肢と 答えは 同じ 文字で ないと 正解に ならないので、両方に かける
        if (Array.isArray(o.choices)) { o.choices = deep(o.choices); o.answer = deep(o.answer); }
        return o;
      });
    };
  });
})();
