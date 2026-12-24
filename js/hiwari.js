// 日割り（固定メニュー。2026年12月22日 ユーザー「日割りも してほしい」・v=690）。決まりは ROOT\検討メモ_Eラーニングの固定メニュー（2026-12-15）.md
// ・1セット＝3回。「○年 ○セット目」で 数える（日付では ない）。セットが おわると 1つ 進む。中身は hiwari_data.js（Eラーニング\日割り の 下書き。先生の 確認 前）
// ・ルト：1回ごとに 1。3回とも 合格で 合計 5、3回とも まんてんで 合計 6（仮。社長の 確認 前）。1日 1セットまで（長い 休みは 2セット）。そのあとは ルトなしで 進める
// ・不合格・無効（無効を 不合格と 同じに するのは 仮）：その日の 4回目で やり直し。のこりは つぎの 日。3つ たまったら、つぎの 日は 3回とも やり直し（続けて 2日まで・セットは 進まない）
// ・同じ 勉強で 2日 続けて 不合格なら、先生の「今日」に 出して、「教えた」を 押すまで 子どもには 出さない
// ・スマホ・タブレットでは パソコンと 音楽を とばして、セットは 進める。とばした 回は、つぎに パソコンで 入った ときに 出す
// しくみ：どこまで やったかは、記録（attempts）に つけた しるし hi={g,n,i}（学年・セット・何番め）から 毎回 数える。re＝やり直し、R＝やり直しの 日
//         Store の hiwari[子ども] = { start:{g,n,at}（先生が 変えた とき）, skip:{'g:n:i':時刻}, taught:{単元:時刻} }
// まだ 入れて いない：家で やった 回の ルトなし（試作品は 家か ROOTかを 見わけられない）、おくれの 数を セットで 出す（予定の 決め方が 未決）
const Hiwari = (() => {
  const RUTO = { all: 2, perfect: 3 }, STACK = 3, RDAYS = 2;
  const kidOf = id => Store.get().users.find(u => u.id === id);
  const setsOf = g => HIWARI[g] || [];
  const box = kid => { const S = Store.get(); S.hiwari = S.hiwari || {}; const b = S.hiwari[kid] = S.hiwari[kid] || {}; b.skip = b.skip || {}; b.taught = b.taught || {}; return b; };
  const read = kid => ({ skip: {}, taught: {}, ...((Store.get().hiwari || {})[kid] || {}) });
  const good = a => a.passed && !a.invalid;
  const quota = () => holiday() ? 2 : 1;
  const active = (c = me) => !!c && c.role === 'child' && !c.label && c.grade >= 1 && c.grade <= 6;
  const key = (g, n, i) => `${g}:${n}:${i}`;
  const main = u => ['math', 'kanken', 'x6'].includes(UNITS[u].subject);   // 国語・算数を 先に

  // 記録から、いまの ようすを 出す
  function state(kid) {
    const c = kidOf(kid), b = read(kid), all = Store.attemptsOf(kid), today = Store.today(), T = all.filter(a => a.hi);
    const from = b.start ? b.start.at : '', slots = {};
    for (const a of T) if (!a.hi.re && !a.hi.R && a.at > from) { const k = key(a.hi.g, a.hi.n, a.hi.i); if (!slots[k]) slots[k] = a; }
    const isDone = (g, n, i) => !!slots[key(g, n, i)] || !!b.skip[key(g, n, i)];
    const setDone = (g, n) => setsOf(g)[n].every((u, i) => isDone(g, n, i));
    // いまの セット。学年が 上がっても、前の 学年の のこりから 続ける（先生が 変えられる）
    let g = c.test ? c.grade : b.start ? b.start.g : (T.find(a => !a.hi.re && !a.hi.R) || { hi: { g: c.grade } }).hi.g, n = b.start && b.start.g === g ? b.start.n : 0, wait = false, end = false;
    for (;;) {
      while (n < setsOf(g).length && setDone(g, n)) n++;
      if (n < setsOf(g).length) break;
      if (g >= 9) { end = true; break; }
      if (g <= 6 && !finPassed(all, g)) { wait = true; break; }   // 学年の 仕上げに 合格してから つぎの 学年へ
      g++; n = 0;
    }
    // やり直し：不合格の まま、あとで 合格して いない もの。2日 続けて 不合格は 先生に あずける
    const by = {}; for (const a of T) (by[a.unit] = by[a.unit] || []).push(a);
    const pend = [], alert = [];
    for (const u in by) {
      if (!UNITS[u]) continue;
      const okAt = all.filter(a => a.unit === u && good(a)).reduce((m, a) => a.at > m ? a.at : m, ''), ng = by[u].filter(a => a.at > okAt); if (!ng.length) continue;
      const fresh = ng.filter(a => a.at > (b.taught[u] || '')), days = [...new Set(fresh.map(a => a.day))], last = ng[ng.length - 1];
      (days.length >= 2 ? alert : pend).push({ unit: u, at: ng[0].at, last, days, ng: fresh });
    }
    pend.sort((x, y) => (main(y.unit) - main(x.unit)) || (x.at < y.at ? -1 : 1));
    const td = T.filter(a => a.day === today), doneSets = new Set();
    for (const a of td) if (!a.hi.re && !a.hi.R && !a.hi.late && slots[key(a.hi.g, a.hi.n, a.hi.i)] === a && setDone(a.hi.g, a.hi.n)) doneSets.add(key(a.hi.g, a.hi.n, ''));
    // やり直しの 日：きのうまでに 3つ たまって いて、セットの とちゅうでは なく、続けて 2日を こえない
    const rd = td.filter(a => a.hi.R), days = [...new Set(T.filter(a => a.day < today).map(a => a.day))].sort().slice(-RDAYS);
    const rrow = days.length === RDAYS && days.every(d => T.some(a => a.day === d && a.hi.R));
    const old = pend.filter(p => p.at < (td[0] ? td[0].at : '9') && p.last.day < today), begun = !end && !wait && setsOf(g)[n].some((u, i) => slots[key(g, n, i)]);
    const rlist = rd.length ? rd[0].hi.list : !rrow && !td.length && !begun && old.length >= STACK ? old.slice(0, STACK).map(p => p.unit) : null;
    const rdone = !!rlist && rlist.every(u => rd.some(a => a.unit === u));
    const reDone = td.filter(a => a.hi.re).length, setsToday = doneSets.size + (rdone ? 1 : 0);
    const late = isPhone() ? null : Object.keys(b.skip).filter(k => !slots[k] && b.skip[k] > from).sort((x, y) => b.skip[x] < b.skip[y] ? -1 : 1).map(k => { const [G, N, I] = k.split(':').map(Number); return { unit: (setsOf(G)[N] || [])[I], hi: { g: G, n: N, i: I, late: true } }; }).find(x => x.unit) || null;
    // ルトが つく 回の 数（1日 3回・長い 休みは 6回）
    const paid = td.filter(a => !a.hi.re && a.kind === 'ruto').length;
    return { c, all, T, td, g, n, wait, end, pend, alert, slots, rlist, rdone, reDone, setsToday, late, paid, begun, more: sessionStorage.getItem('hiMore') === `${kid}|${today}|${setsToday}` };
  }
  // きょうの 3回：[{ unit, hi, a（やった 記録）, skip }]
  function rows(s) {
    if (s.rlist && !s.rdone) return s.rlist.map((u, i) => ({ unit: u, hi: { R: true, i, list: s.rlist }, a: s.td.find(a => a.hi.R && a.unit === u) }));
    if (s.wait || s.end) return [];
    return setsOf(s.g)[s.n].map((u, i) => ({ unit: u, hi: { g: s.g, n: s.n, i }, a: s.slots[key(s.g, s.n, i)], skip: hideUnit(u) }));
  }
  const retry = s => s.setsToday && s.reDone < quota() && s.pend.length ? { unit: s.pend[0].unit, hi: { re: true } } : null;
  const resting = s => s.setsToday >= quota() && !s.more && !(s.begun);
  // つぎに やる もの。なければ null
  function next(s = state(me.id)) { return resting(s) ? null : rows(s).find(r => !r.a && !r.skip) || null; }

  // スマホ：のこりが パソコン・音楽だけに なったら、とばして 進める
  function sweep(kid) {
    if (!isPhone()) return;
    const s = state(kid); if (s.wait || s.end || (s.rlist && !s.rdone) || !s.begun) return;
    const r = rows(s); if (r.every(x => x.a || x.skip) && r.some(x => !x.a)) { const b = box(kid), at = new Date().toISOString(); r.forEach(x => { if (!x.a) b.skip[key(x.hi.g, x.hi.n, x.hi.i)] = at; }); Store.save(); }
  }

  // ---- 採点（app.js の grade から）。メニューの 回だけ ルトを きめる ----
  const special = u => u.kind === 'fin' || u.kind === 'sofuku' || u.kind === 'all' || u.exam || u.big;   // 仕上げ・まとめは いまの ルトの まま
  function judge(o, hi) {
    if (!active()) return Rules.judge(o);
    if (!hi) {
      const r = Rules.judge({ ...o, history: o.history.filter(a => !a.hi || a.unit === o.unit.id) });
      if (!special(o.unit) && r.kind === 'ruto') Object.assign(r, { kind: 'practice', ruto: 0, bonus: 0, notes: ['メニューの ほかの 勉強'] });
      return r;
    }
    const s = state(me.id), r = Object.assign(Rules.judge({ ...o, history: [] }), { hi, bonus: 0, notes: [] }), v = r.invalid ? 0 : 1;
    if (r.invalid) r.notes.push(r.invalid + '（無効）');
    if (hi.re) {   // 4回目で 合格したら、その 回を「合格」に 数え直す（同じ 日の セットだけ）
      r.ruto = 0; r.notes.push('やり直し');
      const f = s.td.find(a => a.unit === o.unit.id && !a.hi.re && !a.hi.late && !good(a));
      if (f && good(r)) { const m = mates(s, f); if (m && m.every(a => a === f || good(a) || s.td.some(b => b.hi.re && b.unit === a.unit && good(b))) && m.every(a => a.kind === 'ruto' && a.day === o.day)) { r.ruto = RUTO.all; r.notes.push('3回とも 合格'); } }
      return r;
    }
    if (s.paid >= 3 * quota()) { r.kind = 'practice'; r.ruto = 0; r.notes.push('きょうの ルトは おしまい'); return r; }
    r.ruto = v;
    const m = hi.late ? null : mates(s, r);
    if (m && m.every(a => a.kind === 'ruto')) { const add = m.every(a => a.perfect && !a.invalid) ? RUTO.perfect : m.every(good) ? RUTO.all : 0; if (add) { r.ruto += add; r.notes.push(add === RUTO.perfect ? '3回とも まんてん' : '3回とも 合格'); } }
    return r;
  }
  // 同じ セットの 記録（そろって いなければ null）。a は まだ 記録に 入って いなくても よい
  function mates(s, a) {
    const h = a.hi, l = h.R ? h.list.map(u => a.unit === u ? a : s.td.find(x => x.hi.R && x.unit === u)) : setsOf(h.g)[h.n].map((u, i) => i === h.i ? a : s.slots[key(h.g, h.n, i)]);
    return l.every(Boolean) ? l : null;
  }

  // ---- 子どもの 画面 ----
  let list = [];
  const go = k => { const r = list[k]; if (r) startUnit(r.unit, r.hi); };
  const setName = s => s.rlist && !s.rdone ? R('やりなおしの {日|ひ}') : R(`${s.g <= 6 ? `${s.g}{年|ねん}` : `{中|ちゅう}${s.g - 6}`}　${s.n + 1}セット{目|め}`);
  const nm = u => nowrapParen(R(UNITS[u].name));
  function home(mission) {
    sweep(me.id);
    const s = state(me.id), rest = resting(s), rs = rest ? [] : rows(s), nx = rs.find(r => !r.a && !r.skip), re = retry(s);
    list = [...rs]; const add = r => list.push(r) - 1;
    const line = (r, tag, k) => `<button class="unit s-${UNITS[r.unit].subject}" onclick="Hiwari.go(${k})">${SUBJ_ICO[UNITS[r.unit].subject] || ''}<span class="nm">${nm(r.unit)}</span><span class="tag">${tag}</span></button>`;
    let h = `<h2 class="hiday">${R('きょうの {勉強|べんきょう}')}${rest || !rs.length ? '' : `<small>${setName(s)}</small>`}</h2>`;
    if (nx) h += `<div class="rec-main">${mission(nx.unit, '', `Hiwari.go(${rs.indexOf(nx)})`)}</div>
      <div class="units rec-sub hirow">${rs.map((r, i) => r === nx ? '' : r.a ? `<div class="unit hidone ${s.pend.some(x => x.unit === r.unit) ? 'again' : ''} s-${UNITS[r.unit].subject}">${SUBJ_ICO[UNITS[r.unit].subject] || ''}<span class="nm">${nm(r.unit)}</span><span class="tag">${good(r.a) || !s.pend.some(x => x.unit === r.unit) && !s.alert.some(x => x.unit === r.unit) ? ICO.check + R('おわり') : R('あとで もう{一度|いちど}')}</span></div>`
        : r.skip ? `<div class="unit hidone s-${UNITS[r.unit].subject}">${SUBJ_ICO[UNITS[r.unit].subject] || ''}<span class="nm">${nm(r.unit)}</span><span class="tag">${R('パソコンで')}</span></div>` : line(r, '', i)).join('')}</div>`;
    else if (rest) h += `<div class="hiend">${ICO.check}<b>${R('きょうの {分|ぶん}は おしまい')}</b>${s.wait || s.end ? '' : `<button onclick="Hiwari.more()">${R('もう 1セット')}</button>`}</div>`;
    else h += `<div class="hiend">${ICO.check}<b>${s.wait ? R(`${s.g}{年|ねん}の セットは ぜんぶ おわり`) : R('ぜんぶ おわり')}</b></div>`;
    const ex = [re && [re, R('やりなおし')], s.late && [s.late, R('まえの のこり')]].filter(Boolean);
    if (ex.length) h += `<div class="units rec-sub hiex">${ex.map(([r, t]) => line(r, t, add(r))).join('')}</div>`;
    return h;
  }
  const more = () => { sessionStorage.setItem('hiMore', `${me.id}|${Store.today()}|${state(me.id).setsToday}`); showTop(); };
  // 右の「すすみぐあい」：学年の セット（きょうの 3回は 左に 見えるので 出さない。2026-12-22 ユーザー）
  function side() {
    const s = state(me.id), tot = setsOf(s.g).length, n = s.wait || s.end ? tot : s.n;
    return `<div class="pacebig">${ICO.cal}<span>${R(s.g <= 6 ? `${s.g}{年|ねん}の セット` : `{中|ちゅう}${s.g - 6}の セット`)}</span><b>${R(`${tot}セットの うち、${n}セット おわり`)}</b></div>${kidBar(n, tot)}`;
  }
  // 結果の 画面：ルトの 1行と、つぎの ボタン
  const after = r => {
    sweep(me.id);
    const s = state(me.id), nx = next(s), fin = !r.hi.re && !r.hi.late && !!mates(s, r), up = r.ruto > 1;
    const line = r.hi.re && !r.ruto ? '' : r.kind === 'practice' ? R('ルトなしで {進|すす}んだよ') : r.invalid ? R('ルトは 0です') : R(`<b class="big">${r.ruto}</b> ルト もらえたよ`) + (up ? `<br><small>${R(r.notes.some(x => /まんてん/.test(x)) ? '3{回|かい}とも まんてん' : '3{回|かい}とも {合格|ごうかく}')}</small>` : '');
    const re = nx ? null : retry(s);   // 3回 おわって、やり直しが ある ときは、結果の 画面から すぐ できる（2026-12-22）
    list = nx ? [nx] : re ? [re] : [];
    const left = !r.hi.re && !r.hi.late && !fin && !resting(s) ? rows(s).filter(x => !x.a && !x.skip).length : 0;   // きょうは あと 何回（v=700）
    return { line, end: fin, left, btn: nx ? `<button class="primary big rnext" onclick="Hiwari.go(0)">${R('つぎの {勉強|べんきょう}へ')}<br><small>${R(UNITS[nx.unit].name)}</small></button>` : re ? `<button class="primary big rnext" onclick="Hiwari.go(0)">${R('やりなおし')}<br><small>${R(UNITS[re.unit].name)}</small></button>` : '' };
  };
  const has = u => active() && (list.some(r => r.unit === u) || rows(state(me.id)).some(r => r.unit === u));

  // ---- 先生の 画面 ----
  const nowText = kid => { if (!active(kidOf(kid))) return '－'; const s = state(kid); return s.end ? 'ぜんぶおわり' : s.wait ? `${s.g}年おわり（仕上げまち）` : `${s.g <= 6 ? `${s.g}年` : `中${s.g - 6}`} ${s.n + 1}セット目`; };
  const todayText = kid => active(kidOf(kid)) ? `${state(kid).td.filter(a => !a.hi.re).length} / ${3 * quota()}` : '－';
  function alertBlock(kids) {
    const l = kids.filter(active).flatMap(c => state(c.id).alert.map(x => ({ c, ...x }))); if (!l.length) return '';
    return `<div class="summary hialert"><h3>教えてほしい勉強（2日続けて不合格）</h3>${l.map(x => `<p><b>${esc(x.c.name)}</b>　${R(UNITS[x.unit].name)}　${x.ng.map(a => `${+a.day.slice(5, 7)}/${+a.day.slice(8)} ${a.score}点`).join('、')} <button class="primary" onclick="Hiwari.taught('${x.c.id}','${x.unit}')">教えた</button></p>
      <details class="detail"><summary>まちがえた問題を見る</summary>${x.ng.map(a => attemptDetail(a, `${+a.day.slice(5, 7)}/${+a.day.slice(8)}`)).join('')}</details>`).join('')}
      <p class="note">「教えた」を押すと消えて、子どものやり直しにもどります。子どもの画面には出ません。</p></div>`;
  }
  const taught = (kid, u) => { box(kid).taught[u] = new Date().toISOString(); Store.save(); showTeacher('today'); };
  function adminHTML(kid) {
    const c = kidOf(kid); if (!active(c)) return '';
    const s = state(kid), gs = Object.keys(HIWARI).map(Number);
    return `<div class="summary"><h3>日割り（1日3回のメニュー）</h3><p>いま：<b>${nowText(kid)}</b>${s.pend.length ? `　やり直し${s.pend.length}こ` : ''}</p>
      ${s.wait || s.end ? '' : `<ol>${rows(s).map(r => `<li>${R(UNITS[r.unit].name)}${r.a ? `（おわり・${r.a.score}点）` : ''}</li>`).join('')}</ol>`}
      <p><select id="hig">${gs.map(g => `<option value="${g}" ${g === s.g ? 'selected' : ''}>${g <= 6 ? `${g}年` : `中${g - 6}`}（${setsOf(g).length}セット）</option>`).join('')}</select> の <input id="hin" type="number" min="1" value="${Math.min(s.n + 1, setsOf(s.g).length)}" style="width:5em"> セット目から <button onclick="Hiwari.move('${kid}')">ここから始める</button></p></div>`;
  }
  function move(kid) {
    const g = +$('#hig').value, n = Math.round(+$('#hin').value);
    if (!(n >= 1 && n <= setsOf(g).length)) return alert(`1から${setsOf(g).length}までの数を入れてください`);
    box(kid).start = { g, n: n - 1, at: new Date().toISOString() }; Store.save(); tKid = kid; showTeacher('child');
  }
  return { active, state, rows, next, judge, home, side, after, go, more, has, special, nowText, todayText, alertBlock, taught, adminHTML, move, paidOut: () => { const s = state(me.id); return s.paid >= 3 * quota(); } };
})();
