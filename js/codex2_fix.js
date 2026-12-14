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
  // 第1070〜1184回：実験・観察の 安全の 注意を 講義の さいごに 足す
  const SAFE = {
    F: '{火|ひ}や {熱|ねっ}する {実験|じっけん}は、かならず {先生|せんせい}と いっしょに。{保護|ほご}めがねを かけ、{熱|あつ}く なった {器具|きぐ}は さめるまで さわらない。',
    E: 'エタノールは {火|ひ}が つきやすい。{直接|ちょくせつ} {火|ひ}に かけず、{先生|せんせい}が 用意した お{湯|ゆ}で あたためる。{近|ちか}くに {火|ひ}を おかない。',
    C: '{薬品|やくひん}は {先生|せんせい}が {決|き}めた {量|りょう}と {道具|どうぐ}で {使|つか}う。{保護|ほご}めがねを かけ、まどを あけて {換気|かんき}する。{出|で}た {気体|きたい}を {直接|ちょくせつ} かがない。',
    D: 'でんちの ＋と − を {導線|どうせん}だけで つながない（ショート）。{配線|はいせん}は {電源|でんげん}を {切|き}って から。{電流|でんりゅう}は {器具|きぐ}の {決|き}まりより {大|おお}きく しない。{使|つか}わない ときは {切|き}る。',
    S: '{太陽|たいよう}を {直接|ちょくせつ} {見|み}ない。{虫|むし}めがねや レンズ、{望遠鏡|ぼうえんきょう}で {太陽|たいよう}を {見|み}ては いけない。{集|あつ}めた {光|ひかり}を {人|ひと}や もえやすい ものに {当|あ}てない。',
    A: '{空気|くうき}でっぽうは {人|ひと}に むけない。つつの {先|さき}を {顔|かお}に {近|ちか}づけない。',
    B: 'だ{液|えき}や ヨウ{素液|そえき}は {自分|じぶん}の ものだけを {使|つか}い、{先生|せんせい}の {指示|しじ}どおりに。{石灰水|せっかいすい}に {息|いき}を ふきこむ ときは、{先生|せんせい}が {決|き}めた {器具|きぐ}で、すいこまないように する。'
  };
  const SU = { 'r1-4': 'F', 'r2-4': 'F', 'r6-1': 'F', 'r6-2': 'FC', 'r6-5': 'F', 'r10-1': 'F', 'r10-3': 'FC', 'r10-6': 'F', 'r10-8': 'FE', 'r10-9': 'FC', 'r10-12': 'FC', 'r10-13': 'FC', 'r10-15': 'F', 'r4-6': 'E', 'r11-10': 'E',
    'r5-2': 'B', 'r5-3': 'B', 'r6-3': 'C', 'r10-17': 'C', 'r10-19': 'C', 'r10-20': 'CD', 'r12-5': 'C', 'r3-3': 'D', 'r3-4': 'D', 'r3-5': 'D', 'r9-8': 'D', 'r9-13': 'D',
    'r7-5': 'S', 'r7-8': 'S', 'r9-3': 'S', 'r11-1': 'S', 'r12-13': 'S', 'r12-15': 'S', 'r6-4': 'A' };
  Object.entries(SU).forEach(([id, k]) => { const u = UNITS[id]; if (!u || !Array.isArray(u.lecture)) return; u.lecture = [...u.lecture, '<b>⚠ {安全|あんぜん}の ために</b><br>' + [...k].map(c => '・' + SAFE[c]).join('<br>')]; });
  // 第1297〜1539回（英語）：① イギリス式の つづりも ○（metre・colour・analyse・defence など）
  //   ② 選択肢に 同じ 意味の 語が 2つ ならぶ 問題は 出さない（autumn と fall など）
  const UK = w => { const o = new Set(); const x = String(w);
    const ize = x.match(/^(.{3,})(iz|yz)(e|es|ed|ing|ation|ations|ational|er|ers)$/); if (ize && !/^(s|pr|se|capsiz)$/.test(ize[1])) o.add(ize[1] + (ize[2] === 'iz' ? 'is' : 'ys') + ize[3]);
    const OR = { color: 'colour', favor: 'favour', favorite: 'favourite', flavor: 'flavour', harbor: 'harbour', honor: 'honour', humor: 'humour', labor: 'labour', neighbor: 'neighbour', neighboring: 'neighbouring', neighborhood: 'neighbourhood', rigor: 'rigour', behavior: 'behaviour', vapor: 'vapour', rumor: 'rumour', meter: 'metre', centimeter: 'centimetre', kilometer: 'kilometre', millimeter: 'millimetre', liter: 'litre', theater: 'theatre', center: 'centre', fiber: 'fibre', defense: 'defence', offense: 'offence', license: 'licence', cozy: 'cosy', gray: 'grey', traveling: 'travelling', traveled: 'travelled', canceled: 'cancelled', jewelry: 'jewellery', program: 'programme', catalog: 'catalogue', dialog: 'dialogue', mold: 'mould', plow: 'plough', tire: 'tyre', pajamas: 'pyjamas', aluminum: 'aluminium' };
    const base = x.toLowerCase(); if (OR[base]) o.add(OR[base]); const m2 = base.match(/^(.+?)(s)$/); if (m2 && OR[m2[1]]) o.add(OR[m2[1]] + 's');
    return [...o]; };
  const SYN = [['autumn', 'fall'], ['house', 'home'], ['game', 'match'], ['holiday', 'vacation'], ['たぶん', 'ひょっとすると'], ['notice', 'realize'], ['recommend', 'suggest'], ['evidence', 'proof'], ['suitable', 'proper'], ['examine', 'inspect'], ['furthermore', 'moreover'], ['obscure', 'vague'], ['heighten', 'intensify'], ['mislay', 'misplace']];
  const opts = t => [...String(t).matchAll(/<b>\d<\/b>\s*([^<]*)/g)].map(m => m[1].replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\([ぁ-ん]+\)/g, '').trim().toLowerCase());
  const clash = q => { if (!q || !q.text) return false; const o = opts(q.text); return o.length > 1 && SYN.some(g => g.filter(w => o.includes(w)).length >= 2); };
  /* 第1211〜1541回：答えが 2つ 成り立つ 英語の 問題・品詞が 見出しと ちがう 語は 出さない */
  const DROP = { 'x3e-e1': /pink/i, 'x3e-26': /月曜日/, 'x3e-9': /swimming/i, 'x3j-3': /Do they play tennis/i, 'x3j-16': /good \(\s*\) math/i, 'x3k5-1': /Let.s go swimming/i, 'x3k5-2': /Does your father cook/i, 'x3k5-3': /Toast and milk/i,
    'x3j2-3': /I will|I won.t/i, 'x3j2-8': /\bstop/i, 'x3j2-13': /sent an e-mail/i, 'x3j2-14': /looks \(\s*\) his father/i, 'x3k4-3': /May I help you/i, 'x3k3-1': /summer festival every year/i, 'x3k3-2': /one of the \(\s*\) players/i, 'x3k3-3': /Shall I carry your bag/i,
    'x3i-2': /turn \(\s*\) the TV/i, 'x3i-3': /late \(\s*\) school/i, 'x3i-5': /What.s wrong/i, 'x3kp2-1': /washing all the dishes/i, 'x3kp2-2': /ready to order/i, 'x3p2-1': /locate/i, 'x3g2-48': /dispose/i,
    'x3p2-6': /solar/i, 'x3g2-5': /immune/i, 'x3g2-13': /wireless/i, 'x3g2-112': /lunar/i, 'x3g2-125': /polar/i };
  const clashU = (id, q) => clash(q) || (!!q && !!DROP[id] && DROP[id].test(q.text + ' ' + (q.key || '') + ' ' + JSON.stringify(q.answer)));
  Object.keys(UNITS).filter(id => /^x3/.test(id)).forEach(id => { const U = UNITS[id]; if (!U || typeof U.make !== 'function') return; const mk = U.make;
    U.make = (...a) => { let r = mk(...a); if (!Array.isArray(r)) return r; const fix = q => q && q.latin && q.answer && q.answer.length === 1 ? (() => { const v = UK(q.answer[0]); return v.length ? { ...q, alts: [...new Set([...(q.alts || []), ...v])] } : q; })() : q;
      if (r.some(q => clashU(id, q))) { const keep = r.filter(q => !clashU(id, q)), seen = new Set(keep.map(q => q && q.key)); for (let i = 0; i < 8 && keep.length < r.length; i++) for (const q of mk(...a)) if (keep.length < r.length && q && !clashU(id, q) && !seen.has(q.key)) { seen.add(q.key); keep.push(q); } r = keep.length >= r.length ? keep : r.map(q => clashU(id, q) ? null : q).filter(Boolean).concat(keep.slice(r.length)); }
      const dd = q => q && /\.\./.test(JSON.stringify(q.answer) + q.text) ? { ...q, text: q.text.replace(/\.\./g, '.'), answer: q.answer.map(x => typeof x === 'string' ? x.replace(/\.\./g, '.') : x), alts: q.alts && q.alts.map(x => String(x).replace(/\.\./g, '.')) } : q;   /* 第1227回：P.E.. の 点の 二重 */
      return r.map(q => fix(dd(q))); }; });
})();
