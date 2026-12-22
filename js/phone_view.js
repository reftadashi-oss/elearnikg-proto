// 「スマホで 見る」（2026年12月22日 ユーザー）：PCの 中に、スマホの 大きさの 画面を 出して 見え方を 確かめる。
// テスト用の アカウント（me.test）だけに 出す。先生・子ども・保護者の 画面には 出さない。
// しくみ：同じ ページを iframe（index.html?phone=1）で ひらく。横はばが スマホと 同じなので、スマホ用の CSS が そのまま きく。
// 中の 画面は、保存する 場所を まねした もの（メモリ）に かえる → 中で した ことは、もとの 記録にも ログインにも のこらない。
// ※ ほかの どの プログラムよりも 先に 読みこむ（store.js が 保存場所を さわる 前に かえる ため）
const PhoneView = (() => {
  let go = null;
  try { if (window.parent !== window && /[?&]phone=1/.test(location.search)) go = window.parent.PhoneViewGo || null; } catch (e) { go = null; }

  if (go) {
    const fake = (real, skip, init) => {
      const mem = new Map(Object.entries(init || {})), gone = new Set(skip);
      return {
        getItem: k => mem.has(k) ? mem.get(k) : gone.has(k) || !real ? null : real.getItem(k),
        setItem: (k, v) => { mem.set(String(k), String(v)); }, removeItem: k => { mem.delete(k); gone.add(k); },
        clear: () => mem.clear(), key: i => [...mem.keys()][i] || null, get length() { return mem.size; } };
    };
    // root-pad・root-kana：PCで えらんだ 入れ方を 引きつがない（スマホの はじめの 形を 見せる）
    const L = fake(window.localStorage, ['root-pad', 'root-kana']), S = fake(null, [], { me: go.me, loginAt: String(Date.now()) });
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => L });
    Object.defineProperty(window, 'sessionStorage', { configurable: true, get: () => S });
    // 「指で さわる 機械」と 答える（数字の ボタン・スマホで 出さない 科目が 本物と 同じに なる）
    const mm = window.matchMedia.bind(window);
    window.matchMedia = q => mm(String(q).replace(/\(pointer:\s*coarse\)|\(hover:\s*none\)/g, '(min-width:0px)').replace(/\(pointer:\s*fine\)|\(hover:\s*hover\)/g, '(max-width:0px)'));
    document.documentElement.classList.add('inphone');
  }

  // 中の 画面：ひらいて いた 勉強・講義の ページから 始める（app.js の はじめ から よぶ）
  function start() {
    if (!go) return;
    if (go.unit && UNITS[go.unit] && me && me.id === go.me) {
      startUnit(go.unit); cur.phonesOk = true;
      if (cur.lec) { cur.page = Math.min(go.page || 0, cur.lec.length - 1); showLecture(true); }
    }
    if (go.ready) go.ready();
  }

  const can = () => !go && typeof me !== 'undefined' && !!me && !!me.test;
  const btn = () => can() ? '<button class="pvbtn" onclick="PhoneView.open()">スマホで 見る</button>' : '';

  const SIZES = [['ふつう', 390, 780], ['小さい', 360, 640]];
  let size = 0;
  function open() {
    if (!can() || document.getElementById('pv')) return;
    const inUnit = !!document.querySelector('.lecture, main .q, main.q') && typeof cur !== 'undefined' && cur && cur.unit;
    const back = document.activeElement, box = document.createElement('div');
    box.id = 'pv'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'スマホの 見え方');
    box.innerHTML = `<div class="pvbar">${SIZES.map((s, i) => `<button data-i="${i}">${s[0]}<small>${s[1]}×${s[2]}</small></button>`).join('')}<button class="pvx">とじる</button></div>
      <div class="pvstage"><div class="pvframe"><p class="pvwait">よみこんで います…</p><iframe title="スマホの 画面"></iframe></div></div>
      <p class="pvnote">ここで した ことは、記録に のこりません。字の 形や 音は、本物の スマホで 確かめて ください。</p>`;
    const st = box.querySelector('.pvstage'), fr = box.querySelector('.pvframe'), f = box.querySelector('iframe');
    const fit = () => {
      const [, w, h] = SIZES[size], z = Math.min(1, (st.clientHeight - 4) / (h + 16), (st.clientWidth - 4) / (w + 16));
      f.style.width = w + 'px'; f.style.height = h + 'px'; fr.style.width = w + 'px'; fr.style.height = h + 'px'; fr.style.transform = `scale(${z})`;
      box.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === size)));
    };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (!box.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } };
    const close = () => { window.removeEventListener('resize', fit); document.removeEventListener('keydown', key, true); delete window.PhoneViewGo; box.remove(); document.body.classList.remove('pvon'); if (back && back.isConnected) back.focus(); };
    window.PhoneViewGo = { me: me.id, unit: inUnit ? cur.unit.id : '', page: inUnit && document.querySelector('.lecture') ? cur.page || 0 : 0,
      ready: () => { const w = box.querySelector('.pvwait'); if (w) w.remove(); f.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) close(); }); } };
    box.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { size = +b.dataset.i; fit(); }; });
    box.querySelector('.pvx').onclick = close;
    document.body.append(box); document.body.classList.add('pvon');
    window.addEventListener('resize', fit); document.addEventListener('keydown', key, true);
    fit(); f.src = 'index.html?phone=1'; box.querySelector('.pvx').focus();
  }
  return { btn, open, start };
})();
