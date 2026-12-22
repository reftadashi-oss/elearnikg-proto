// 講義の 改行と 分かりにくさの 直し（点検 2026年12月20日・v=682）。
// ① 中身：1・2年の 4つに「なぜ たし算／ひき算か」の ページ、専門の ことばの 一言説明、長い 年表の ページ分け
// ② 見た目：英単語の ならびを 1つずつの 行に（fmt）、空白の ない 長い 文を 文節の ところで 折り返す（wrap）
(() => {
  const ins = (id, at, ...pages) => { const U = UNITS[id]; if (U && Array.isArray(U.lecture)) U.lecture = [...U.lecture.slice(0, at), ...pages, ...U.lecture.slice(at)]; };
  const rep = (id, a, b) => { const U = UNITS[id]; if (!U || !Array.isArray(U.lecture)) return; let n = 0; U.lecture = U.lecture.map(h => h.includes(a) ? (n++, h.replace(a, b)) : h); if (!n) console.warn('講義の 直しが 当たらなかった', id); };
  // まるの 絵：on＝ぬった まる、off＝点線と ×（なくなった もの）
  const dots = (xs, w) => `<svg viewBox="0 0 ${w} 56" width="${w}" style="display:block;margin:8px auto;max-width:100%">${xs.map(([x, k]) => k === 'add' ? `<circle cx="${x}" cy="28" r="15" fill="#f2a33c" stroke="#b87310" stroke-width="2"/>` : k === 'off' ? `<circle cx="${x}" cy="28" r="15" fill="none" stroke="#8a938c" stroke-width="2" stroke-dasharray="4 4"/><path d="M${x - 8} 20 l16 16 m0 -16 l-16 16" stroke="#c0392b" stroke-width="3"/>` : k === '→' ? `<text x="${x}" y="37" font-size="26" text-anchor="middle" fill="#445">←</text>` : `<circle cx="${x}" cy="28" r="15" fill="#4f93d8" stroke="#2c639c" stroke-width="2"/>`).join('')}</svg>`;
  const row = (n, k, x0) => Array.from({ length: n }, (_, i) => [x0 + i * 38, k]);
  ins('m2-a82', 1, `<span class="lh">どうして たしざん？</span>とりが 3わ いるよ。<br>2わ くると、なんわ？${dots([...row(3, 'on', 22), [136, '→'], ...row(2, 'add', 176)], 236)}はじめの 3わと、きた 2わを <b>あわせて</b> かぞえるから、たしざん。<br>しき：3 ＋ 2 ＝ 5`);
  ins('m3-a89', 1, `<span class="lh">どうして ひきざん？</span>あめが 5こ あるよ。<br>2こ たべると、のこりは なんこ？${dots([...row(3, 'on', 22), ...row(2, 'off', 136)], 196)}5こから、たべた 2こを <b>とる</b>から、ひきざん。<br>しき：5 − 2 ＝ 3`);
  const bar = (y, n, t, c) => `<text x="8" y="${y + 20}" font-size="16">${t}</text>${Array.from({ length: n }, (_, i) => `<rect x="${34 + i * 28}" y="${y}" width="28" height="26" fill="${c}" stroke="#445" stroke-width="1.5"/>`).join('')}`;
  ins('m13-a100', 1, `<span class="lh">どうして わかる？</span><svg viewBox="0 0 240 76" width="240" style="display:block;margin:8px auto;max-width:100%">${bar(6, 6, 'あ', '#9cc7ee')}${bar(42, 4, 'い', '#f6cf8e')}</svg>ますは どれも <b>おなじ おおきさ</b>。<br>だから、ますの かずで くらべられるよ。<br>あは 6つぶん、いは 4つぶん。<br>6は 4より おおきいから、<b>あ</b>の ほうが ながい。`);
  ins('m3-a114', 1, `<span class="lh">どうして ひき{算|ざん}？</span><b>のこりは</b>：{色紙|いろがみ}が 35まい あるよ。12まい つかうと、のこりは？<br>ぜんぶから つかった ぶんを <b>とる</b>から、35 − 12 ＝ 23（まい）`, `<span class="lh">どうして ひき{算|ざん}？</span><b>ちがいは</b>：{赤|あか}が 28こ、{青|あお}が 15こ。ちがいは？<svg viewBox="0 0 300 84" width="300" style="display:block;margin:8px auto;max-width:100%"><rect x="10" y="8" width="280" height="26" fill="#f0a8a0" stroke="#445"/><text x="150" y="27" font-size="16" text-anchor="middle">28</text><rect x="10" y="46" width="150" height="26" fill="#9cc7ee" stroke="#445"/><text x="85" y="65" font-size="16" text-anchor="middle">15</text><rect x="160" y="46" width="130" height="26" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/><text x="225" y="65" font-size="16" text-anchor="middle" fill="#c0392b">ちがい</text></svg>{多|おお}い ほうから {少|すく}ない ほうを とった、はみ{出|だ}した ところが ちがい。28 − 15 ＝ 13（こ）`);
  // 専門の ことばは、はじめて 出る ところで 一言 説明する
  ins('r11-3', 0, `<span class="lh">ことばの 意味</span><span class="big">{胚珠|はいしゅ}</span>：あとで 種子になる つぶ。<br><span class="big">{子房|しぼう}</span>：めしべの もとの ふくらんだ 部分。あとで 果実になる。<br><span class="big">りん{片|ぺん}</span>：マツの花を つくる、うろこのような 1枚1枚。<br><span class="big">{花粉|かふん}のう</span>：{花粉|かふん}が 入っている ふくろ。`);
  rep('x1e-16', '所得税は<span class="big">{累進課税|るいしんかぜい}</span>。', '所得税は<span class="big">{累進課税|るいしんかぜい}</span>（所得が 多い人ほど、税率が 高くなる しくみ）。');
  // 長い 年表（x1j-28）：時代ごとに 分ける。年と できごとは そのまま
  { const U = UNITS['x1j-28'], k = U && U.lecture.findIndex(h => h.includes('{年表|ねんぴょう}'));
    if (U && k >= 0) { const L = U.lecture[k].replace(/^<span class="lh">[\s\S]*?<\/span><br>/, '').split('<br>'), yr = s => +(s.match(/^\s*(\d+)/) || [])[1];
      const ERA = [['{弥生|やよい}〜飛鳥時代', 0, 709], ['奈良・平安時代', 710, 1184], ['{鎌倉|かまくら}・室町時代', 1185, 1572], ['{安土桃山|あづちももやま}・{江戸|えど}時代', 1573, 1867], ['明治・大正時代', 1868, 1925], ['昭和からあと', 1926, 9999]];
      const pages = ERA.flatMap(([t, a, b]) => { const r = L.filter(s => yr(s) >= a && yr(s) <= b); const out = []; const per = r.length > 12 ? Math.ceil(r.length / 2) : 12; for (let i = 0; i < r.length; i += per) out.push(`<span class="lh">{年表|ねんぴょう}：${t}${r.length > per ? `（${i / per + 1}/2）` : ''}</span><div class="yl">${r.slice(i, i + per).map(s => { const m = s.match(/^\s*(\d+\{年\|ねん\})　?([\s\S]*)$/); return `<div><b>${m[1]}</b><span>${m[2]}</span></div>`; }).join('')}</div>`); return out; });
      if (pages.join('').match(/<div><b>/g).length === L.length) U.lecture = [...U.lecture.slice(0, k), ...pages, ...U.lecture.slice(k + 1)]; else console.warn('年表の 数が 合わない', L.length); } }

  // ---- 見た目 ----
  const bare = h => h.replace(/\{([^|}]+)\|[^}]*\}/g, '$1').replace(/<[^>]+>/g, '');
  // 「ことば（意味）　ことば（意味）…」が 5つ 以上 → 1つずつの 行に。意味が となりの 行に 分かれない
  const ITEM = /^([^（）]+)（((?:[^（）]|（[^（）]*）)*)）$/;
  function seg(s) {
    const xs = s.split('　').map(x => x.trim()).filter(Boolean), ms = xs.map(x => x.replace(/^<span style="white-space:nowrap">([\s\S]*)<\/span>$/, '$1').match(ITEM));
    const bu = xs.length >= 2 && ms.every(m => m && /^<i class="nf">/.test(m[1]));   // 部首の ならび：氵 さんずい（水）
    if (bu || (xs.length >= 5 && ms.every(Boolean) && ms.filter(m => /^[A-Za-z]/.test(bare(m[1]))).length >= xs.length * .8)) {
      const long = bu || Math.max(...ms.map(m => bare(m[1] + m[2]).length)) > 13;
      return `<div class="wl${long ? '' : ' s'}">${ms.map(m => `<div><b>${m[1]}</b><span>${m[2]}</span></div>`).join('')}</div>`;
    }
    // 長い 文の かたまり：文ごとに 行を かえる（かっこの 中の 。は のこす）
    if (!/<(div|table|svg|ol|ul|p)\b/.test(s) && bare(s).length > 120) { let d = 0; return s.replace(/（|）|。(?=\s*[^\s）」』])/g, c => c === '（' ? (d++, c) : c === '）' ? (d--, c) : d > 0 ? c : '。<br>'); }
    return s;
  }
  const fmt = h => /<(table|svg|ol|ul|div)\b/.test(h) ? h : String(h).split(/<br\s*\/?>/i).map(seg).join('<br>').replace(/(<\/div>)<br>/g, '$1').replace(/<br>(<div class="wl)/g, '$1');

  // 空白の ない 長い かたまり（10字 以上）の 中で、文節の 切れ目に <wbr> を 入れる。字は かえない
  const HIRA = /[ぁ-ん]/, END = /[をはがにでともへのやばてたるくずいなうらすむか]/, HEAD = /[一-鿿々ァ-ヶA-Za-z0-9０-９「『（]/, OP = /[＋－−×÷＝=→]/;
  const NG = { 'い': /[出込合切直換]/, 'か': /[月所国年条]/, 'つ': /目/, 'く': /[々]/ };
  const can = (a, b) => HIRA.test(a) ? ((END.test(a) && HEAD.test(b) && !(NG[a] && NG[a].test(b))) || (a === 'を' && b !== 'を')) : OP.test(b) ? !OP.test(a) : /[ァ-ヶー]/.test(a) ? /[一-鿿]/.test(b) : false;
  // 切れ目が 見つからない 長い かたまりは、ブラウザの ことば分けで 切る（「できごとは｜？」のように 記号だけが 落ちない ように。2026年12月20日）
  const SEG = typeof Intl === 'object' && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  function words(st) {   // st：1字ずつ {c, n, k}。切って よい 場所の 番号を かえす
    if (!SEG) return []; const s = st.map(x => x.c).join(''), out = [];
    for (const g of SEG.segment(s)) { const i = g.index, w = g.segment; if (i < 2 || i > s.length - 2 || /^[ぁ-んー]{1,2}$/.test(w) || /^[ぁぃぅぇぉっゃゅょーァィゥェォッャュョ）」』々]/.test(w) || /[0-9０-９A-Za-z（「『＋－−×÷＝=\u2060]/.test(s[i - 1]) || s[i] === '\u2060') continue; out.push(i); }
    return out;
  }
  // 式（3 × x ＋ 2 ＝ 14）は 1つの かたまりに して、途中で 折らない。入りきらない ときだけ「＝」の 前、それでも だめなら ＋・− の 前で 分ける（unfm）
  const FM = /[0-9０-９A-Za-z.√π□○△?₂()（）%²³]+(?:[ \u00a0]*[＋－−×÷＝=+][ \u00a0]*[0-9０-９A-Za-z.√π□○△?₂()（）%²³]+)+/g;
  const seen = new WeakMap();   // ページ → 式の 場所（Range。字を 分けても ついて くる）
  function formula(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,rt,rp,ruby,pre,button,input,textarea,.nw,.kbd,[style*="nowrap"]') ? 2 : 1 }), blk = n => n.parentElement.closest('div,p,li,td,th,ol,.ln,.lsec,.ans');
    const box = n => { for (let e = n.parentElement; e && e !== root; e = e.parentElement) if (/^inline-/.test(getComputedStyle(e).display)) return true; return false; };
    const gs = []; let n, prev = null, g = null;
    while ((n = tw.nextNode())) { if (box(n)) { g = null; prev = null; continue; } if (!g || !prev || blk(prev) !== blk(n) || brk(prev, n)) gs.push(g = []); for (let k = 0; k < n.data.length; k++) g.push({ n, k }); prev = n; }
    const ins = [], rs = [];
    gs.forEach(cs => { const s = cs.map(x => x.n.data[x.k]).join(''); for (const m of s.matchAll(FM)) {
      let i = m.index, j = i + m[0].length - 1; while (/[)）]/.test(s[i])) i++; while (/[(（]/.test(s[j])) j--; if (j <= i) continue;
      const r = document.createRange(); r.setStart(cs[i].n, cs[i].k); r.setEnd(cs[j].n, cs[j].k + 1); rs.push(r);
      for (let q = i; q <= j; q++) ins.push({ ...cs[q], sp: /\s/.test(s[q]), jn: q > i && !/\s/.test(s[q]) && !/\s/.test(s[q - 1]) && (/[＋－−×÷＝=+（）]/.test(s[q]) || /[＋－−×÷＝=+（）]/.test(s[q - 1])) }); } });
    ins.reverse().forEach(x => { if (x.sp) x.n.replaceData(x.k, 1, '\u00a0'); else if (x.jn) x.n.insertData(x.k, '\u2060'); });
    seen.set(root, rs);
  }
  const folded = r => { const tw = document.createTreeWalker(r.commonAncestorContainer, NodeFilter.SHOW_TEXT), g = document.createRange(); let n = r.commonAncestorContainer.nodeType === 3 ? r.commonAncestorContainer : tw.nextNode(), p = null;
    for (; n; n = tw.nextNode()) { if (!r.intersectsNode(n)) continue; for (let k = n === r.startContainer ? r.startOffset : 0, e = n === r.endContainer ? r.endOffset : n.data.length; k < e; k++) { if (/[\s\u2060]/.test(n.data[k])) continue; g.setStart(n, k); g.setEnd(n, k + 1); const b = g.getClientRects()[0]; if (!b || !b.width) continue; if (p && b.left < p.left - 2 && b.bottom > p.bottom + b.height * .5) return true; p = b; } if (r.commonAncestorContainer.nodeType === 3) break; }
    return false; };
  // 大きな 字の 式（.big）は、まず 字を 少し 小さく して 1行に 入れる
  function slim(root) { (seen.get(root) || []).forEach(r => { const c = r.commonAncestorContainer, b = (c.nodeType === 3 ? c.parentElement : c).closest('.big'); if (!b || !folded(r)) return; const z = parseFloat(getComputedStyle(b).fontSize); for (const s of [.92, .85, .78, .72]) { b.style.fontSize = z * s + 'px'; if (!folded(r)) return; } b.style.fontSize = ''; }); }
  function unfm(root) {
    const free = (r, re) => { const c = r.commonAncestorContainer, xs = []; if (c.nodeType === 3) xs.push(c); else { const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) if (r.intersectsNode(n)) xs.push(n); }
      let last = null; xs.forEach(n => { const s = n === r.startContainer ? r.startOffset : 0; for (let k = s; k < (n === r.endContainer ? r.endOffset : n.data.length); k++) { const ch = n.data[k]; if (re.test(ch) && last) { const [m, i] = last; if (m.data[i] === '\u00a0') m.replaceData(i, 1, ' '); else if (m.data[i] === '\u2060') m.replaceData(i, 1, '\u200b'); } last = [n, k]; } }); };
    (seen.get(root) || []).forEach(r => { if (folded(r)) { free(r, /[＝=]/); if ([...r.toString().split(/[ \u200b](?=[＝=])/)].some(t => t.length > 8) && tight(r)) free(r, /[＋－−+]/); } });
    // 分数・√ などの 図が はさまると、折れずに 右へ はみ出す ことが ある。そのときは 記号の 前で 折れる ように もどす
    const out = r => r.getBoundingClientRect().right > root.getBoundingClientRect().right - parseFloat(getComputedStyle(root).paddingRight) + 1;
    for (const re of [/[＝=]/, /[＋－−+]/, /[×÷]/, /./]) if (root.scrollWidth > root.clientWidth + 1) (seen.get(root) || []).forEach(r => { if (out(r)) free(r, re); });
  }
  // 「＝」の 前で 分けても、まだ 入りきらない 行が あるか（折れて いる 場所が「＝」の 前で ないか）
  function tight(r) { const tw = document.createTreeWalker(r.commonAncestorContainer.parentElement || r.commonAncestorContainer, NodeFilter.SHOW_TEXT), g = document.createRange(); let n, p = null; while ((n = tw.nextNode())) { if (!r.intersectsNode(n)) continue; for (let k = n === r.startContainer ? r.startOffset : 0, e = n === r.endContainer ? r.endOffset : n.data.length; k < e; k++) { const c = n.data[k]; if (/[\s\u2060\u200b]/.test(c)) continue; g.setStart(n, k); g.setEnd(n, k + 1); const b = g.getClientRects()[0]; if (!b || !b.width) continue; if (p && b.left < p.left - 2 && b.bottom > p.bottom + b.height * .5 && !/[＝=]/.test(c)) return true; p = b; } } return false; }
  // 表の みじかい マス（こたえ・1500m）は 折らない。表が はみ出す ときは もどす
  function cells(root) { cells0(root); whole(root); }
  // 表の マスで、ことばの 途中（elepha｜nt・かんけ｜い）で 折らない。1マスずつ ためして、表が はみ出す マスだけ もどす（2026-12-22・v=692）
  function whole(root) {
    root.querySelectorAll('table:not(.azt)').forEach(tb => { const box = tb.parentElement, bs = getComputedStyle(box), w = Math.max(box.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight), tb.offsetWidth), cs = [...tb.querySelectorAll('th,td')].filter(c => !c.querySelector('svg,img,input,button,table'));
      const set = (c, v) => c.style.setProperty('overflow-wrap', v), over = () => tb.offsetWidth > w + 1;
      cs.forEach(c => set(c, 'break-word')); if (!over()) return;
      if (tb.matches('.memo') || tb.closest('.q') || cs.some(c => /[A-Za-z]{6}/.test(c.textContent))) { const z = parseFloat(getComputedStyle(tb).fontSize), z0 = tb.style.fontSize; for (const k of [.95, .92, .88, .85, .78, .7, .64]) { if (z * k < (tb.matches('.memo') ? 12 : 11)) break; tb.style.fontSize = z * k + 'px'; if (!over()) return; } tb.style.fontSize = z0; }   // 英単語の 表は 字を 少し 小さく
      cs.forEach(c => set(c, 'anywhere')); cs.reverse().forEach(c => { set(c, 'break-word'); if (over()) set(c, 'anywhere'); }); });
  }
  function cells0(root) {
    root.querySelectorAll('table.memo td:last-child').forEach(c => { const k = c.cloneNode(true); k.querySelectorAll('rt,rp').forEach(x => x.remove()); if (k.textContent.replace(/[\s\u2060\u200b]+/g, '').length > 12) c.style.whiteSpace = 'normal'; });   // 長い 答えは PCでも 折り返す（v=697）
    root.querySelectorAll('table:not(.azt):not(.kyt)').forEach(tb => { const box = tb.parentElement, bs = getComputedStyle(box), w = Math.max(box.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight), tb.offsetWidth);
      const len = c => { const k = c.cloneNode(true); k.querySelectorAll('rt,rp').forEach(x => x.remove()); return k.textContent.replace(/[\s\u2060\u200b]+/g, '').length; };
      const cs = [...tb.querySelectorAll('th,td')].filter(c => !c.querySelector('br,div,svg,img,input,button,table')).map(c => [c, len(c)]).filter(x => x[1] > 1 && x[1] <= 6);
      const z = parseFloat(getComputedStyle(tb).fontSize), z0 = tb.style.fontSize, set = (k, s) => { cs.forEach(([c, l]) => { if (l <= k) c.style.setProperty('white-space', 'nowrap', 'important'); else c.style.removeProperty('white-space'); }); tb.style.fontSize = s === 1 ? z0 : z * s + 'px'; return tb.offsetWidth <= w + 1; };
      // 7〜9字の ひとつの ことば（ポーツマス条約）も、入る ときは 折らない（自動点検 2026-12-22・v=692）
      const lg = [...tb.querySelectorAll('td')].filter(c => { const k = c.cloneNode(true); k.querySelectorAll('rt,rp').forEach(x => x.remove()); return /^(?:[一-鿿々ァ-ヶー]{7,9}|.(?:→.){2,4})$/.test(k.textContent.replace(/[\s\u2060\u200b]+/g, '')) && !c.querySelector('br,div,svg,img,input,button,table'); });
      const more = () => lg.forEach(c => { c.style.setProperty('white-space', 'nowrap', 'important'); if (tb.offsetWidth > w + 1) c.style.removeProperty('white-space'); });
      // 字を 少し 小さく しても（11px まで）入らなければ、みじかい マスから 守る
      const inQ = tb.closest('.q'); for (const s of inQ ? [1, .92, .84, .76, .7, .62, .55, .5] : [1, .92, .84, .76, .7]) if (s === 1 || z * s >= 11) if (set(6, s)) return more(); for (const k of [5, 4, 3, 2, 0]) if (set(k, 1)) return; });
  }
  // 行の はじめに「？」「。」「）」だけが 落ちた ときは、その前の ことばの 切れ目で 折る
  function marksUp(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,rt,rp,pre,button,.kbd') ? 2 : 1 }), g = document.createRange(), hits = []; let n, p = null, run = [];
    while ((n = tw.nextNode())) for (let k = 0; k < n.data.length; k++) { const c = n.data[k]; if (/[\s\u2060\u200b]/.test(c)) { if (/\s/.test(c)) run = []; continue; } g.setStart(n, k); g.setEnd(n, k + 1); const b = g.getClientRects()[0]; if (!b || !b.width) continue;
      if (p && b.left < p.left - 2 && b.bottom > p.bottom + b.height * .5) { if (/[。、，！!?？）」』]/.test(c) && run.length > 3) hits.push(run); run = []; } if (/[。、，（「『]/.test(c)) run = []; else run.push({ c, n, k }); p = b; }
    hits.reverse().forEach(st => { const ws = words(st), i = ws.length ? ws[ws.length - 1] : st.length - 2, x = st[i], ru = x.n.parentElement.closest('ruby'), w = document.createElement('wbr'); if (ru) ru.before(w); else if (x.k === 0) x.n.before(w); else x.n.splitText(x.k).before(w); });
  }
  function wrap(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => { const x = n.parentElement.closest('svg,rt,rp,pre,button,input,textarea,.nw,.cnt,.kbd,[style*="nowrap"]'); return x && x !== root ? 2 : 1; } });
    const lim = root.classList.contains('short') ? 6 : 9; let run = [], prev = null, n; const marks = [];
    // ふりがなの ついた 字の となりは、keep-all でも 折れて しまう（読み｜方）。切れ目で ない ところは U+2060 で つなぐ
    const flush = () => { const long = run.length > lim, at0 = marks.length; for (let i = 1; i < run.length; i++) { const a = run[i - 1], b = run[i]; if (long && i > 1 && i < run.length - 2 && a.c !== '\u2060' && b.c !== '\u2060' && can(a.c, b.c)) marks.push({ ...b, t: 'w' }); else if (b.c === '（' && i > 1 && a.n.parentElement.closest('.kcard')) marks.push({ ...b, t: 'w' }); else if (OP.test(a.c) && /[0-9０-９A-Za-z]/.test(b.c)) marks.push({ ...b, t: 'j' }); else if (!/[（「『]/.test(b.c) && a.n !== b.n && (a.n.parentElement.closest('ruby') || b.n.parentElement.closest('ruby')) && a.n.parentElement.closest('ruby') !== b.n.parentElement.closest('ruby')) marks.push({ ...b, t: 'j' }); }
      if (long) { const ws = run.flatMap((x, i) => marks.slice(at0).some(m => m.t === 'w' && m.n === x.n && m.k === x.k) ? [i] : []), add = []; [0, ...ws].forEach((s, j) => { const e = ws[j] ?? run.length; if (e - s > lim) words(run.slice(s, e)).forEach(i => add.push(s + i)); });
        add.forEach(i => { const x = run[i], o = marks.findIndex((m, q) => q >= at0 && m.n === x.n && m.k === x.k); if (o >= 0) marks[o].t = 'w'; else marks.push({ ...x, t: 'w' }); });
        const pos = m => run.findIndex(x => x.n === m.n && x.k === m.k); marks.push(...marks.splice(at0).sort((a, b) => pos(a) - pos(b))); }
      run = []; };
    const blk = n => n.parentElement.closest('div,p,li,td,th,ol,.ln,.lsec,.ans');
    while ((n = tw.nextNode())) {
      if (prev && (blk(prev) !== blk(n) || prev.parentElement !== n.parentElement && brk(prev, n))) flush(); else if (prev && brk(prev, n)) flush();
      for (let k = 0; k < n.data.length; k++) { const c = n.data[k]; if (/[\s、。，．・！？!?：；]/.test(c)) flush(); else run.push({ c, n, k }); }
      prev = n;
    }
    flush();
    // うしろから 入れる（場所が ずれない）
    marks.reverse().forEach(({ n, k, t }) => { const ru = n.parentElement.closest('ruby'), w = t === 'j' ? document.createTextNode('\u2060') : document.createElement('wbr'); if (ru) { if (k === 0) ru.before(w); } else if (k === 0) n.before(w); else n.splitText(k).before(w); });
  }
  const brk = (a, b) => { const g = document.createRange(); g.setStartAfter(a); g.setEndBefore(b); return !!g.cloneContents().querySelector('br,img,svg,input,button'); };
  // <br> で 分かれた 文を 1つずつの はこに する（行の 長さを 文ごとに そろえて、さいごの 行に 1〜3字だけ のこるのを へらす）
  function lines(box) {
    if (!box || box.querySelector(':scope > ol, :scope > ul, :scope > p') || ![...box.childNodes].some(n => n.nodeName === 'BR' || (n.nodeType === 3 && /。\s*\S/.test(n.data)))) return;
    const INL = n => n.nodeType === 3 || (n.nodeType === 1 && /^(SPAN|B|I|U|RUBY|EM|STRONG|SMALL|WBR|SUP|SUB|CODE|KBD)$/.test(n.nodeName) && !n.classList.contains('lsec'));
    let ln = null; const open = at => { ln = document.createElement('span'); ln.className = 'ln'; at.before(ln); };
    [...box.childNodes].forEach(n => { if (n.nodeName === 'BR') { if (ln && ln.textContent.trim()) n.remove(); ln = null; } else if (INL(n)) { if (!ln) { if (!n.textContent.trim()) return; open(n); } ln.append(n); } else ln = null; });
  }
  // 行間（2026-12-22 ユーザー）：同じ 文の 中は せまく、文と 文の 間は 広く。1つの はこに 文が 2つ 以上 ある ときは 文ごとに 分け、文の とちゅうの <br>（「〜は、」「〜を」）は 広げない（.cont）
  const plainOf = el => { const k = el.cloneNode(true); k.querySelectorAll('rt,rp').forEach(x => x.remove()); return k.textContent.replace(/[\s\u2060\u200b]+/g, ''); };
  const mid = s => /[、，・はがをにでとのも]$/.test(s);
  function sents(box) {
    if (!box) return;
    [...box.querySelectorAll(':scope > .ln')].forEach(ln => { let d = 0, cur = ln;
      [...ln.childNodes].forEach(n => { if (n.nodeType !== 3) { if (cur !== ln) cur.append(n); d += (n.textContent.match(/[（「『(]/g) || []).length - (n.textContent.match(/[）」』)]/g) || []).length; return; }
        for (let t = n, go = true; go;) { go = false; if (cur !== ln) cur.append(t); for (let k = 0; k < t.data.length; k++) { const c = t.data[k]; if (/[（「『(]/.test(c)) d++; else if (/[）」』)]/.test(c)) d--; else if (c === '。' && d <= 0) {
          const rest = t.splitText(k + 1); rest.data = rest.data.replace(/^\s+/, ''); const more = cur === ln ? [...ln.childNodes].slice([...ln.childNodes].indexOf(t) + 1).some(x => x.textContent.trim()) : rest.data || [...ln.childNodes].some((x, i, a) => a.indexOf(n) < i && x.textContent.trim());
          if (!more) { rest.remove(); break; } const nx = document.createElement('span'); nx.className = 'ln'; cur.after(nx); cur = nx; nx.append(rest); t = rest; go = true; break; } } } }); });
    [...box.querySelectorAll(':scope > .ln')].forEach(ln => { if (!ln.textContent.trim()) return ln.remove(); const p = ln.previousElementSibling; if (p && p.classList.contains('ln') && mid(plainOf(p))) ln.classList.add('cont'); });
  }
  // ならびの 改行（2026-12-22 ユーザー「改行と 行間 変えてね・読みにくい」）
  // 全角の 空白で ならべた ことば（I → am　You → are）は、1行に 入らない とき、1つずつの 行に する。とちゅうで 折らない。「A → B」だけの ならびは 矢印を そろえる
  const cut = (nodes, c) => {   // nodes を 字 c の ところで 分ける（<span class="big"> などの 中でも 分ける）
    const out = [[]]; nodes.forEach(n => {
      if (n.nodeType === 3) { n.data.split(c).forEach((t, i) => { if (i) out.push([]); if (t) out[out.length - 1].push(document.createTextNode(t)); }); return; }
      if (n.nodeType === 1 && /^(SPAN|B)$/.test(n.nodeName) && !/nowrap|inline-block|overline/.test(n.getAttribute('style') || '') && !n.matches('.fr') && [...n.childNodes].some(x => (x.nodeType === 3 && x.data.includes(c)) || (x.nodeType === 1 && /^(SPAN|B)$/.test(x.nodeName) && !x.matches('.fr') && !x.hasAttribute('style') && x.textContent.includes(c)))) {
        cut([...n.childNodes], c).forEach((g, i) => { if (i) out.push([]); if (g.some(x => x.textContent.trim())) { const k = n.cloneNode(false); k.append(...g); out[out.length - 1].push(k); } }); return; }
      out[out.length - 1].push(n); });
    return out; };
  const txt = g => g.map(x => x.nodeType === 3 ? x.data : plainOf(x)).join('').replace(/[\s\u2060\u200b]+/g, '');
  function explode(box) {   // <span class="big">A<br>B</span> → 2つに 分ける（lines が 行に できる ように）
    if (!box) return; [...box.children].forEach(n => { if (!n.matches('span.big, b') || ![...n.children].some(x => x.nodeName === 'BR')) return; const gs = [[]]; [...n.childNodes].forEach(x => x.nodeName === 'BR' ? gs.push([]) : gs[gs.length - 1].push(x));
      const f = document.createDocumentFragment(); gs.forEach((g, i) => { if (i) f.append(document.createElement('br')); const k = n.cloneNode(false); k.append(...g); if (k.textContent.trim()) f.append(k); }); n.replaceWith(f); });
  }
  // 「→」だけ・「と」だけ・「1192年」だけの ものは、となりと 1つに する（点検 2026-12-22・v=696）
  const glue = gs => gs.reduce((o, g) => { const p = o[o.length - 1], t = p ? txt(p) : ''; if (p && (t === '→' || p.tie || txt(g) === 'と' || /^(紀元前|前)?\d{1,4}年(ごろ)?$/.test(t))) { p.push(document.createTextNode(' '), ...g); p.tie = txt(g) === 'と'; } else o.push(g); return o; }, []);
  const turned = el => { const g = document.createRange(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('rt,rp,svg') ? 2 : 1 }); let n, p = null; while ((n = tw.nextNode())) for (let k = 0; k < n.data.length; k++) { if (/[\s\u2060\u200b]/.test(n.data[k])) continue; g.setStart(n, k); g.setEnd(n, k + 1); const b = g.getClientRects()[0]; if (!b || !b.width) continue; if (p && b.left < p.left - 2 && b.bottom > p.bottom + b.height * .5) return true; p = b; } return false; };
  // 空らんの（　　）を 2つに 切らない（v699：「（」だけの 行が できて いた）
  const blank = root => { const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,rt,rp,pre,input,textarea') ? 2 : 1 }); let n; while ((n = tw.nextNode())) if (/[（(][\s\u3000]+[）)]/.test(n.data)) n.data = n.data.replace(/([（(])[\s\u3000]+(?=[）)])/g, '$1' + '\u00a0'.repeat(6)); };
  // 「A → B」の ならびの 大きい 字が 折れる ときは、ならび ごと 少し 小さく（v699）
  const prsfit = root => root.querySelectorAll('.prsg').forEach(g => { if (!g.querySelector('.big')) return; for (const z of ['', '.9em', '.8em', '.72em']) { g.style.fontSize = z; if (![...g.querySelectorAll('.prsa,.prsb')].some(turned)) return; } g.style.fontSize = ''; });
  // プログラムの 命令（<pre>）が スマホの 幅に 入らない ときは、字を 小さく。12px でも だめなら 折る（v699：右が 切れて 読めなかった）
  const prefit = root => root.querySelectorAll('pre').forEach(e => { let z = parseFloat(getComputedStyle(e).fontSize); if (!e.clientWidth) return; while (e.scrollWidth > e.clientWidth + 1 && z > 12) e.style.fontSize = (z = Math.max(12, z - 1)) + 'px'; if (e.scrollWidth > e.clientWidth + 1) e.style.whiteSpace = 'pre-wrap'; });
  // 問題文の 表が スマホの 幅に 入らない ときは、余白と 字を 小さく（v699：「10」が「1」「0」の 2行に なって いた）。将棋の 盤と エクセルの 表は べつの しくみ
  const tabfit = (root, box, pad) => root.querySelectorAll('table:not(.sg):not(.xl)').forEach(t => { if (t.parentElement.closest('table:not(.ckbig)')) return; const w = (box || t.parentElement).clientWidth - pad, over = () => t.offsetWidth > w || t.scrollWidth > w + 1; if (w <= 0 || !over()) return; const cs = [...t.querySelectorAll('td, th')].map(c => [c, parseFloat(getComputedStyle(c).fontSize)]); t.classList.add('tight'); for (const z of [.92, .84, .76, .7, .64, .58, .52, .46]) { if (!over() || Math.min(...cs.map(x => x[1])) * z < 10) return; cs.forEach(([c, f]) => { c.style.fontSize = f * z + 'px'; }); } });
  // 大きな 英語の 長い 語（Congratulations! など）を 途中で 切らない（v699）
  const wordfit = root => root.querySelectorAll('.big').forEach(b => { const g = document.createRange(), cutw = () => { const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) for (const m of n.data.matchAll(/[A-Za-z][A-Za-z'’]{5,}/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const c = [...g.getClientRects()].filter(x => x.width > 1); if (c.length > 1 && c[c.length - 1].top - c[0].top > 5) return true; } return false; }; if (!cutw()) return; const z0 = parseFloat(getComputedStyle(b).fontSize); for (const z of [.92, .85, .78, .72, .65, .58]) { b.style.fontSize = z0 * z + 'px'; if (!cutw()) return; } });
  function segs(box) {
    if (!box || /^(OL|UL|TABLE)$/.test(box.nodeName)) return;
    // 「→」を 行の おわりに のこさない（つぎの ことばと 同じ 行に。点検 2026-12-22・v=696）
    { const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,rt,rp,pre,button') ? 2 : 1 }); let n; while ((n = tw.nextNode())) if (/→ /.test(n.data)) n.data = n.data.replace(/→ +/g, '→\u00a0'); }
    const L = box.querySelector(':scope > .ln') ? [...box.querySelectorAll(':scope > .ln')] : box.querySelector('div,table,svg,ol,ul') ? [] : [box];
    const item = (g, cls) => { const s = document.createElement('span'); s.className = cls; s.append(...g); const tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); let n, f = null, l = null; while ((n = tw.nextNode())) if (n.data.trim()) { f = f || n; l = n; } else if (!f) n.data = ''; if (f && cls !== 'prsm') { f.data = f.data.trimStart(); l.data = l.data.trimEnd(); } return s; };
    let grid = null; L.forEach(ln => { if (ln.querySelector('svg,button,input')) { grid = null; return; }
      const has = plainOf(ln).length && /\S\u3000+\s*\S/.test(ln.textContent), kids = has ? glue(cut([...ln.childNodes].map(n => n.cloneNode(true)), '\u3000').filter(g => txt(g))) : [[...ln.childNodes].map(n => n.cloneNode(true))].flat(1).length ? [[...ln.childNodes].map(n => n.cloneNode(true))] : [];
      // 数字だけの ならび（30　40　50　60）は、1行に 1つに しない（点検 2026-12-22・v=696）
const NUM = /^[\d□○？.,]{1,6}$/, bigs = kids.map(g => g.findIndex(x => x.nodeType === 1 && NUM.test(txt([x]))));
      if (kids.length > 2 && bigs.every((k, q) => k >= 0 && (!q || !txt(kids[q].slice(0, k))) && (q === kids.length - 1 || !txt(kids[q].slice(k + 1))))) {
        grid = null; const L_ = kids.length - 1, head = kids[0].slice(0, bigs[0]), tail = kids[L_].slice(bigs[L_] + 1), row = document.createElement('span'); row.className = 'nums'; row.append(...kids.map((g, q) => g[bigs[q]]));
        ln.replaceChildren(...[txt(head) && item(head, 'lsg'), row, txt(tail) && item(tail, 'lsg')].filter(Boolean)); ln.classList.add('lst'); return; }
      if (kids.filter(g => /^([^：]{1,8}：)?[\d□○？.,]{1,6}$/.test(txt(g))).length > 2) { grid = null; return; }
      const ar = kids.map(g => cut(g.map(n => n.cloneNode(true)), '→').filter(x => txt(x))), pair = ar.length && ar.every((x, i) => x.length === 2 && (txt(kids[i]).match(/→/g) || []).length === 1 && !/[。、]/.test(txt(kids[i])) && txt(x[0]).length <= 18 && txt(x[1]).length <= 14);
      if (!((kids.length > 1 && (pair || turned(ln))) || (pair && grid))) { grid = null; return; }
      if (pair) { const old = grid; grid = grid || item([], 'prsg'); ar.forEach(([a, b]) => grid.append(item(a, 'prsa'), item([document.createTextNode('→')], 'prsm'), item(b, 'prsb'))); if (old) ln.remove(); else { ln.replaceChildren(grid); ln.classList.add('lst'); } }
      else { grid = null; ln.replaceChildren(...kids.map(g => item(g, 'lsg'))); ln.classList.add('lst'); } });
  }
  // 見本の 文の あとの 訳（I am Ken.（わたしは ケンです。））は、下の 行に 小さく。文の 中の 大きい ことばは、まわりと 同じ くらいの 大きさに
  function tone(box) {
    if (!box) return; (box.querySelector(':scope > .ln') ? [...box.querySelectorAll(':scope > .ln')] : box.querySelector('div,table,svg,ol,ul') ? [] : [box]).forEach(ln => { const n = [...ln.childNodes].filter(x => x.textContent.trim()); if (n.length < 2 || ln.matches('.lst')) return;
      if (n[0].nodeType === 1 && n[0].matches('.big') && /^[A-Za-z][A-Za-z ,.'’!?]+$/.test(n[0].textContent.trim()) && /^（[^（）]+）$/.test(txt(n.slice(1)))) { const s = document.createElement('span'); s.className = 'lstr'; s.append(...n.slice(1)); ln.append(s); return; }
      const rest = n.filter(x => !(x.nodeType === 1 && x.matches('.big'))); if ((txt(rest).match(/[ぁ-ん]/g) || []).length > 2) ln.querySelectorAll(':scope > .big').forEach(b => { if (!b.querySelector('.fr, [style*="inline-block"]')) b.classList.add('inl'); }); });
  }
  // みじかい「 」（ ）の 中（「〜に います」）では 折らない
  function keep(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,rt,rp,pre,table') ? 2 : 1 }); let n, cs = [], pr = null; const blk = x => x.parentElement.closest('div,p,li,.ln,.lsg,.prsa,.prsb,.lstr'), flush = () => { const st = []; cs.forEach((x, i) => { if (/[「（]/.test(x.c)) st.push(i); else if (/[」）]/.test(x.c) && st.length) { const a = st.pop(); if (i - a <= 8) for (let k = a; k < i; k++) if (cs[k].c === ' ') cs[k].n.replaceData(cs[k].k, 1, '\u00a0'); } }); cs.forEach((x, i) => { if (x.c === ' ' && i && /[」）]/.test(cs[i - 1].c) && /^[ぁ-ん]{1,2}([ 、。]|$)/.test(cs.slice(i + 1, i + 4).map(y => y.c).join(''))) x.n.replaceData(x.k, 1, '\u00a0'); }); cs = []; };
    while ((n = tw.nextNode())) { if (pr && blk(pr) !== blk(n)) flush(); for (let k = 0; k < n.data.length; k++) { const c = n.data[k]; cs.push({ c, n, k }); } pr = n; } flush();
    const t2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: x => x.parentElement.closest('svg,rt,rp,pre') ? 2 : 1 }), ms = []; while ((n = t2.nextNode())) if (n.data.includes('・')) ms.push(n); ms.forEach(x => { x.data = x.data.replace(/(\S)・/g, '$1\u2060・'); }); const t3 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: x => x.parentElement.closest('svg,rt,rp,pre') ? 2 : 1 }); while ((n = t3.nextNode())) if (/[」）〜][ぁ-ん一-鿿]/.test(n.data)) n.data = n.data.replace(/([」）])(?=[ぁ-ん])|(〜)(?=[ぁ-ん一-鿿])/g, '$&\u2060');   // 行の はじめに「・」を 出さない
  }
  // 話しかける 講義の 式：入らない ときは 字を 小さく、それでも だめなら 折る
  function talkfit(p) { p.querySelectorAll('.talk > :is(.teq, .torg)').forEach(e => { const w = () => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), c = getComputedStyle(e); return r.width > e.parentElement.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + 1; }; if (!w()) return; const z = parseFloat(getComputedStyle(e).fontSize); for (const s of [.92, .85, .78, .72, .66]) { e.style.fontSize = z * s + 'px'; if (!w()) return; } e.style.whiteSpace = 'normal'; }); }
  // 題（はじめの 太い 字だけの 行）と、表の 前の 説明を 見わけられる ように する（2026-12-22 ユーザー「どれが タイトルで どれが 本文か わかりにくい」）
  function heads(pc) {
    const box = pc.firstElementChild; if (!box) return; const b0 = [...box.childNodes].find(x => x.nodeType !== 3 || x.data.trim()); if (b0 && b0.nodeName === 'B' && b0.nextElementSibling && b0.nextElementSibling.matches('table') && b0.nextSibling === b0.nextElementSibling) { const w = document.createElement('span'); w.className = 'ln'; b0.before(w); w.append(b0); } const L = [...box.children], t = L[0], tb = L.find(x => x.matches('table, .wl')), memo = pc.parentElement.querySelector('.ptop .lh.memo');
    let k = 0; if (t && t.matches('.ln')) { const n = [...t.childNodes].filter(x => x.nodeType !== 3 || x.data.trim()), last = n[1];
      if (n[0] && n[0].nodeName === 'B' && (n.length === 1 || (n.length === 2 && last.nodeType === 3 && /^\s*（[^（）]*）\s*$/.test(last.data)))) { t.classList.add('ttl'); k = 1; if (last) { const s = document.createElement('small'); s.textContent = last.data.trim().replace(/^（(\d+\/\d+)）$/, '$1'); last.replaceWith(s); } } }
    if (tb && (k || memo)) for (const x of L.slice(k, L.indexOf(tb))) { if (!x.matches('.ln')) break; x.classList.add('exp'); }
  }
  // 問題文：文と 文の 間の <br> を、少し 高さの ある 切れ目に かえる
  function gaps(q) {
    [...q.childNodes].forEach(n => { if (n.nodeName !== 'BR') return; const a = n.previousSibling, b = n.nextSibling, ok = x => x && (x.nodeType === 3 ? x.data.trim() : /^(SPAN|B|I|U|RUBY|EM|STRONG|WBR)$/.test(x.nodeName) && x.className !== 'qgap'); if (!ok(a) || !ok(b)) return;
      let s = ''; for (let x = a; x && x.nodeName !== 'BR' && x.className !== 'qgap'; x = x.previousSibling) s = (x.nodeType === 3 ? x.data : plainOf(x)) + s; if (mid(s.replace(/[\s\u2060\u200b]+/g, ''))) return;
      const g = document.createElement('span'); g.className = 'qgap'; n.replaceWith(g); });
  }
  // 文の さいごの ことばが 4字 以下なら、1つ 前の ことばと はなさない（さいごの 行が 1〜3字だけに ならない）
  function tail(box) {
    (box.querySelector('.ln') ? [...box.querySelectorAll(':scope > .ln')] : [box]).forEach(el => {
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('rt,rp,svg,table') ? 2 : 1 }), xs = []; let n; while ((n = tw.nextNode())) xs.push(n);
      let c = 0, hit = null;
      for (let i = xs.length - 1; i >= 0 && !hit; i--) for (let k = xs[i].data.length - 1; k >= 0; k--) { if (/\s/.test(xs[i].data[k])) { if (c) { hit = [xs[i], k]; break; } } else if (!/[。、）」\u2060]/.test(xs[i].data[k])) c++; }
      if (hit && c <= 4 && el.textContent.replace(/[\u2060]/g, '').slice(0).split(/\s+/).filter(Boolean).slice(-2)[0].length + c <= (box.parentElement.classList.contains('short') ? 7 : 12)) { const [x, k] = hit; x.data = x.data.slice(0, k) + '\u00a0' + x.data.slice(k + 1); }
    });
  }
  // 大きな 字の 短い ページ：行の はじめが 「。」や、さいごの 行が 1〜3字だけに なる ときは、字を 少しずつ 小さく する（1.45em → 1.1em まで）
  function bad(p) {
    const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('rt,rp') ? 2 : 1 }), g = document.createRange(); let n, last = null, row = '', rows = 0, ng = false, ln = null; const end = () => { if (rows > 0 && row.replace(/[。、]/g, '').length <= 3) ng = true; };
    while ((n = tw.nextNode())) for (let k = 0; k < n.data.length; k++) { const c = n.data[k]; if (/[\s\u2060]/.test(c)) continue; g.setStart(n, k); g.setEnd(n, k + 1); const b = g.getClientRects()[0]; if (!b) continue; const l = n.parentElement.closest('.ln');
      if (last && l !== ln) { end(); row = ''; rows = 0; } else if (last && b.left < last.left - 2 && b.bottom > last.bottom + 6) { if (/[。、）」]/.test(c)) ng = true; row = ''; rows++; }
      row += c; last = b; ln = l; }
    end(); return ng || (seen.get(p) || []).some(folded) || p.scrollWidth > p.clientWidth + 2;
  }
  function fit(p) { if (!p.classList.contains('short') || !p.clientWidth || !bad(p)) return; for (const s of [1.38, 1.3, 1.22, 1.15, 1.1]) { p.style.fontSize = s + 'em'; if (!bad(p)) return; } p.style.fontSize = ''; }
  // 折り返した あとも「→」が 行の おわりに のこって いたら、「→」から つぎの 行に する（点検 2026-12-22・v=697）
  function arrows(p) {
    if (!p.textContent.includes('→')) return;
    for (let z = 0; z < 12; z++) {
      const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,rt,rp,pre,button') ? 2 : 1 }), g = document.createRange(); let n, last = null, hit = null;
      while (!hit && (n = tw.nextNode())) for (let k = 0; k < n.data.length; k++) { if (/[\s\u2060\u200b]/.test(n.data[k])) continue; g.setStart(n, k); g.setEnd(n, k + 1); const c = g.getClientRects()[0]; if (!c || !c.width) continue; const bl = n.parentElement.closest('td,th,.ln,.lsg,.prsg,div,p');
        const nw = !last || last.bl !== bl || c.left < last.c.left - 2 && c.bottom > last.c.bottom + 8;
        if (nw) { if (last && last.bl === bl && last.ch === '→' && !last.head) { hit = last; break; } }
        last = { ch: n.data[k], n, k, c, bl, head: nw }; }
      if (!hit) return;
      const br = document.createElement('br'); if (hit.k === 0) hit.n.before(br); else hit.n.splitText(hit.k).before(br);
    }
  }
  const run = () => { if (!document.body || !document.body.classList.contains('kid')) return;
    document.querySelectorAll('.lecture .pc:not([data-wb])').forEach(p => { p.dataset.wb = 1; try { const bx = p.firstElementChild, tk = p.querySelector('.talk'); blank(p); if (!tk) explode(bx); lines(bx); sents(bx); if (!tk) { segs(bx); tone(bx); } keep(p); heads(p); if (p.firstElementChild && !p.querySelector('table,.kbd')) tail(p.firstElementChild); formula(p); wrap(p); cells(p); slim(p); prsfit(p); fit(p); unfm(p); marksUp(p); prefit(p); p.querySelectorAll('.q.ex').forEach(q => tabfit(q, q, 40)); wordfit(p); if (tk) talkfit(p); arrows(p); const de = document.documentElement; if (p.querySelector('.ln + .ln, table + .ln') && de.scrollHeight > innerHeight + 2) p.classList.add('sgap'); /* 1画面に 入らない ときは、文と 文の 間を 少し つめる */ } catch (e) { console.warn('講義の 折り返し', e); } });
    document.querySelectorAll('main.center > .q:not([data-wb])').forEach(p => { p.dataset.wb = 1; try { blank(p); formula(p); wrap(p); cells(p); slim(p); unfm(p); marksUp(p); arrows(p); gaps(p); prefit(p); tabfit(p, p, 20); wordfit(p); } catch (e) { console.warn('問題の 折り返し', e); } });
    // えらぶ ボタンの 長い ことばも、文節で 折る（「帝国憲｜法」と 切れて いた）
    document.querySelectorAll('.pickb:not([data-wb])').forEach(p => { p.dataset.wb = 1; try { if (!p.querySelector('svg,img,table')) wrap(p); } catch (e) { console.warn('ボタンの 折り返し', e); } }); };
  if (typeof MutationObserver === 'function' && typeof document === 'object') new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
  window.LecLay = { fmt, run, prefit, wrap, tabfit, wordfit };
})();
