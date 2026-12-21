// 復習（しおり・ブックマーク。2026年12月17日 ユーザー）。復習＝子どもが 自分で 苦手と 感じた ものを 入れて、あとで やる。宿題＝先生が 見て、足りないと 思う ものを わたす（app.js の assignUnit）
// ・単元の しおり：講義・問題・結果の 画面の 上の「復習に 入れる」ボタン
// ・問題の しおり：答え合わせの 表の、1問ごとの「復習に 入れる」ボタン。あとで その 問題だけを もう一度 とける
// 決まり（仮）：しおりの 問題は ルトなし。Eラーニングの 回・点数・苦手の 計算にも 入れない（Store.addAttempt を よばない）。
// データ：Store の marks[子ども][キー] = { t:'u'|'q', unit, at, on, q }。はずした ときも on:false で のこす（記録の うつしかえで、はずした しおりが もどらない ように）
const Shiori = (() => {
  const MAX = { u: 30, q: 50 };   // 仮。ブラウザの 置き場所が いっぱいに ならない ように
  const ico = on => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-5-6 5z"/></svg>`;
  const inl = ico(false).replace('class="ico"', 'class="ico shin"');   // 文の 中の 印
  const box = () => { const S = Store.get(); S.marks = S.marks || {}; return S.marks[me.id] || (S.marks[me.id] = {}); };
  const list = t => Object.entries(box()).filter(([, m]) => m.on && m.t === t && UNITS[m.unit] && !hideUnit(m.unit)).map(([key, m]) => ({ key, ...m })).sort((a, b) => a.at < b.at ? 1 : -1);
  const uKey = id => 'u|' + id, qUnit = q => q.src && UNITS[q.src] ? q.src : cur.unit.id, keyOf = q => `q|${qUnit(q)}|${qKey(q)}`;
  const isOn = key => !!(box()[key] || {}).on;

  // あとで ひとりで とける 問題だけ（音・リズム・キーボード・盤面・プログラムの 問題は、単元の しおりを つかう）
  const canQ = q => !!q && !(q.tap || q.sound || q.keys || q.arrows || q.term || q.judge) && !Object.values(q).some(v => typeof v === 'function') && me.role === 'child';
  const clean = q => { const c = { ...q }; if (c.autoPicked) { delete c.pick; delete c.pickHTML; delete c.autoPicked; } delete c.pts; delete c.sec; return JSON.parse(JSON.stringify(c)); };

  function set(key, on, m) {
    if (on && Object.values(box()).filter(x => x.on && x.t === m.t).length >= MAX[m.t]) { alert(`ふくしゅうは ${MAX[m.t]}こまで だよ。もう できる ものを はずしてね`); return false; }
    const old = box()[key] || m, at = new Date().toISOString();
    box()[key] = on ? { ...m, at, on: true } : { t: old.t, unit: old.unit, at, on: false };
    Store.save(); return true;
  }
  const face = on => `${ico(on)}<span>${R('{復習|ふくしゅう}')}</span>`;   // 印と「復習」だけ。答え合わせの 1問ごとは 印だけ（CSS .shq）。入れたら 印が ぬりつぶしに なる（2026年12月22日 ユーザー「シンプルに ちっちゃく」・v=689）
  const attr = on => `type="button" aria-pressed="${on}" aria-label="${on ? '復習から はずす' : '復習に 入れる'}" onmousedown="event.preventDefault()"`;
  const paint = (b, on) => { b.innerHTML = face(on); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? '復習から はずす' : '復習に 入れる'); };

  // 単元の 画面の 上の ボタン。まとめテスト・苦手まとめ・総復習・仕上げは 中身が 毎回 かわるので 出さない
  function unitBtn(u) { if (!u || u.kind || me.role !== 'child') return ''; const on = isOn(uKey(u.id)); return `<button class="shiori ${on ? 'on' : ''}" ${attr(on)} onclick="Shiori.tapUnit(this)">${face(on)}</button>`; }
  function tapUnit(b) { const id = cur.unit.id, on = !isOn(uKey(id)); if (set(uKey(id), on, { t: 'u', unit: id })) paint(b, on); }
  // 答え合わせの 1問ごとの ボタン
  function qBtn(k) { const q = cur.qs[k]; if (!canQ(q)) return ''; const on = isOn(keyOf(q)); return `<div class="shq"><button class="mini shiori ${on ? 'on' : ''}" ${attr(on)} onclick="Shiori.tapQ(this,${k})">${face(on)}</button></div>`; }
  function tapQ(b, k) { const q = cur.qs[k], key = keyOf(q), on = !isOn(key); if (set(key, on, { t: 'q', unit: qUnit(q), q: clean(q) })) paint(b, on); }

  // ホームの「復習」
  function home() {
    const u = list('u').length, q = list('q').length, h = `<h2>${R('{復習|ふくしゅう}')}</h2>`;
    if (!u && !q) return h + `<p class="note">${R('にがてだと {思|おも}ったら、{勉強|べんきょう}や こたえあわせの ' + inl + ' を おしてね。ここから もう{一度|いちど} できるよ。')}</p>`;
    return h + `<p class="note">${R('{自分|じぶん}で えらんだ ものだよ。')}</p><div class="shhome"><button class="shopen" onclick="Shiori.show()">${ico(true)}<span>${R('{復習|ふくしゅう}を する')}</span><small>${[u ? R(`{勉強|べんきょう} ${u}`) : '', q ? R(`{問題|もんだい} ${q}`) : ''].filter(Boolean).join('・')}</small></button></div>`;
  }

  let shown = [], run = null;
  const stemOf = q => { const ap = autoPick(q); return ap ? ap.stem : R(noBtn(q.text)); };
  const head = (t, back) => `<header><span>${R(t)}</span><button onclick="${back}">${R(back === 'showTop()' ? 'ホームへ' : 'やめる')}</button></header>`;
  function show() {
    delete document.body.dataset.subj; document.onkeydown = null; run = null;
    const us = list('u'), qs = list('q'), hist = Store.attemptsOf(me.id); shown = [...us, ...qs];
    const off = i => `<button class="mini" onclick="Shiori.drop(${i})">${R('はずす')}</button>`;
    app().innerHTML = head('{復習|ふくしゅう}', 'showTop()') + `<main class="shlist">
      ${shown.length ? '' : `<p>${R('{復習|ふくしゅう}は まだ ないよ。{勉強|べんきょう}の {画面|がめん}や、こたえあわせの ' + inl + ' を おすと、ここに {入|はい}るよ。')}</p>`}
      ${us.length ? `<h2>${R('{勉強|べんきょう}')}</h2><ul>${us.map((m, i) => { const ok = canOpen(m.unit, hist); return `<li><span class="shn">${nowrapParen(R(UNITS[m.unit].name))}</span><span class="shb">${ok ? `<button class="primary" onclick="startUnit('${m.unit}')">${R('ひらく')}</button>` : `<small>${ICO.lock} ${R('まだ')}</small>`}${off(i)}</span></li>`; }).join('')}</ul>` : ''}
      ${qs.length ? `<h2>${R('{問題|もんだい}')}</h2><p><button class="primary big" onclick="Shiori.play()">${R(`${qs.length}{問|もん}を もう{一度|いちど} とく`)}</button></p><p class="note">${R('{練習|れんしゅう}だよ（ルトなし）。')}</p>
      <ul>${qs.map((m, i) => `<li><div class="shn"><small>${R(UNITS[m.unit].name)}</small><div class="shstem">${stemOf(m.q)}</div></div><span class="shb"><button class="primary" onclick="Shiori.play(${us.length + i})">${R('とく')}</button>${off(us.length + i)}</span></li>`).join('')}</ul>` : ''}</main>`;
    scrollTo(0, 0);
  }
  function drop(i) { const m = shown[i]; if (m) set(m.key, false, m); show(); }

  // しおりの 問題を とく：正解するまで。2回 まちがえたら 答えを 出す（「なおす」と 同じ）
  function play(i) { const l = i === undefined ? list('q') : [shown[i]]; run = { l, i: 0, tries: 0 }; ask(); }
  function ask(wrong) {
    const m = run.l[run.i]; if (!m) return show();
    const q = run.q = JSON.parse(JSON.stringify(m.q)); document.body.dataset.subj = UNITS[m.unit].subject;
    cur = { unit: UNITS[m.unit], qs: [q], i: 0, answers: [], redraw: () => ask(wrong) };
    const body = questionHTML(q), a = { text: q.text, key: q.key, boxes: q.boxes, correct: q.answer };
    run.ans = q.pick ? (q.pickHTML ? q.pick[q.answer[0] - 1] : R(q.pick[q.answer[0] - 1])) : ansText(m.unit, q.answer.map(String), q.boxes);
    app().innerHTML = head('{復習|ふくしゅう}（ルトなし）', 'Shiori.show()') + `<main class="center fixq"><p class="count">${run.i + 1} / ${run.l.length}</p>
      <p class="msg up" id="fmsg">${wrong === 'reduce' ? R('おしい！ {大|おお}きさは あって いるよ。もう {一度|いちど} {約分|やくぶん}できるよ') : wrong ? R('ちがうよ。もう {一度|いちど} やって みよう') : ''}</p>
      ${run.tries >= 2 ? `<p class="hint fixans">${R('こたえ')}：${run.ans}</p>${kakuNum(a)}${hituGuide(a)}${kakiDone(a)}` : ''}${body}</main>`;
    bindInput(q, ans => { if (isRight(q, ans)) return right(); run.tries++; ask(notReduced(q, ans) ? 'reduce' : true); });
  }
  function right() {
    document.onkeydown = null;
    const m = run.l[run.i], last = run.i === run.l.length - 1;
    app().innerHTML = head('{復習|ふくしゅう}（ルトなし）', 'Shiori.show()') + `<main class="center shright"><h2>${ICO.check} ${R('せいかい！')}</h2>
      <div class="shstem">${stemOf(m.q)}</div><p class="hint">${R('こたえ')}：<b>${run.ans}</b></p>
      <div class="ract"><button class="primary big" onclick="Shiori.next(true)">${R('できた！ {復習|ふくしゅう}から はずす')}</button>
      <button class="big" onclick="Shiori.next(false)">${R(last ? 'のこして おわる' : 'のこして つぎへ')}</button></div></main>`;
  }
  function next(off) { const m = run.l[run.i]; if (off) set(m.key, false, m); run.i++; run.tries = 0; ask(); }

  return { unitBtn, tapUnit, qBtn, tapQ, home, show, drop, play, next, list };
})();
