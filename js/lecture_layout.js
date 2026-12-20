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
  function wrap(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,rt,rp,pre,button,input,textarea,.nw,.cnt,.kbd,[style*="nowrap"]') ? 2 : 1 });
    const lim = root.classList.contains('short') ? 6 : 9; let run = [], prev = null, n; const marks = [];
    // ふりがなの ついた 字の となりは、keep-all でも 折れて しまう（読み｜方）。切れ目で ない ところは U+2060 で つなぐ
    const flush = () => { const long = run.length > lim; for (let i = 1; i < run.length; i++) { const a = run[i - 1], b = run[i]; if (long && i > 1 && i < run.length - 2 && can(a.c, b.c)) marks.push({ ...b, t: 'w' }); else if (b.c === '（' && i > 1 && a.n.parentElement.closest('.kcard')) marks.push({ ...b, t: 'w' }); else if (OP.test(a.c) && /[0-9０-９A-Za-z]/.test(b.c)) marks.push({ ...b, t: 'j' }); else if (!/[（「『]/.test(b.c) && a.n !== b.n && (a.n.parentElement.closest('ruby') || b.n.parentElement.closest('ruby')) && a.n.parentElement.closest('ruby') !== b.n.parentElement.closest('ruby')) marks.push({ ...b, t: 'j' }); } run = []; };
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
    if (!box || box.querySelector(':scope > table, :scope > ol, :scope > ul, :scope > p') || ![...box.childNodes].some(n => n.nodeName === 'BR')) return;
    const INL = n => n.nodeType === 3 || (n.nodeType === 1 && /^(SPAN|B|I|U|RUBY|EM|STRONG|SMALL|WBR|SUP|SUB)$/.test(n.nodeName) && !n.classList.contains('lsec'));
    let ln = null; const open = at => { ln = document.createElement('span'); ln.className = 'ln'; at.before(ln); };
    [...box.childNodes].forEach(n => { if (n.nodeName === 'BR') { if (ln && ln.textContent.trim()) n.remove(); ln = null; } else if (INL(n)) { if (!ln) { if (!n.textContent.trim()) return; open(n); } ln.append(n); } else ln = null; });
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
    end(); return ng || p.scrollWidth > p.clientWidth + 2;
  }
  function fit(p) { if (!p.classList.contains('short') || !p.clientWidth || !bad(p)) return; for (const s of [1.38, 1.3, 1.22, 1.15, 1.1]) { p.style.fontSize = s + 'em'; if (!bad(p)) return; } p.style.fontSize = ''; }
  const run = () => { if (!document.body || !document.body.classList.contains('kid')) return;
    document.querySelectorAll('.lecture .pc:not([data-wb])').forEach(p => { p.dataset.wb = 1; try { lines(p.firstElementChild); if (p.firstElementChild && !p.querySelector('table,.kbd')) tail(p.firstElementChild); wrap(p); fit(p); } catch (e) { console.warn('講義の 折り返し', e); } });
    document.querySelectorAll('main.center > .q:not([data-wb])').forEach(p => { p.dataset.wb = 1; try { wrap(p); } catch (e) { console.warn('問題の 折り返し', e); } }); };
  if (typeof MutationObserver === 'function' && typeof document === 'object') new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
  window.LecLay = { fmt, run };
})();
