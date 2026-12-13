// 2026-12-13 Codex 2周目 第541〜750回の 指摘への 手直し（問題を 作った あとに 少し 直す）
(() => {
  const wrap = (id, f) => { const U = UNITS[id]; if (!U || typeof U.make !== 'function') return; const mk = U.make; U.make = (...a) => { const r = mk(...a); return Array.isArray(r) ? f(r, mk, a) : r; }; };
  // 第564・569・575・579・644回：分数の 答え方の 決まりを 問題文に 書く（同じ 大きさの 別の 分数は ×に なるので）
  const COND = { 'm8-2': '（{分母|ぶんぼ}は そのまま）', 'm9-2': '（{分母|ぶんぼ}は {問題|もんだい}と {同|おな}じ）', 'm10-3': '（{約分|やくぶん}した {分数|ぶんすう}で）', 'm10-b42': '（{約分|やくぶん}した {分数|ぶんすう}で）', 'm14-6': '（{約分|やくぶん}した {分数|ぶんすう}で）' };
  Object.entries(COND).forEach(([id, c]) => wrap(id, r => r.map(q => q && q.boxes && q.boxes.join().includes('分母') && !/約分|分母は/.test(q.text) ? { ...q, text: q.text + c } : q)));
  // 第679・680回：人を 入れかえただけ（8日と 24日）や、表の あり・なしだけが ちがう 同じ 問題は、1回に 1つだけ
  const same = { 'm17-9': q => String(q.text).replace(/<[^>]+>/g, '').match(/\d+/g)?.map(Number).sort((a, b) => a - b).join(',') + '#' + q.answer, 'm17-b16': q => String(q.text).replace(/<table[\s\S]*?<\/table>|<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>|\{([^|}]*)\|[^}]*\}|\s/g, '$1').replace(/対戦表.*?(。|$)/, '') + '#' + q.answer };
  Object.entries(same).forEach(([id, sig]) => wrap(id, (r, mk, a) => {
    const seen = new Set(), out = [];
    const push = q => { const s = sig(q); if (seen.has(s)) return false; seen.add(s); out.push(q); return true; };
    r.forEach(q => { if (!q) return; push(q); });
    for (let t = 0; t < 10 && out.length < r.length; t++) { let more; try { more = mk(...a); } catch (e) { break; } for (const q of more || []) { if (out.length >= r.length) break; if (q) push(q); } }
    while (out.length < r.length) out.push(r[out.length]);
    return out;
  }));
  // 第735・736回：図の ない 問題で「長方形」「ひし形」「二等辺三角形」と だけ 書くと、正方形・正三角形も ふくまれて しまう
  const NOT = [['長方形', 'ちょうほうけい', '{正方形|せいほうけい}では ない'], ['ひし形', 'ひしがた', '{正方形|せいほうけい}では ない'], ['二等辺三角形', 'にとうへんさんかくけい', '{正三角形|せいさんかくけい}では ない']];
  ['m18-b13', 'm18-b40'].forEach(id => wrap(id, r => r.map(q => {
    if (!q || /<svg|<img/.test(q.text)) return q;
    let t = q.text;
    NOT.forEach(([k, y, c]) => { t = t.replace(new RegExp(`(^|[^正])(${k}(?:\\(${y}\\))?|\\{${k}\\|${y}\\})(の |は )`), `$1$2（${c}）$3`); });
    return t === q.text ? q : { ...q, text: t };
  })));
  // 第655回：確率の 問題に、同じように おこる ための 条件を 書く
  wrap('m14-10', r => r.map(q => !q || /まぜて|同じように/.test(q.text) ? q : { ...q, text: q.text.replace(/(玉[^。]*?1こ とる)/, '$1（よく まぜて、{見|み}ないで とる）').replace(/(コインを[^。]*?(投|な)げて)/, '$1（{表|おもて}と {裏|うら}は {同|おな}じように {出|で}る）') }));
  // 第803〜805・815・824・828回：同じ 値の 別の 書き方は ×に なるので、答え方を 問題文に 書く
  const C2 = { 'oj1-4': '（√ の 中を できるだけ 小さく）', 'oj1-5': '（√ の 中を できるだけ 小さく、約分 できる ときは 約分）', 'oj1-6': '（√ の 中を できるだけ 小さく）', 'oj3-3': '（ア ＝ −b、イ ＝ b² − 4ac、ウ ＝ 2a を そのまま 入れる）', 'oj5-3': '（いちばん かんたんな 整数の 比で）', 'oj7-2': '（√ の 中を できるだけ 小さく）' };
  Object.entries(C2).forEach(([id, c]) => wrap(id, r => r.map(q => !q || (q.boxes || []).length < 2 || /できるだけ 小さく|かんたんな 整数|そのまま 入れる/.test(q.text) ? q : { ...q, text: q.text.replace(/(<br><span class="ch">|$)/, c + '$1') })));
})();
