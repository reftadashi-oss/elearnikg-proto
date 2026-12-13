// 教科書（啓林館 わくわく算数 R6）と くらべて 足りなかった 単元を 足す（2026年12月4日・ユーザー 決定）。
//   1年「おなじ かずずつ」（2月）→ m4-k1（⑨ かけ算の さいしょ）
//   1年「かたちづくり」（11月）→ m18-k2（「かたちを かぞえる」の うしろ）
//   3年「間の数」（12月）→ m17-k3（植木算の 前。発展では ない ＝ app.js の isAdv に あたらない id）
//   3年「計算のじゅんじょ」（結合法則）・「式と計算」（分配法則）（11月）→ m11-k4（「□を つかった 式」の うしろ）
//   小単元まで くらべて 足りなかった 9つ → k5〜k13（下の 説明）
// id は 足す 順に かえない（記録が 単元の id で のこる ため）。新しく 足す ときは k4, k5 … と つづける。
// 問題は プログラムが 作り、答えも プログラムが 計算する。教科書の 文や 問題は 写して いない。文は Claude の 案（仮。先生が 確かめる）。
(() => {
  const M = SUBJECTS.find(s => s.id === 'math'); if (!M) return;
  const pick = a => a[rand(0, a.length - 1)];
  const retry = g => () => { for (let i = 0; i < 2000; i++) { const x = g(); if (x) return x; } return null; };
  const f = s => String(s).replace(/([一-鿿々]+)\(([ぁ-ゖー]+)\)/g, '{$1|$2}');
  const wp = s => `<span class="wp">${s}</span>`;
  const big = s => `<span class="big">${s}</span>`;
  const q = (text, ans, key) => ({ key: key || text, text: f(text), boxes: [''], answer: [ans] });
  const ENTER = 'こたえを テンキーで いれて、Enterを おそう。';
  const ten = gen => () => {
    let arr = [];
    for (let t = 0; t < 40; t++) {
      const m = new Map();
      for (let i = 0; i < 400 && m.size < 30; i++) { const x = gen(); if (x && !m.has(x.key)) m.set(x.key, x); }
      const base = shuffle([...m.values()]);
      arr = base.slice(0, 10); for (let i = 0; arr.length < 10; i++) arr.push(base[i % base.length]);
      arr = shuffle(arr);
      const cnt = {}; arr.forEach(x => { const k = x.answer.join('/'); cnt[k] = (cnt[k] || 0) + 1; });
      if (Math.max(...Object.values(cnt)) <= 6) return arr;
    }
    return arr;
  };
  // id を じかに きめて 足す。after＝この 単元の うしろ（null＝シリーズの さいしょ）
  const add = (sid, id, after, grade, name, gen, ...lecture) => {
    const se = M.series.find(x => x.id === sid); if (!se || UNITS[id]) return;
    const at = after === null ? 0 : (se.units.indexOf(after) + 1 || se.units.length);
    UNITS[id] = { id, subject: 'math', series: sid, name: f(name), col: se.units[0] && UNITS[se.units[0]] ? UNITS[se.units[0]].col : '', pass: 0.8, make: ten(gen), lecture: lecture.map(f), grade };
    se.units.splice(at, 0, id);
  };
  const SVG = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" style="display:block;margin:0 auto 6px;max-width:100%">${body}</svg>`;

  // ---------- 1年「おなじ かずずつ」 ----------
  const KUDA = [['りんご', '#e74c3c'], ['みかん', '#f39c12'], ['いちご', '#c0392b'], ['あめ', '#3498db']];
  // さら n まいに k こずつ（k＝0 の ときは ぜんぶを したに ならべる）
  const sara = (n, k, col) => {
    const W = 70, H = 56, w = n * (W + 8) + 8;
    let s = '';
    for (let i = 0; i < n; i++) {
      const x0 = 8 + i * (W + 8);
      s += `<ellipse cx="${x0 + W / 2}" cy="${H - 12}" rx="${W / 2}" ry="10" fill="#eee" stroke="#999"/>`;
      for (let j = 0; j < k; j++) { const cx = x0 + 12 + (j % 3) * 23, cy = H - 18 - Math.floor(j / 3) * 18; s += `<circle cx="${cx}" cy="${cy}" r="8" fill="${col}" stroke="#333" stroke-width="1"/>`; }
    }
    return SVG(w, H + 4, s);
  };
  const tsubu = (N, col) => {   // N こを 5こずつの まとまりで ならべる
    let s = ''; for (let i = 0; i < N; i++) s += `<circle cx="${14 + i * 20 + Math.floor(i / 5) * 8}" cy="16" r="8" fill="${col}" stroke="#333" stroke-width="1"/>`;
    return SVG(20 + N * 20 + Math.floor((N - 1) / 5) * 8, 32, s);
  };
  add('m4', 'm4-k1', null, 1, 'おなじ かずずつ', retry(() => {
    const [t, col] = pick(KUDA), n = rand(2, 5), k = rand(2, 5);
    return pick([
      () => q(`${sara(n, k, col)}${t}が ${n}さらに ${k}こずつ。ぜんぶで なんこ？`, n * k, `a${n}.${k}`),
      () => { const step = pick([2, 2, 5, 10]), st = step * rand(1, step === 10 ? 3 : 4), seq = [0, 1, 2, 3, 4].map(i => st + i * step), h = rand(1, 4); return q(`${step}ずつ かぞえます。□に はいる かずは？<br>${big(seq.map((v, i) => i === h ? '□' : v).join('、'))}`, seq[h], `b${step}.${st}.${h}`); },
      () => n * k <= 15 ? q(`${tsubu(n * k, col)}${t}が ${n * k}こ あります。${n}にんで おなじ かずずつ わけると、1にん なんこ？`, k, `c${n}.${k}`) : null,
      () => n * k <= 15 ? q(`${tsubu(n * k, col)}${t}が ${n * k}こ あります。${k}こずつ ふくろに いれると、ふくろは いくつ できる？`, n, `d${n}.${k}`) : null,
    ])();
  }), `おなじ かずずつ ある ときは、${big('2、4、6、8')}のように まとめて かぞえると はやいよ。`, `${big('5、10、15')}（5ずつ）や ${big('10、20、30')}（10ずつ）も つかおう。<br>わける ときは、1こずつ じゅんばんに くばって みよう。`, ENTER);

  // ---------- 1年「かたちづくり」 ----------
  // いた（ちょっかくの さんかく）：ますを ななめに 半分。S＝ます まるごと（いた 2まい）、ll/lr/ul/ur＝半分（1まい）
  const C = 34;
  const tri = (x, y, t) => {
    const X = 10 + x * C, Y = 10 + y * C, TL = [X, Y], TR = [X + C, Y], BL = [X, Y + C], BR = [X + C, Y + C];
    const P = { S: [TL, TR, BR, BL], ll: [TL, BL, BR], lr: [TR, BR, BL], ul: [TL, TR, BL], ur: [TL, TR, BR] }[t];
    return P.map(p => p.join(',')).join(' ');
  };
  const nTiles = sh => sh.reduce((a, [, , t]) => a + (t === 'S' ? 2 : 1), 0);
  const stair = n => { const o = []; for (let y = 0; y < n; y++) for (let x = 0; x <= y; x++) o.push([x, y, x === y ? 'll' : 'S']); return o; };
  const SHAPES = [
    [[0, 0, 'S']],                                                   // しかく
    stair(2), stair(3),                                              // 大きい さんかく
    [[0, 0, 'S'], [1, 0, 'S']],                                      // ながしかく
    [[0, 1, 'S'], [1, 1, 'S'], [0, 0, 'lr'], [1, 0, 'll']],          // いえ
    [[0, 0, 'S'], [1, 0, 'S'], [0, 1, 'S'], [1, 1, 'S']],            // 大きい しかく
    [[0, 0, 'lr'], [1, 0, 'S'], [2, 0, 'ul']],                       // ななめの しかく
    [[0, 0, 'lr'], [1, 0, 'll']],                                    // やまの かたち
    [[1, 0, 'lr'], [2, 0, 'll'], [1, 1, 'S'], [2, 1, 'S'], [0, 1, 'ur'], [3, 1, 'ul']],   // ふね
    [[0, 0, 'S'], [1, 0, 'S'], [2, 0, 'S'], [1, 1, 'S']],            // T の かたち
    [[0, 1, 'S'], [1, 1, 'S'], [1, 0, 'S'], [2, 0, 'll'], [0, 2, 'ur']],
    [[1, 0, 'lr'], [2, 0, 'll'], [1, 1, 'ur'], [2, 1, 'ul']],        // ひしがた
  ];
  const katachi = (sh, lines) => {
    const w = Math.max(...sh.map(([x]) => x)) + 1, h = Math.max(...sh.map(([, y]) => y)) + 1;
    let g = ''; for (let x = 0; x <= w; x++) g += `<line x1="${10 + x * C}" y1="10" x2="${10 + x * C}" y2="${10 + h * C}" stroke="#ccc" stroke-dasharray="2,3"/>`;
    for (let y = 0; y <= h; y++) g += `<line x1="10" y1="${10 + y * C}" x2="${10 + w * C}" y2="${10 + y * C}" stroke="#ccc" stroke-dasharray="2,3"/>`;
    const fill = sh.map(([x, y, t]) => `<polygon points="${tri(x, y, t)}" fill="#f6d0c8" stroke="#f6d0c8" stroke-width="1.5"/>`).join('');
    const ln = lines ? sh.flatMap(([x, y, t]) => t === 'S' ? [[x, y, 'll'], [x, y, 'ur']] : [[x, y, t]]).map(([x, y, t]) => `<polygon points="${tri(x, y, t)}" fill="none" stroke="#c0392b" stroke-width="1.5"/>`).join('') : '';
    return SVG(20 + w * C, 20 + h * C, g + fill + ln);
  };
  const ITA = `<svg viewBox="0 0 40 40" width="34" style="vertical-align:middle"><polygon points="4,4 4,36 36,36" fill="#f6d0c8" stroke="#c0392b" stroke-width="2"/></svg>`;
  // ぼうで つくった しかく（よこ w × たて h）
  const bou = (w, h) => {
    const B = 40, m = 12; let s = '';
    const stick = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8e5a2b" stroke-width="5" stroke-linecap="round"/>`;
    for (let y = 0; y <= h; y++) for (let x = 0; x < w; x++) s += stick(m + x * B + 5, m + y * B, m + (x + 1) * B - 5, m + y * B);
    for (let x = 0; x <= w; x++) for (let y = 0; y < h; y++) s += stick(m + x * B, m + y * B + 5, m + x * B, m + (y + 1) * B - 5);
    return SVG(2 * m + w * B, 2 * m + h * B, s);
  };
  add('m18', 'm18-k2', 'm18-a97', 1, 'かたちづくり（いたと ぼう）', retry(() => {
    if (Math.random() < 0.3) { const w = rand(1, 4), h = rand(1, 2); if (w * h > 6) return null; return q(`${bou(w, h)}ぼうで かたちを つくりました。ぼうは なんぼん？`, w * (h + 1) + h * (w + 1), `s${w}.${h}`); }
    const i = rand(0, SHAPES.length - 1), lines = Math.random() < 0.35, sh = SHAPES[i];
    return q(`${katachi(sh, lines)}${ITA} の いたを ならべて、この かたちを つくります。いたは なんまい いる？`, nTiles(sh), `t${i}.${lines}`);
  }), `${ITA} の いたを 2まい あわせると、しかくが 1つ できるよ。`, `てんせんの しかく 1つに いたは 2まい。はんぶんの ところは 1まい。<br>ぼうは、1ぽんずつ しるしを つけながら かぞえよう。`, ENTER);

  // ---------- 3年「間の数」 ----------
  const KI = n => SVG(20 + (n - 1) * 36 + 20, 44, Array.from({ length: n }, (_, i) => `<text x="${20 + i * 36}" y="30" text-anchor="middle" font-size="24">🌳</text>`).join('') + (n > 1 ? `<line x1="20" y1="38" x2="${20 + (n - 1) * 36}" y2="38" stroke="#999"/>` : ''));
  const NAME = ['ゆうき', 'さくら', 'はると', 'みお', 'そうた', 'ひなた'];
  add('m17', 'm17-k3', null, 3, '間(あいだ)の 数(かず)', retry(() => {
    const k = rand(0, 4), nm = pick(NAME);
    if (k === 0) { const n = rand(3, 8); return q(`${KI(n)}木(き)が ${n}本(ほん) 1列(れつ)に ならんで います。木(き)と 木(き)の 間(あいだ)は いくつ？`, n - 1, `a${n}`); }
    if (k === 1) { const a = rand(2, 9), b = rand(2, 9); return q(wp(`子(こ)どもが 1列(れつ)に ならんで います。${nm}さんは 前(まえ)から ${a}番目(ばんめ)、後(うし)ろから ${b}番目(ばんめ)です。全部(ぜんぶ)で 何人(なんにん)？`), a + b - 1, `b${a}.${b}`); }
    if (k === 2) { const a = rand(1, 6), b = a + rand(2, 8); return q(wp(`1列(れつ)に ならんで います。前(まえ)から ${a}番目(ばんめ)の 人(ひと)と ${b}番目(ばんめ)の 人(ひと)の 間(あいだ)には 何人(なんにん) いる？`), b - a - 1, `c${a}.${b}`); }
    if (k === 3) { const n = rand(3, 8), d = rand(2, 5); return q(`${KI(n)}木(き)が ${n}本(ほん)、${d}mおきに ならんで います。はしの 木(き)から はしの 木(き)まで 何m？`, (n - 1) * d, `d${n}.${d}`); }
    const d = rand(2, 5), g = rand(2, 6); return q(wp(`${d * g}mの 道(みち)に、はしから はしまで ${d}mおきに はたを 立(た)てます。両(りょう)はしにも 立(た)てると、はたは 何本(なんぼん)？`), g + 1, `e${d}.${g}`);
  }), `木(き)が 5本(ほん) ならぶと、${big('間(あいだ)は 4つ')}。木(き)の 数(かず)より 1つ 少(すく)ないよ。`, `前(まえ)から 5番目(ばんめ)・後(うし)ろから 3番目(ばんめ)なら、5 ＋ 3 で 自分(じぶん)を 2回(かい) 数(かぞ)えて いるので ${big('5 ＋ 3 − 1')}。<br>わからない ときは、○を かいて 数(かぞ)えよう。`, ENTER);

  // ---------- 3年「かけ算の きまり」（教科書「計算のじゅんじょ」＝結合法則、「式と計算」＝分配法則） ----------
  const TEN = [[2, 5], [5, 2], [4, 5], [5, 4], [2, 10], [5, 6], [3, 10]];
  add('m11', 'm11-k4', 'm11-1', 3, 'かけ算(ざん)の きまり', retry(() => {
    const k = rand(0, 4), a = rand(2, 9);
    if (k === 0) { const [b, c] = pick(TEN); return q(`${a} × ${b} × ${c} ＝ ${a} × （${b} × □）`, c, `a${a}.${b}.${c}`); }
    if (k === 1) { const [b, c] = pick(TEN); return q(`（ ）を 先(さき)に 計算(けいさん)しよう。<br>${big(`${a} × （${b} × ${c}）＝`)}`, a * b * c, `b${a}.${b}.${c}`); }
    if (k === 2) { const b = rand(2, 9), c = rand(2, 9); return pick([
      q(`${a} × ${c} ＋ ${b} × ${c} ＝ （${a} ＋ □）× ${c}`, b, `c${a}.${b}.${c}`),
      a > b ? q(`${a} × ${c} − ${b} × ${c} ＝ （□ − ${b}）× ${c}`, a, `d${a}.${b}.${c}`) : null,
      q(`（${a} ＋ ${b}）× ${c} ＝ ${a} × ${c} ＋ □ × ${c}`, b, `e${a}.${b}.${c}`),
    ].filter(Boolean)); }
    if (k === 3) { const b = 10 - a, c = rand(2, 9); if (b < 1) return null; return q(`くふうして 計算(けいさん)しよう。<br>${big(`${a} × ${c} ＋ ${b} × ${c} ＝`)}`, 10 * c, `f${a}.${b}.${c}`); }
    const [b, c] = pick(TEN.filter(([x, y]) => x * y <= 20)); return q(wp(`1はこ ${a}こ入(い)りの チョコが、1ふくろに ${b}はこ 入(はい)って います。${c}ふくろ では 何(なん)こ？`), a * b * c, `g${a}.${b}.${c}`);
  }), `かけ算(ざん)だけの 式(しき)は、${big('どこから 計算(けいさん)しても 答(こた)えは 同(おな)じ')}。<br>3 × 2 × 5 ＝ 3 × （2 × 5）＝ 3 × 10 ＝ 30`, `同(おな)じ 数(かず)を かけて いる ときは、まとめられるよ。<br>${big('3 × 4 ＋ 2 × 4 ＝ （3 ＋ 2）× 4 ＝ 20')}`, ENTER);
  // ================= 2026-12-04：小単元まで くらべて 足りなかった 9つ（k5〜k13） =================
  // 名前で 単元を さがす（after に つかう）。見つからなければ null（＝シリーズの さいしょ）
  const strip = s => String(s).replace(/\{([^|}]+)\|[^}]*\}/g, '$1').replace(/\(([ぁ-ゖー]+)\)/g, '');
  const byName = (sid, part) => (M.series.find(x => x.id === sid) || { units: [] }).units.find(u => UNITS[u] && strip(UNITS[u].name).includes(part)) || null;
  const choice = (stem, opts, correct) => { const o = shuffle([...new Set(opts)]); return { key: stem + '#' + correct, text: f(`${stem}<br><span class="ch">${o.map((x, i) => `<b>${i + 1}</b> ${x}`).join('　')}</span>`), boxes: [''], answer: [o.indexOf(correct) + 1] }; };
  const CHOOSE = 'こたえの 番号(ばんごう)を テンキーで いれよう。';

  // A 1年「いろいろな かたち」（6月）
  const RITTAI = { はこ: ['🎁', '📦', '🎲', '🧃'], つつ: ['🥫', '🧻', '🔋', '🕯️'], ボール: ['⚽', '🏀', '🎾', '🍊'] };
  const KIND = Object.keys(RITTAI);
  add('m18', 'm18-k5', 'm18-k2', 1, 'いろいろな かたち（はこ・つつ・ボール）', retry(() => {
    const k = pick(KIND), e = pick(RITTAI[k]);
    if (Math.random() < 0.7) return choice(`${big(e)}<br>これは どの かたちの なかま？`, KIND.map(x => `${x}の かたち`), `${k}の かたち`);
    const others = KIND.filter(x => x !== k).map(x => pick(RITTAI[x]));
    const ask = { はこ: 'たいらな ところだけで できて いて、ころがらない', つつ: 'まるい ところと たいらな ところが あって、よこに すると ころがる', ボール: 'どこから みても まるくて、どの むきにも ころがる' }[k];
    return choice(`${ask} かたちは どれ？`, [e, ...others].map(x => `<span style="font-size:1.6em">${x}</span>`), `<span style="font-size:1.6em">${e}</span>`);
  }), `かたちは 3つの なかまに わけられるよ。<br>${big('はこ 🎁')}（たいら）・${big('つつ 🥫')}（よこに すると ころがる）・${big('ボール ⚽')}（どこでも ころがる）`, CHOOSE);

  // B 1年「おおいほう すくないほう」（3月）
  const HANA = [['あかい はな', 'しろい はな', 'ほん'], ['いぬ', 'ねこ', 'ひき'], ['あめ', 'ガム', 'こ'], ['おとこのこ', 'おんなのこ', 'にん']];
  add('m3', 'm3-k6', 'm3-a94', 1, 'おおいほう すくないほう', retry(() => {
    const [x, y, u] = pick(HANA), a = rand(3, 12), b = rand(1, 8), more = Math.random() < 0.5;
    if (!more && a - b < 1) return null; if (more && a + b > 20) return null;
    return q(wp(`${x}は ${a}${u}。${y}は ${x}より ${b}${u} ${more ? 'おおい' : 'すくない'}。${y}は なん${u}？`), more ? a + b : a - b, `${x}${a}.${b}.${more}`);
  }), `「〜より ○ おおい」は ${big('たしざん')}、「〜より ○ すくない」は ${big('ひきざん')}。`, `○を ならべて かいて みると わかりやすいよ。`, ENTER);

  // C 1年「100を こえる かず」（1月）
  add('m1', 'm1-k7', 'm1-a77', 1, '100を こえる かず（120まで）', retry(() => {
    const k = rand(0, 4), n = rand(98, 117);
    if (k === 0) { const h = rand(1, 3), sq = [0, 1, 2, 3].map(i => n + i); return q(`□に はいる かずは？<br>${big(sq.map((v, i) => i === h ? '□' : v).join('、'))}`, sq[h], `a${n}.${h}`); }
    if (k === 1) { const d = rand(1, 9), b = rand(100, 120 - d); return q(`${b}より ${d} おおきい かずは？`, b + d, `b${b}.${d}`); }
    if (k === 2) { const d = rand(1, 9), b = rand(101, 120); if (b - d < 92) return null; return q(`${b}より ${d} ちいさい かずは？`, b - d, `c${b}.${d}`); }
    if (k === 3) { const o = rand(0, 9); return q(`100と ${o}で □`, 100 + o, `d${o}`); }
    const a = rand(95, 120), b = rand(95, 120); if (a === b) return null; return choice('おおきい ほうは どっち？', [String(a), String(b)], String(Math.max(a, b)));
  }), `100の つぎは ${big('101、102、103 …')}。「ひゃくいち、ひゃくに」と よむよ。`, `110は「ひゃくじゅう」、120は「ひゃくにじゅう」。`, ENTER);

  // D 2年「しきと 計算」（ ）を つかった しき（10月）
  add('m2', 'm2-k8', byName('m2', 'たし算の くふう'), 2, '（ ）を つかった 式(しき)（たし算）', retry(() => {
    const k = rand(0, 2), a = rand(11, 48), c0 = rand(1, 9), b = rand(1, 4) * 10 - c0 + rand(0, 1) * 10, c = c0;
    if (b < 1) return null;
    if (k === 0) return q(`（ ）の 中(なか)を 先(さき)に 計算(けいさん)しよう。<br>${big(`${a} ＋ （${b} ＋ ${c}）＝`)}`, a + b + c, `a${a}.${b}.${c}`);
    if (k === 1) return q(`${a} ＋ ${b} ＋ ${c} ＝ ${a} ＋ （${b} ＋ □）`, c, `b${a}.${b}.${c}`);
    return q(`（${a} ＋ ${b}）＋ ${c} ＝ ${a} ＋ （□ ＋ ${c}）`, b, `c${a}.${b}.${c}`);
  }), `（ ）の ある 式(しき)は、${big('（ ）の 中(なか)を 先(さき)に')} 計算(けいさん)するよ。`, `たし算(ざん)は、どこを 先(さき)に たしても 答(こた)えは 同(おな)じ。<br>${big('18 ＋ （7 ＋ 3）＝ 18 ＋ 10 ＝ 28')}`, ENTER);

  // E 3年「どんな 計算に なるのかな」（7月）：かけ算か わり算か
  const NAN = u => u === '本(ほん)' ? '何本(なんぼん)' : `何(なん)${u}`;   // 何本＝なんぼん（2026-12-08 Museの 再点検）
  const SEI = [['あめ', 'こ'], ['えんぴつ', '本(ほん)'], ['色紙(いろがみ)', 'まい'], ['クッキー', 'こ']];
  add('m6', 'm6-k9', byName('m6', 'わり算の 文章題（同じ 数ずつ'), 3, 'かけ算(ざん)か わり算(ざん)か', retry(() => {
    const [t, u] = pick(SEI), a = rand(2, 9), b = rand(2, 9), N = a * b, k = rand(0, 4);
    const P = [
      [`1ふくろ ${a}${u}入(い)りの ${t}を ${b}ふくろ 買(か)いました。全部(ぜんぶ)で ${NAN(u)}？`, `${a} × ${b}`, N],
      [`${t} ${N}${u}を ${b}人(にん)で 同(おな)じ 数(かず)ずつ 分(わ)けます。1人(ひとり) ${NAN(u)}？`, `${N} ÷ ${b}`, a],
      [`${t} ${N}${u}を 1人(ひとり) ${a}${u}ずつ 分(わ)けます。何人(なんにん)に 分(わ)けられる？`, `${N} ÷ ${a}`, b],
      [`赤(あか)い テープは ${a}m、青(あお)い テープは その ${b}倍(ばい)。青(あお)い テープは 何m？`, `${a} × ${b}`, N],
      [`青(あお)い テープは ${N}m、赤(あか)い テープは ${a}m。青(あお)は 赤(あか)の 何倍(なんばい)？`, `${N} ÷ ${a}`, b],
    ][k];
    const [x, y] = P[1].split(/ [×÷] /);
    // 2026-12-13 Codex 2周目 第531回：2こ入りを 2ふくろ では 2＋2 も 場面に 合うので、かけ算か わり算かを えらぶ 問いに する
    if (Math.random() < 0.5) return choice(`${wp(P[0])}<br>かけ算(ざん)か わり算(ざん)の 式(しき)で あらわすと？`, [`${x} × ${y}`, `${x} ÷ ${y}`], P[1]);
    return q(wp(P[0]), P[2], `n${k}.${a}.${b}`);
  }), `「全部(ぜんぶ)で」「〜倍(ばい)」→ ${big('かけ算(ざん)')}。<br>「同(おな)じ 数(かず)ずつ 分(わ)ける」「何倍(なんばい)か」→ ${big('わり算(ざん)')}。`, `式(しき)が わからない ときは、小(ちい)さい 数(かず)で 図(ず)を かいて みよう。`, ENTER);

  // F 4年「(3けた)×(3けた)の 筆算」（4月）
  add('m5', 'm5-k10', byName('m5', '3けた×2けたの 筆算'), 4, '3けた×3けたの 筆算(ひっさん)', retry(() => {
    const a = rand(101, 999), b = rand(101, 999); if (b % 100 === 0) return null;
    return q(`${a} × ${b} ＝`, a * b, `${a}x${b}`);
  }), `3けたを かける 筆算(ひっさん)も、${big('一(いち)の位(くらい)・十(じゅう)の位(くらい)・百(ひゃく)の位(くらい)')}の じゅんに かけて、さいごに たすよ。`, `百(ひゃく)の位(くらい)を かけた 答(こた)えは、${big('2けた 左(ひだり)に ずらして')} 書(か)こう。<br>紙(かみ)で 計算(けいさん)して、答(こた)えだけ 入(い)れよう。`, ENTER);

  // G 4年「がい数の 表す はんい」（11月）
  add('m12', 'm12-k11', byName('m12', 'がい数（四捨五入）'), 4, 'がい数(すう)の はんい（以上(いじょう)・未満(みまん)）', retry(() => {
    const k = rand(0, 3);
    if (k <= 1) { const [w, step] = pick([['一(いち)の位(くらい)', 10], ['十(じゅう)の位(くらい)', 100], ['百(ひゃく)の位(くらい)', 1000]]), r = rand(2, 98) * step, lo = r - step / 2, hi = r + step / 2 - 1;
      return q(`${w}を 四捨五入(ししゃごにゅう)して ${r}に なる 整数(せいすう)で、いちばん ${k ? '大(おお)きい' : '小(ちい)さい'} 数(かず)は？`, k ? hi : lo, `a${r}.${k}.${step}`); }   /* Codex 2周目 第599回：丸める 位も key に */
    const a = rand(10, 90), b = a + rand(3, 15);
    if (k === 2) return q(`${a}以上(いじょう) ${b}未満(みまん)の 整数(せいすう)は 何(なん)こ？`, b - a, `b${a}.${b}`);
    return q(`${a}以上(いじょう) ${b}未満(みまん)の 整数(せいすう)で、いちばん 大(おお)きい 数(かず)は？`, b - 1, `c${a}.${b}`);
  }), `${big('以上(いじょう)')}・${big('以下(いか)')}は その 数(かず)を ふくむ。${big('未満(みまん)')}は その 数(かず)を ふくまない。`, `一(いち)の位(くらい)を 四捨五入(ししゃごにゅう)して 340に なるのは、${big('335 〜 344')}。`, ENTER);

  // H 4年「順に もどして 解く」（11月）
  add('m11', 'm11-k12', 'm11-k4', 4, '順(じゅん)に もどして 考(かんが)える', retry(() => {
    const x = rand(2, 15), a = rand(2, 6), b = rand(1, 20), k = rand(0, 3);
    if (k === 0) return q(`ある 数(かず)に ${a}を かけて ${b}を たすと ${x * a + b}に なりました。ある 数(かず)は？`, x, `a${x}.${a}.${b}`);
    if (k === 1) { if (x * a - b < 1) return null; return q(`ある 数(かず)に ${a}を かけて ${b}を ひくと ${x * a - b}に なりました。ある 数(かず)は？`, x, `b${x}.${a}.${b}`); }
    if (k === 2) return x * a - b < 1 ? null : q(wp(`シールを 何(なん)まいか 持(も)って いました。${b}まい もらって、それを ${a}人(にん)で 同(おな)じ 数(かず)ずつ 分(わ)けたら、1人(ひとり) ${x}まいに なりました。はじめは 何(なん)まい？`), x * a - b, `c${x}.${a}.${b}`);
    return q(wp(`ある 数(かず)を ${a}で わって、${b}を たすと ${x + b}に なりました。ある 数(かず)は？`), x * a, `d${x}.${a}.${b}`);
  }), `さいごから ${big('はんたいの 計算(けいさん)')}で もどるよ。たしたら ひく、かけたら わる。`, `${big('□ × 3 ＋ 5 ＝ 20')} → 20 − 5 ＝ 15 → 15 ÷ 3 ＝ 5`, ENTER);

  // I 5年「容積」（4月）
  add('m18', 'm18-k13', byName('m18', '直方体・立方体の 体積'), 5, '容積(ようせき)と L', retry(() => {
    const k = rand(0, 3);
    if (k === 0) { const a = rand(3, 20), b = rand(3, 20), c = rand(2, 15); return q(`内(うち)のりが たて ${a}cm、よこ ${b}cm、深(ふか)さ ${c}cmの 入(い)れものが あります。容積(ようせき)は 何(なん)cm³？`, a * b * c, `a${a}.${b}.${c}`); }
    if (k === 1) { const [a, b, c] = pick([[10, 10, 10], [20, 25, 10], [10, 20, 15], [20, 20, 25], [10, 25, 20], [40, 25, 10], [20, 50, 10], [30, 20, 25]]); return q(`内(うち)のりが たて ${a}cm、よこ ${b}cm、深(ふか)さ ${c}cmの 水(すい)そうに、水(みず)は 何(なん)L 入(はい)る？`, a * b * c / 1000, `b${a}.${b}.${c}`); }
    if (k === 2) { const n = rand(1, 9); return pick([q(`${n}L ＝ □cm³`, n * 1000, `c${n}`), q(`${n * 1000}cm³ ＝ □L`, n, `d${n}`), q(`${n}dL ＝ □cm³`, n * 100, `e${n}`)]); }
    const a = rand(8, 22), b = rand(8, 22), c = rand(6, 16);
    return q(`厚(あつ)さ 1cmの 板(いた)で 作(つく)った、ふたの ない 箱(はこ)が あります。外(そと)のりは たて ${a}cm、よこ ${b}cm、高(たか)さ ${c}cm。容積(ようせき)は 何(なん)cm³？`, (a - 2) * (b - 2) * (c - 1), `f${a}.${b}.${c}`);
  }), `入(い)れものの 中(なか)に 入(はい)る 大(おお)きさを ${big('容積(ようせき)')}と いうよ。${big('内(うち)のり')}（内(うち)がわの 長(なが)さ）で 計算(けいさん)する。`, `${big('1L ＝ 1000cm³')}（1辺(ぺん) 10cmの 立方体(りっぽうたい)）。<br>板(いた)の 厚(あつ)さが ある ときは、たて・よこは 2まい分(ぶん)、ふたの ない 箱(はこ)の 深(ふか)さは 1まい分(ぶん) ひく。`, ENTER);
})();
