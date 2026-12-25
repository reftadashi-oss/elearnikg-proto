// 画面（見た目と動き）。決まりは rules.js、データは store.js、問題は content.js
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const app = () => $('#app');
let me = null;            // ログインしている人
let viewMode = 'all';     // ふりがなの決まり：子どもの学年／'all'／'none'
const R = t => Furigana.render(t, viewMode);
// 2026年12月3日 UI 段階1：画面の 記号は 絵文字を やめて 線の アイコン（SVG）に そろえる。問題・講義の 中の 絵文字（英語の 絵 など）は そのまま
const ICO = (() => { const sv = (d, fill) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="${fill || 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  return { flag: sv('<path d="M5 21V4"/><path d="M5 4h11l-2.5 4L16 12H5" fill="#c0392b" stroke="#c0392b"/>'),
    goal: sv('<path d="M5 21V4"/><path d="M5 4h12v8H5z"/><path d="M5 4h4v4H5zM13 4h4v4h-4zM9 8h4v4H9z" fill="currentColor" stroke="none"/>'),
    clock: sv('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>'),
    cal: sv('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    star: sv('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" fill="#e8b23a" stroke="#c99320"/>'),
    phones: sv('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    lock: sv('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    back: sv('<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>'),
    eye: sv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: sv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>') }; })();
// 2026年12月3日 UI 段階2：教科ごとの しるし（形と 色を 固定。色は 役割の 色だけ：緑＝ことば、青＝算数・理科・パソコン、こい緑＝そのほか）
const SUBJ_ICO = (() => { const t = (ch, shape) => `<svg class="ico sico" viewBox="0 0 24 24" aria-hidden="true">${shape}<text x="12" y="16.5" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff" font-family="sans-serif">${ch}</text></svg>`;
  const ln = d => `<svg class="ico sico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  return { x7: t('あ', '<circle cx="12" cy="12" r="10" fill="currentColor"/>'), kanken: t('漢', '<rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor"/>'),
    x6: ln('<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>'), x5: ln('<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>'),
    math: ln('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M17 4v6M14 7h6"/>'),
    sci: ln('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/>'),
    x0: ln('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
    x1: ln('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    x2: ln('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
    x3: ln('<path d="M4 5h16v11H9l-5 4z"/><path d="M9.5 13l2.5-6 2.5 6M10.5 11h3"/>'),
    x4: ln('<path d="M12 3l6 4 1.5 14h-15L6 7z"/>') }; })();
// 2026年12月3日 ユーザー：教室で ログインしてからの 時間を カウントアップで 見せる（カウントダウンは しない）。SWAP_MIN 分で 交代の めやすを 出す（とちゅうで 止めない）。20分は 仮
const SWAP_MIN = 20;
setInterval(() => { const el = document.getElementById('clock'), t0 = +sessionStorage.getItem('loginAt'); if (!el || !t0) return;
  const sec = Math.floor((Date.now() - t0) / 1000), m = Math.floor(sec / 60), swap = m >= SWAP_MIN;
  el.innerHTML = `${ICO.clock} ${m}:${String(sec % 60).padStart(2, '0')}`; el.classList.toggle('swap', swap);
  const tip = document.getElementById('swaptip'); if (tip) tip.hidden = !swap; }, 1000);
const IDLE_MIN = 10;      // しばらくさわらないと自動でログアウト（仮：10分）
let idleTimer = null;
// マネーラボの画面（子ども）は 30秒 さわらないと ログアウト（マネーラボ仕様書 8-1 の「共通」）。ほかの画面は IDLE_MIN 分
const ML_IDLE_SEC = 30;
const idleMs = () => me && me.role === 'child' && document.querySelector('main.ml') ? ML_IDLE_SEC * 1000 : IDLE_MIN * 60000;
// 先生のアカウントは 自動ログアウトしない（2026年11月12日）。テスト用の アカウント（admin・admin1234）も しない（11月15日 社長）
function touch() { clearTimeout(idleTimer); if (me && me.role !== 'teacher' && !me.test && !me.noIdle) idleTimer = setTimeout(() => { if (typeof glossClose === 'function') glossClose(); const mid = inQuiz() && cur.kept; logout(); alert('しばらく つかわなかったので、ログアウトしました' + (mid ? '。こたえた ところは のこって いるよ' : '')); }, idleMs()); }
['click', 'keydown', 'wheel', 'touchstart'].forEach(e => document.addEventListener(e, touch, { passive: true }));

function logout() { sessionStorage.removeItem('loginAt'); me = null; testBack = null; sessionStorage.removeItem('me'); bodyClass(); showLogin(); }
// テスト用の アカウント（me.test）：子どもの 画面と 先生の 画面を、ログインし直さずに 行き来できる（2026年11月15日 社長。試作品だけ）
let testBack = null;
function testToTeacher() { testBack = me.id; me = Store.get().users.find(u => u.role === 'teacher'); route(); }
// 親戚の 子（ゲスト1・2）：その端末に 残っている 記録を、先生の画面の「子どもごと」で 見られるように する（2026年11月17日 社長。試作品だけ）
const isGuest = u => !!u && (u.id === 'g1' || u.id === 'g2');
function guestToTeacher() { const kid = me.id; testBack = kid; tKid = kid; tTab = 'child'; me = Store.get().users.find(u => u.role === 'teacher'); route(); }
function testReturn() { me = Store.get().users.find(u => u.id === testBack) || null; testBack = null; route(); }
const holiday = () => Store.get().settings.holiday;

// ================= ログイン（全部の漢字にふりがな） =================
// 2026年12月3日 ユーザー：ログイン画面の 見直し（Codexの 案を もとに）。説明の 1行・「ログイン（はいる）」・パスワードを 見せる／かくす・空の 欄は その下に 出す・試作品の 文は カードの 外・見本で ためす（試作品だけ）
// まちがえた ときは、どちらが ちがうかは 言わない（ほかの人の アカウントを 当てにくく する）
// ユーザー名・パスワードは 半角だけ（2026年12月22日 ユーザー・v=688）：全角の 英数字・記号は 半角に なおし、ひらがな などは 入れない。
// 日本語入力の とちゅう（変換中）は さわらず、決まった ときに なおす。onBad：入れられない 字を 消した とき
const toHalf = s => String(s).replace(/[\uFF01-\uFF5E]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/\u3000/g, ' ');
function halfOnly(el, onBad) {
  el.setAttribute('autocapitalize', 'off'); el.setAttribute('autocorrect', 'off'); el.setAttribute('spellcheck', 'false'); el.setAttribute('inputmode', 'url');
  const fix = () => { const h = toHalf(el.value), v = h.replace(/[^\x21-\x7E]/g, ''); if (v !== el.value) el.value = v; if (v !== h && onBad) onBad(); };
  el.addEventListener('input', e => { if (!e.isComposing) fix(); });
  el.addEventListener('compositionend', () => setTimeout(fix, 0));
  el.addEventListener('blur', fix);
}
function showLogin(msg = '', keep = '') {   // keep：まちがえた ときも ユーザー名は のこす（v=700）
  viewMode = 'all';
  app().innerHTML = `
  <div class="loginwrap"><div class="card login">
    <h1 class="logo"><b>ROOT</b><span>Eラーニング</span></h1>
    <label><span>${R('ユーザー{名|めい}')}</span><input id="u" autocomplete="off" value="${esc(keep)}"${msg ? ' aria-invalid="true"' : ''} aria-describedby="ue"><small class="ferr" id="ue"></small></label>
    <label>パスワード<span class="pwrow"><input id="p" type="password"${msg ? ' aria-invalid="true"' : ''} aria-describedby="pe"><button type="button" id="eye" aria-pressed="false" aria-label="パスワードを 見せる" title="パスワードを 見せる">${ICO.eye}</button></span><small class="ferr" id="pe"></small></label>
    <button id="go" class="primary">ログイン</button>
    <p class="msg" role="alert">${msg ? `<span>${msg}</span>` : ''}</p>
  </div>
  <div class="loginfoot">
    <p class="note">${R('{試作品|しさくひん}です。{画面|がめん}に {出|で}る {名前|なまえ}は すべて {架空|かくう}です。')}</p>
    <button id="demo">${R('{見本|みほん}の 1{年生|ねんせい}で ためす')}</button>
  </div></div>`;
  $(keep ? '#p' : '#u').focus();
  const ferr = (id, t) => { $('#' + id + 'e').innerHTML = t; $('#' + id).setAttribute('aria-invalid', t ? 'true' : 'false'); };
  const go = async (u = $('#u').value.trim(), pw = $('#p').value) => {
    if ($('#go').disabled) return;
    ferr('u', u ? '' : R('ユーザー{名|めい}を {入|い}れてね'));
    ferr('p', pw ? '' : R('パスワードを {入|い}れてね'));
    if (!u || !pw) { $(u ? '#p' : '#u').focus(); return; }
    $('#go').disabled = true;   // 二度 おし しない（入る まで 押せない 色）
    const r = await Store.login(u, pw);
    if (r.ok) { me = r.user; sessionStorage.setItem('me', me.id); sessionStorage.setItem('loginAt', Date.now()); touch(); route(); }
    else if (r.locked) showLogin(R('ロックされました。{先生|せんせい}に {言|い}ってね。'), u);
    else showLogin(R('ユーザー{名|めい}か パスワードが <span class="nw">ちがいます</span>') + (r.left ? R(`（あと${r.left}{回|かい}）`) : ''), u);
  };
  $('#go').onclick = () => go();
  $('#demo').onclick = () => go('r101', '1234');   // 試作品だけ（本番には 作らない）。README の 見本の 子
  $('#eye').onclick = () => { const p = $('#p'), show = p.type === 'password'; p.type = show ? 'text' : 'password'; $('#eye').setAttribute('aria-pressed', show); $('#eye').innerHTML = show ? ICO.eyeOff : ICO.eye; $('#eye').setAttribute('aria-label', show ? 'パスワードを かくす' : 'パスワードを 見せる'); $('#eye').title = $('#eye').getAttribute('aria-label'); p.focus(); };
  $('#p').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) go(); };   // 変換を 決める Enter では 進まない
  $('#u').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) $('#p').focus(); };
  ['u', 'p'].forEach(id => $('#' + id).addEventListener('input', () => { if ($('#' + id + 'e').innerHTML) ferr(id, ''); }));
  ['u', 'p'].forEach(id => halfOnly($('#' + id), () => ferr(id, R('{半角|はんかく}の {英語|えいご}と {数字|すうじ}で {入|い}れてね'))));
}

// 画面の 形を 人で かえる目印：kid＝子どもの画面（ことばの 切れ目で 折り返す）、lowg＝1・2年生（ことばの あいだを 広く）
function bodyClass() { const kid = !!me && me.role === 'child'; document.body.classList.toggle('kid', kid); document.body.classList.toggle('lowg', kid && me.grade <= 2); }
// 架空のデータを 作ったあと 1回だけ：見本の 子を その学年の スタートに する（store.js の seedStart）
function seedStartApply() { const S = Store.get(); if (!S.seedStart) return; delete S.seedStart; Store.children().forEach(c => applyStart(c.id, c.grade, 't1')); Store.save(); }
function route() {
  bodyClass(); seedStartApply();
  if (!me) return showLogin();
  if (me.mustChange && Store.get().settings.mustChange) return showChangePw();
  if (me.role === 'child') {
    // 試作品：子どもがログインしたら、今日来たことにする（本番は出席のしくみから）
    const at = Store.get().attendance[me.id];
    if (!at.includes(Store.today())) { at.push(Store.today()); Store.save(); }
    viewMode = me.grade; return showTop();
  }
  viewMode = 'none';
  if (me.role === 'teacher') return showTeacher();
  const ks = Store.kidsOf(me); parentKid = ks.some(c => c.id === parentKid) ? parentKid : ks[0].id;
  return showParent(parentKid);
}
// はじめてのログイン（または先生がリセットしたあと）に、自分でパスワードを変える。先生の設定で on/off（仮）
function showChangePw(msg = '') {
  viewMode = me.role === 'child' ? me.grade : 'none';
  app().innerHTML = `<div class="card login"><h1>${R('パスワードを {変|か}えよう')}</h1>
    <p>${R('{自分|じぶん}だけが わかる パスワードに {変|か}えてね（4もじ{以上|いじょう}。{名前|なまえ}や たんじょうびは だめ）。')}</p>
    <label>${R('{新|あたら}しい パスワード')}<input id="np1" type="password"></label>
    <label>${R('もう{一度|いちど}')}<input id="np2" type="password"></label>
    <button id="npgo" class="primary">${R('{変|か}える')}</button><p class="msg">${msg}</p></div>`;
  $('#np1').focus();
  ['np1', 'np2'].forEach(id => halfOnly($('#' + id), () => { $('.login .msg').innerHTML = R('{半角|はんかく}の {英語|えいご}と {数字|すうじ}で {入|い}れてね'); }));
  $('#npgo').onclick = async () => {
    const a = $('#np1').value, b = $('#np2').value;
    if (a.length < 4) return showChangePw(R('4もじ{以上|いじょう}に してね'));
    if (a !== b) return showChangePw(R('2つが ちがいます'));
    await Store.changePassword(me.id, a); me = Store.get().users.find(u => u.id === me.id); route();
  };
}
let parentKid = null;

// ================= 子どものトップ =================
// ruto＝普通預金の残高を出すか。Eラーニングの画面では出さない（2026年11月12日。口座の画面だけ出す）
function header(extra = '', ruto = false) {
  // 親戚の 子は 年長・年少なので、学年（1ねん）の かわりに label（ねんちょう など）を 出す。内容は 1年生
  return `<header><span>${me.ruby ? R(me.ruby) : esc(me.name)}<span class="nw">（${me.label ? R(me.label) : Furigana.gradeLabel(me.grade, me.grade)}）</span></span>
    ${me.role === 'child' ? `<span class="clock" id="clock">${ICO.clock} 0:00</span><span class="swaptip" id="swaptip" hidden>${R('そろそろ {交代|こうたい}の {時間|じかん}。いまの {勉強|べんきょう}が おわったら {交代|こうたい}しよう')}</span>` : ''}
    ${ruto ? `<span class="ruto">${R('{普通預金|ふつうよきん}')}：<b>${Store.balance(me.id).toLocaleString()}</b> ルト</span>` : ''}<button class="hmenu" onclick="this.parentNode.classList.toggle('open')">≡ ${R('メニュー')}</button><span class="hbtns">${extra}
    ${PhoneView.btn()}${me.test ? `<button onclick="testToTeacher()">${R('{先生|せんせい}の {画面|がめん}へ')}</button>` : isGuest(me) ? `<button onclick="guestToTeacher()">${R('{先生|せんせい}の {画面|がめん}で {記録|きろく}を {見|み}る')}</button>` : ''}<button onclick="logout()">ログアウト</button></span></header>`;
}
function todayDots() {
  const n = Rules.rutoCountOn(Store.attemptsOf(me.id), Store.today()), cap = Rules.capFor(holiday());
  // 2026年12月3日：○ が「のこりの 回数」と わかる ことばに（Codexの 案）。● は もらった 回
  const left = Math.max(0, cap - n), marks = `<span class="dm">${'●'.repeat(Math.min(n, cap))}${'○'.repeat(left)}</span>`;
  return `<div class="dots">${left ? R(`{今日|きょう} ルトが もらえるのは あと ${left}{回|かい}`) : R('{今日|きょう}の ルトは おしまい')} ${marks}</div>`;
}

// ================= すすみぐあい（ロードマップ）：その子の進度に あった単元だけ えらべる =================
// シリーズの中：前の単元に 合格すると、次の単元が ひらく（仕様書 5-1「シリーズの中は やさしい順」）。
// シリーズ：その学年に なったら ひらく。前のシリーズを ぜんぶ合格しても ひらく。
// 学年の目安は 学習指導要領を もとにした Claude の案（仮。先生が決める）
const SERIES_GRADE = {
  k10: 1, k9: 2, k8: 3, k7: 4, k6: 5, k5: 6, k4: 7, k3: 8, k2p: 9, k2: 9,          // 漢検：10級＝1年の字 … 5級＝6年の字。4級＝中1・3級＝中2・準2級と 2級＝中3（2026-12-12 ユーザー：中2を ふやす）。ひらく 条件は 前の級が おわったら（学年では しばらない）
  m1: 1, m2: 1, m3: 1, m17: 1, m4: 2, m13: 2, m16: 2, m5: 3, m6: 3, m7: 3, m8: 3,
  m9: 4, m11: 4, m12: 4, m14: 5, m10: 6, m15: 6,
};
// 単元ごとの 学年の目安（2026年11月12日。Claude の案・仮）。シリーズの中でも、むずかしい単元は あとの学年で ひらく（植木算は 4年 など）。
// 7＝中学の内容（算数などは 6年生で ひらく。漢検は 前の級が おわったら）。先生の画面「ロードマップ」で ドラッグして 変えられる
const UNIT_GRADE = (() => {
  const o = {}, set = (sid, gs) => gs.forEach((g, i) => o[`${sid}-${i + 1}`] = g);
  set('m1', [1, 1, 1, 1, 3, 4, 5, 6]); set('m2', [1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3]); set('m3', [1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3]);
  set('m4', Array(12).fill(2)); set('m5', [3, 3, 3, 3, 3, 3]); set('m6', [3, 3, 3, 4, 4, 4]); set('m7', [3, 3, 4, 4, 5, 5, 5]);
  set('m8', [3, 4, 5, 5, 5]); set('m9', [3, 4, 5, 5, 5]); set('m10', [6, 6, 6, 6, 6]); set('m11', [3, 4, 4, 4, 6, 6, 7, 7, 7]);
  set('m12', [4, 4, 5, 5, 5]); set('m13', [1, 1, 1, 2, 2, 3, 3, 3, 4, 5]); set('m14', [3, 5, 5, 5, 5, 6, 6, 6, 6, 7]);
  set('m15', [7, 7, 7, 7]); set('m16', [2, 2, 3, 5, 6]); set('m17', [4, 4, 4, 4, 4, 4, 5, 6, 6]);   // 2026-11-19：分配・過不足・鶴亀・年齢算は 整数の ×÷ だけで とけるので 4年、旅人算は 速さ（5年）の あと、流水・仕事算は 6年（仮）
  set('m18', [3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6]);   // ⑱ 図形（content_zukei.js）
  set('x0r', Array(7).fill(3)); set('x0x', [4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6]); set('x0k', [3, 3, 4, 4]); set('x0m', [3, 3, 3, 3, 4]);   // 情報モラルは 3年から（1年生には 早い。2026年11月13日 社長）
  set('x0p', [1, 1, 3, 3, 3, 4, 4, 5]);   // 2026年12月3日 ユーザー：とけい③（1分ごと）を 1年に（1年の 教科書でも「何時何分」を 読む）
  // 社会・理科の 学年は 下（2026年12月1日）
  // 詰将棋は オプションなので 学年で しばらない（2026年11月12日。どの学年も 1年から。シリーズの中の 順番だけ 守る）
  set('x2m', [1, 1, 2, 3]); set('x2l', [1, 1, 1, 2, 2]);
  ['x3e-e1', 'x3e-e2', 'x3e-e3', 'x3e-e4', 'x3e-e5'].forEach(u => o[u] = 3);   // 英語は 3年から（1年生には 早い。2026年11月13日 社長）
  Object.assign(o, { 'x3e-1': 3,'x3e-2': 3, 'x3e-3': 3, 'x3e-4': 3, 'x3e-5': 3, 'x3e-6': 3, 'x3e-7': 5, 'x3e-8': 5 });   // 英語：絵と ことば（e1〜e5）は 1年から、つづりは 3年から
  // 2026年11月15日 社長：ローマ字は 1〜2年で おぼえて、3年から タイピング。英語は 1年から（早いうちから やる）。
  //   英語：1年は えらぶだけ（アルファベット・絵と ことば）、つづりを 打つ「ことば（〜）」は 2年。パソコン：社長が ロードマップの 画面で ならべた とおり。
  //   ローマ字の 50音などは、ひらがなを 習った あと（1年の 後半）に やる（しくみでは しばらない。運用）
  Object.assign(o, { 'x3e-1': 1, 'x3e-e1': 1, 'x3e-e2': 1, 'x3e-e3': 1, 'x3e-e4': 1, 'x3e-e5': 1, 'x3e-2': 2, 'x3e-3': 2, 'x3e-4': 2, 'x3e-5': 2, 'x3e-6': 2,
    'x3e-9': 2, 'x3e-11': 2, 'x3e-13': 2, 'x3e-14': 2, 'x3e-16': 2, 'x3e-22': 2, 'x3e-25': 3, 'x3e-26': 3, 'x3e-7': 3, 'x3e-8': 3, 'x3e-17': 3, 'x3e-19': 3,
    'x3e-10': 4, 'x3e-12': 4, 'x3e-18': 4, 'x3e-20': 4, 'x3e-21': 4, 'x3e-15': 5, 'x3e-23': 5, 'x3e-24': 5,
    'x0r-1': 1, 'x0r-2': 1, 'x0r-3': 1, 'x0r-6': 1, 'x0r-4': 2, 'x0r-5': 2, 'x0r-7': 2,
    'x0x-1': 2, 'x0x-2': 3, 'x0x-3': 4, 'x0x-6': 4, 'x0x-7': 4, 'x0x-4': 5, 'x0x-5': 5, 'x0x-8': 5, 'x0x-9': 6, 'x0x-10': 6, 'x0x-11': 6, 'x0x-12': 6, 'x0x-13': 6,
    'x0k-1': 2, 'x0k-2': 2, 'x0k-3': 3, 'x0k-4': 3,
    'x0p-1': 1, 'x0p-2': 1, 'x0p-3': 2, 'x0p-4': 2, 'x0p-5': 2, 'x0p-6': 3, 'x0p-7': 5, 'x0p-8': 3, 'x0p-9': 4, 'x0p-10': 4, 'x0p-11': 4 });
  // 2026年12月1日 ユーザー：小学校の 社会・理科を 教科書で 習う 学年に（それまでは ぜんぶ 3年で ひらいていた）。学習指導要領を もとにした Claude の 案（仮。先生が 決める）
  //   社会 3年＝地図記号・方位・店・むかしの道具／4年＝都道府県・県庁所在地・くらしを まもる（水・ごみ）・災害・伝統・縮尺／5年＝国土・産業・情報・貿易／6年＝歴史・政治・世界
  set('x1a', [3, 3, 3, 4, 3]); ['x1m', 'x1k'].forEach(s => set(s, Array(7).fill(4)));
  set('x1d', Array(7).fill(5));   // 2026年12月4日 ユーザー（案B）：「県を 地図に 置く」は 5年（4年は「都道府県の 場所」と 中身が 近く、4年の 量が 多い ため。5年の 国土の 学習で 地図で たしかめる）
  set('x1g', [5, 5, 5, 5, 5, 5, 5]); set('x1s', [4, 5, 5, 5, 3, 3, 4, 4, 5, 5, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5]); set('x1h', Array(10).fill(6)); set('x1p', [6, 6, 6, 6, 6, 6, 6]);
  //   理科 3年＝こん虫・植物・かげ・光と音・風とゴム・重さ・電気・じしゃく／4年＝からだの つくり・空気と水・温度・月と星・天気・電気の はたらき／5年＝ふりこ・とけ方・メダカと人・天気・流れる水・電磁石・発芽／6年＝てこ・燃え方・水よう液・からだの はたらき・月の形・生き物と かんきょう
  set('r1', [4, 5, 5, 5]); set('r2', [6, 6, 5, 5, 3, 3]); set('r3', [3, 3, 4, 5, 6]); set('r4', [3, 3, 3, 4, 5, 6, 6, 5]);
  set('r5', [4, 6, 6]); set('r6', [4, 6, 6, 4, 4]); set('r7', [3, 4, 5, 4, 3, 4, 5, 6, 6, 6]); set('r8', [5, 5]);
  // 2026年12月4日 ユーザー：6年で 英検4級（中2）まで。週10回で どの学年も 1〜2月に おわる ように、英語を 少しずつ 下ろす。
  //   2〜3年＝かんたんな 単語・かんたんな 文、4年から 文法（ユーザー）。どの 単語を どの 学年に するかは Claude の 案（仮）
  //   2年：中1の 身近な 名詞（数・曜日・家族・食べ物・動物・色 など）＋ 中2の 名詞（職業・家・町・体・数量・自然・天気・時間）
  //   3年：中1の のこりの 単語（動詞①〜③・ようす①② など）＋ 熟語①・会話の 決まった 言い方 ＋ 中2の 名詞（しゅみ・旅行・人・時と場所・健康）
  //   4年：中1の 文法 16／5年：英検5級の 形・中2の 単語（動詞④⑤・ようす③〜⑤・気持ち）・熟語②③／6年：中2の 文法・英検4級の 形・中2の 単語（学校生活・人・副詞・メディア）
  { const W = (g, ns) => ns.forEach(n => o[`x3w-${n}`] = g), S = (sid, g) => Object.keys(UNITS).filter(u => UNITS[u].series === sid && !UNITS[u].extra).forEach(u => o[u] = g);
    W(2, [1, 2, 3, 4, 6, 7, 10, 26, 31, 32, 53, 55, 56, 57, 58, 20]);
    W(4, [17, 63, 39, 40, 41, 65, 21]);   // 2026年12月4日 ユーザー（案A）：訳の ことばが 2年には むずかしい 単語（職業・病気・地理・単位・抽象語）は 4年へ
    W(3, [5, 8, 9, 11, 12, 13, 27, 28, 29, 30, 52, 54, 59, 60, 18, 19, 64, 38, 61]); o['x3i-1'] = 4; o['x3i-5'] = 3; o['x0x-1'] = 4;   /* 2026年12月4日 ユーザー：熟語①・セルの 場所は 学年に 合わないので 4年へ */
    S('x3j', 4); S('x3k5', 5); W(5, [14, 15, 16, 33, 36, 62]); o['x3i-2'] = 5; o['x3i-3'] = 5;
    // 2026-12-12 ユーザー：中2を ふやす・6年で 中3まで 終える 必要は ない → 中2の 文法・英検4級の 形・中2の 単語を 6年から 中2へ もどす
    S('x3j2', 8); S('x3k4', 8); W(8, [34, 35, 37, 66]); }
  return o;
})();
// オプションの科目（2026年11月12日）：おすすめに 出さない。すすみぐあいの いちばん 下に「オプション」として 出す
const OPTIONAL = new Set(['x4', 'x5']);   // x5＝国語おまけ「よめるかな？」（content_yomu.js）
const unitGradeDefault = u => UNIT_GRADE[u] ?? UNITS[u].grade ?? SERIES_GRADE[UNITS[u].series] ?? 1;   // UNITS[u].grade＝content_add.js で 足した 単元の 学年
const seriesById = id => SUBJECTS.flatMap(s => s.series).find(x => x.id === id);
const subjectOf = se => SUBJECTS.find(s => s.series.includes(se));
// 2026年12月4日 ユーザー：5年の 英語で、中1の 英語と かさなる 単元は ロードマップから 外す（中1の 英語を 5年で はじめるため）。
//   x3e-23「したこと（I went 〜.）」＝中1の 過去形（3単元）と 同じ／x3e-24「季節と 行事」＝季節は 中1の 英単語に ある。
//   単元の 中身（UNITS）は のこす（前の 記録が こわれない ように）。x3e-15「しごとの ことば」は 中1に ない 単語（doctor・nurse など）が あるので のこす
{ const se = seriesById('x3e'); if (se) se.units = se.units.filter(u => u !== 'x3e-23' && u !== 'x3e-24'); }
// シリーズの ならび：[{ u: 単元, g: 学年 }]（学年の 小さい順）。先生が 変えたものは Store の plan に のこる
function planOf(se) {
  const base = se.units.filter(u => !UNITS[u].extra), P = (Store.get().plan || {})[se.id];
  let list = P ? P.filter(x => base.includes(x.u)).map(x => ({ ...x })) : [];
  base.forEach(u => { if (!list.some(x => x.u === u)) list.push({ u, g: unitGradeDefault(u) }); });
  return list.map((x, i) => [x, i]).sort((a, b) => a[0].g - b[0].g || a[1] - b[1]).map(a => a[0]);
}
const realUnits = se => planOf(se).map(x => x.u);
const unitGrade = u => { const x = planOf(seriesById(UNITS[u].series)).find(x => x.u === u); return x ? x.g : 1; };
// その学年で ひらくか。漢検は 前の級が ぜんぶ おわっても ひらく。7（中学）は 算数などは 6年生で ひらく
// 先取り（2026年11月12日）：その科目で、いまの学年までの 単元が ぜんぶ 合格なら、次の学年の 単元が ひらく（順番は 守る）
// 中学の 単元（7＝中1、8＝中2、9＝中3。2026年11月14日）：中1は 6年生で ひらく。中2は 中1までが ぜんぶ 合格したら、中3は 中2までが ぜんぶ 合格したら ひらく
const EG = g => g <= 6 ? g : g - 1;
const _eff = new WeakMap();
function effGrade(subj, hist, grade) {
  let m = _eff.get(hist); if (!m) _eff.set(hist, m = new Map());
  const key = `${subj.id}:${grade}`; if (m.has(key)) return m.get(key);
  const us = subj.series.flatMap(realUnits).map(u => [u, EG(unitGrade(u))]);
  let g = grade;
  // 国語（漢検）と 算数は、その学年の「仕上げ」に 合格して はじめて 次の学年へ（2026年11月13日）
  // その学年までに 単元が 1つも ない 科目（社会は 4年から など）は、先取りで ひらかない
  // 仕上げの ある 科目（算数・漢検・文法）は、その学年に 単元が なくても 仕上げに 合格すれば 次へ（文法は 1・2年に 単元が ない）
  while (g < 8 && (FIN.subj.includes(subj.id) || us.some(([, x]) => x <= g)) && us.filter(([, x]) => x <= g).every(([u]) => cleared(hist, u)) && (g > 6 || !FIN.subj.includes(subj.id) || finPassed(hist, g))) g++;
  m.set(key, g); return g;
}
// 漢検の「読み」の 先取り（2026年11月13日）：いまの 学年の 級までの 読みが ぜんぶ 合格なら、つぎの 級の 読みの 単元だけ 先に ひらく。
// 読みを 先に 知って いると、書きを 習う ときに 入りやすい。書きなどは いままでどおり。先取りは 1つ 上の 級まで（YOMI_AHEAD・仮）
const YOMI_AHEAD = 1;
const isYomi = u => UNITS[u] && UNITS[u].subject === 'kanken' && !UNITS[u].extra && /^読み/.test(String(UNITS[u].base || UNITS[u].name).replace(/\{([^|}]+)\|[^}]*\}/g, '$1'));
function yomiPre(u, hist, grade = me.grade) {
  if (!isYomi(u)) return false;
  const kk = SUBJECTS.find(s => s.id === 'kanken'), i = kk.series.indexOf(seriesById(UNITS[u].series)), cur = Math.min(grade, 6) - 1;   // k10 が 0（1年）
  if (i <= cur || i > cur + YOMI_AHEAD) return false;
  return kk.series.slice(0, i).every(s => realUnits(s).filter(isYomi).every(x => cleared(hist, x)));
}
function gradeOK(u, hist, grade = me.grade) {
  if (me && me.test) return true;   /* テスト用の アカウント：ぜんぶ ひらく */
  const g = unitGrade(u), se = seriesById(UNITS[u].series), subj = subjectOf(se);
  if (subj.id !== 'kanken') return effGrade(subj, hist, grade) >= EG(g);
  if (yomiPre(u, hist, grade)) return true;
  if (g <= 6 && grade >= g) return true;
  const i = subj.series.indexOf(se);
  if (!(i > 0 && realUnits(subj.series[i - 1]).every(x => cleared(hist, x)))) return false;
  for (let h = grade; h < Math.min(g, 7); h++) if (!finPassed(hist, h)) return false;   // 先の級へは、いまの学年からの 仕上げに 合格してから
  return true;
}
const gradeWhy = u => { const g = unitGrade(u), kk = subjectOf(seriesById(UNITS[u].series)).id === 'kanken';
  return g > 6 && kk ? R('{前|まえ}の {級|きゅう}が おわったら') : g > 7 ? R(`{中|ちゅう}${g - 7}の {勉強|べんきょう}が おわったら`) : `${Furigana.gradeLabel(Math.min(g, 6), me.grade)}から`; };
// 先生の調整（差し戻し・先に進める）：road[子ども][シリーズ] = { pos, at, by }。
// pos より前の単元は 合格あつかい。pos から後ろは、調整のあとに 合格したものだけ 合格あつかい
const roadAdj = kid => ((Store.get().road || {})[kid] || {});
function cleared(hist, u, kid = me.id) {
  const U = UNITS[u], o = roadAdj(kid)[U.series];
  if (!o) return hist.some(a => a.unit === u && a.passed);
  const us = realUnits(seriesById(U.series)), i = us.indexOf(u);
  // 先生が ならびを 変えても ずれないように、調整した 単元（u）で 位置を きめる（null＝ぜんぶ合格）
  let pos = o.pos; if ('u' in o) { const k = o.u === null ? us.length : us.indexOf(o.u); if (k >= 0) pos = k; }
  return i < pos || hist.some(a => a.unit === u && a.passed && a.at > o.at);
}
// ================= 学年ごとの スタート（2026年11月13日） =================
// 途中から 入った子は、その学年の スタートから はじめる。スタートより 前の 単元は 合格あつかい（やりたければ「前の 単元」から えらべる）。
// はじめの スタート＝国語（漢検）と 算数は、その シリーズで、その学年（か それより 上）の さいしょの 単元。ほかの 科目は はじめから。
// 先生が「ロードマップ」の 画面で 変えられる：Store の startDef[学年][シリーズ] = 単元（null＝ぜんぶ 合格あつかい）
function startOf(g, se) {
  const us = realUnits(se), D = (Store.get().startDef || {})[g] || {};
  if (se.id in D) { if (D[se.id] === null) return us.length; const k = us.indexOf(D[se.id]); if (k >= 0) return k; }
  if (!FIN.subj.includes(subjectOf(se).id)) return 0;   // とばすのは 国語（漢検）と 算数だけ。パソコン・社会・理科・音楽・英語・オプションは はじめから（先生が 変えられる）
  const i = planOf(se).findIndex(x => x.g >= g);
  return i < 0 ? us.length : i;
}
// その子の すすみぐあいを、g年の スタートに する。at を 空に して おくので、前に 合格した 単元は 合格の まま
function applyStart(kid, g, by) {
  const S = Store.get(); S.road = S.road || {}; const o = S.road[kid] = S.road[kid] || {};
  SUBJECTS.forEach(s => s.series.forEach(se => {
    const us = realUnits(se); if (!us.length) return;
    const pos = startOf(g, se);
    if (pos > 0) o[se.id] = { pos, u: us[pos] || null, at: '', by, start: g }; else delete o[se.id];
  }));
  Store.save();
}
function roadStart(kid) {
  const g = +$('#rs_g').value, c = Store.get().users.find(u => u.id === kid);
  if (!confirm(`${c.name} の すすみぐあいを「${g}年の スタート」に します。${g}年より 前の 勉強は 合格あつかいに なります（やりたければ えらべます）。前に 合格した 記録と ルトは そのままです。`)) return;
  applyStart(kid, g, me.id); tKid = kid; showTeacher('child'); $('.roadadm').open = true;
}
// ================= 学年の「仕上げ」（2026年11月13日。数・ルト・合格ラインは 仮） =================
// 1〜6年。その学年までの 国語（漢検）と 算数の 単元が ぜんぶ 合格に なると ひらく。
// その学年の 単元から 50問（算数 30・国語 20）。合格すると 30ルト。合格すると、国語と 算数の 次の学年が ひらく
// 2026年11月19日：国語（文法・古典）x6 も 入れる（その学年の 文法も ぜんぶ 合格で 仕上げが ひらく。文法だけ 先に 進みすぎない）
const FIN = { subj: ['math', 'kanken', 'x6'], n: 50, math: 30, x6: 5, ruto: 30 };
const finId = g => `fin-${g}`;
const finPassed = (hist, g) => hist.some(a => a.unit === finId(g) && a.passed && !a.invalid);
// 2026年12月3日（点検 第49回・ユーザー 決定）：特殊算（⑰ 文章題の とき方。ならべ方と 組み合わせ方 m17-b16 は のぞく）は 学習指導要領の 必須では ないので「発展」。
// 仕上げを ひらく 条件と 仕上げの 問題から 外す。単元は これまでどおり 解ける
const isAdv = u => /^m17-(\d+|t\d+)$/.test(u);
Object.keys(UNITS).forEach(u => { if (isAdv(u)) { UNITS[u].adv = true; UNITS[u].name += '（{発展|はってん}）'; } });
const finNeed = g => FIN.subj.flatMap(id => SUBJECTS.find(s => s.id === id).series.flatMap(realUnits)).filter(u => unitGrade(u) <= g && !UNITS[u].adv);
const finReady = (hist, g) => finNeed(g).every(u => cleared(hist, u));
function finMake(g) {
  const qKeys = new Set(), out = [];
  const okQ = q => q && !q.tap && !q.sound && !q.judge && !q.keys && !q.arrows;
  const take = (sid, n) => {
    const us = shuffle(SUBJECTS.find(s => s.id === sid).series.flatMap(realUnits).filter(u => unitGrade(u) === g && !UNITS[u].adv));
    const got = [];
    for (let i = 0; us.length && got.length < n && i < n * 6; i++) {
      const u = us[i % us.length];
      try { const q = UNITS[u].make(new Set()).find(x => okQ(x) && !qKeys.has(qKey(x))); if (q) { qKeys.add(qKey(q)); got.push(q); } } catch (e) { /* 作れない単元は とばす */ }
    }
    return got;
  };
  // 2026年12月3日（Codexの 点検 第19回）：文法・古典も 仕上げを ひらく 条件なので、その学年に 単元が あれば 国語 20問の うち 5問（5問は 仮）
  const bun = take('x6', FIN.x6);
  return [...take('math', FIN.math), ...take('kanken', FIN.n - FIN.math - bun.length), ...bun];   // 算数 → 国語の じゅん（答えの 入れ方が 行ったり来たり しないように）
}
for (let g = 1; g <= 6; g++) UNITS[finId(g)] = {
  id: finId(g), subject: 'fin', kind: 'fin', extra: true, grade: g, pass: 0.8, name: `${g}{年|ねん}の {仕上|しあ}げ`, make: () => finMake(g),
  lecture: [`${g}{年|ねん}の {算数|さんすう}と {国語|こくご}（{漢検|かんけん}・{文法|ぶんぽう}・{古典|こてん}）から、${FIN.n}{問|もん} {出|で}るよ。`,
    `8{割|わり}（${FIN.n * 0.8}{問|もん}）{正解|せいかい}で {合格|ごうかく}。{合格|ごうかく}すると ${FIN.ruto}ルト もらえて、{次|つぎ}の {学年|がくねん}の {勉強|べんきょう}が ひらくよ。`],
};
// 単元の 名前が かさならないように（2026年11月13日）：漢検は 級を 前に つける（10級 読み①）。まとめテスト・苦手まとめは【シリーズの 名前】を つける。
// もとの 名前は base に のこす（名前で 見分ける ところ：isYomi・review.js の KEXAM は base を 見る）
SUBJECTS.forEach(s => s.series.forEach(se => se.units.forEach(u => {
  const U = UNITS[u]; if (!U || U.base) return; U.base = U.name;
  if (U.extra) U.name = `${U.name}【${se.name}】`; else if (s.id === 'kanken') U.name = `${se.name} ${U.name}`;
})));
// 2026年12月3日（点検の 追記）：英単語の 単元の 番号（①②…）を、シリーズの 中で 出る じゅんに ふり直す（作った じゅんの ままだと ⑦の 次が ㊽ などに なって いた）
(() => {
  const C = n => n <= 20 ? String.fromCharCode(0x2460 + n - 1) : n <= 35 ? String.fromCharCode(0x3251 + n - 21) : n <= 50 ? String.fromCharCode(0x32B1 + n - 36) : `(${n})`;
  const NUM = /[①-⑳㉑-㉟㊱-㊿]|\(\d+\)/;
  ['x3w', 'x3p2', 'x3g2'].forEach(sid => {
    const se = SUBJECTS.flatMap(s => s.series).find(s => s.id === sid); if (!se) return;
    const us = se.units.filter(u => UNITS[u] && !UNITS[u].extra).map((u, i) => [u, i]).sort((a, b) => unitGradeDefault(a[0]) - unitGradeDefault(b[0]) || a[1] - b[1]).map(x => x[0]);
    const cnt = {};
    us.forEach(u => { const U = UNITS[u], m = U.name.match(NUM); if (!m) return; const key = U.name.slice(0, m.index); cnt[key] = (cnt[key] || 0) + 1;
      const nm = U.name.slice(0, m.index) + C(cnt[key]) + U.name.slice(m.index + m[0].length); U.name = nm; if (U.base) U.base = U.base.replace(NUM, C(cnt[key])); });
  });
  // 小学校と 中学で 同じ 名前の 単元
  if (UNITS['nj3-6']) UNITS['nj3-6'].name += '（{中|ちゅう}2）'; if (UNITS['x1j-6']) UNITS['x1j-6'].name += '（{中学|ちゅうがく}）';
})();
// それでも 同じ 名前が のこる 単元（社会の「関東」など）は、後ろに（シリーズの 名前）を つける
(() => { const n = {}; Object.values(UNITS).forEach(U => n[U.name] = (n[U.name] || 0) + 1);
  SUBJECTS.forEach(s => s.series.forEach(se => se.units.forEach(u => { const U = UNITS[u]; if (U && n[U.name] > 1) U.name = `${U.name}（${se.name}）`; }))); })();
// 仕上げの じょうたい：'done'・'now'・'lock'。いまの学年より 前の 仕上げは 出さない（null）
// 1日1回（2026年11月13日）：今日 もう やった（合格しなかった）ときは 'wait'
const finToday = (hist, g) => hist.some(a => a.unit === finId(g) && a.day === Store.today());
function finStep(g, hist, grade = me.grade) {
  if (g < grade) return null;
  if (finPassed(hist, g)) return 'done';
  if (!finReady(hist, g)) return 'lock';
  return finToday(hist, g) ? 'wait' : 'now';
}
// いま 目ざす 仕上げ（いちばん 下の まだの 学年）
function finCurrent(hist, grade = me.grade) {
  for (let g = grade; g <= 6; g++) { const s = finStep(g, hist, grade); if (s && s !== 'done') return { g, s }; }
  return null;
}

// シリーズが ひらくか：さいしょの 単元が その学年で ひらくか
// 前の まとまりが ぜんぶ 合格するまで ひらかない シリーズ（2026年12月4日 ユーザー：「ROOTに 通った 子は 中学で 学習に 困らない 基盤を」）。
// 英語は 学年で ひらく ように したので（v=478）、とちゅうで 入った 子が 中1の 文法を とばして 中2に 進まない ように 順番を 守る
const SERIES_AFTER = { x3k5: ['x3j'], x3j2: ['x3j'], x3k4: ['x3j2'], x3j3: ['x3j2'], x3k3: ['x3j3'] };
const seriesAfterOK = (se, hist) => (SERIES_AFTER[se.id] || []).every(id => { const p = seriesById(id); return !p || realUnits(p).every(u => cleared(hist, u)); });
function seriesOpen(se, hist, grade = me.grade) {
  if (me && me.test) return true;   /* テスト用：前の まとまりが 終わって いなくても ひらく（英検5〜3級の 形・中2・中3の 文法。2026年12月20日） */
  const us = realUnits(se);
  // 2026年12月4日（Museの 点検 9b）：合格が 1つ あっても、順番を 守る シリーズは 前の まとまりが 終わるまで ひらかない
  // （宿題で 中2の 1単元に 合格 → 中2 ぜんぶ ひらく、を ふさぐ。合格の 記録は そのまま。宿題に 出した 単元は canOpen で ひらく）
  return !us.length
    || (us.some(u => cleared(hist, u)) && seriesAfterOK(se, hist))
    || (gradeOK(us[0], hist, grade) && seriesAfterOK(se, hist));
}
// 単元の じょうたい：'done'（合格した）・'now'（いま やる）・'lock'（まだ）
function unitStep(u, hist) {
  const U = UNITS[u], se = SUBJECTS.flatMap(s => s.series).find(x => x.id === U.series);
  if (me && me.test) return se && !U.extra && U.kind !== 'fin' && cleared(hist, u) ? 'done' : 'now';   /* テスト用：順番も 学年も 関係なく ぜんぶ できる */
  if (U.kind === 'fin') { const s = finStep(U.grade, hist); return s === 'now' || s === 'done' ? s : 'lock'; }
  if (!se) return 'now';
  if (!seriesOpen(se, hist)) return 'lock';
  if (U.kind === 'sofuku') return Spaced.blocks(se.id, hist).length ? 'now' : 'lock';   // 5単元ごとの 総復習（spaced.js）
  if (U.extra) return U.kind === 'weak' ? (Review.ready(se.id, hist) ? 'now' : 'lock') : realUnits(se).every(x => cleared(hist, x)) ? 'now' : 'lock';
  if (cleared(hist, u)) return 'done';
  if (!gradeOK(u, hist)) return 'lock';
  const R_ = realUnits(se), i = R_.indexOf(u);
  // 発展で ない 単元は、前の 発展の 単元を とばして、その 前の 単元が 合格なら ひらく（点検 第49回）
  const prev = U.adv ? R_[i - 1] : R_.slice(0, Math.max(i, 0)).reverse().find(x => !UNITS[x].adv);
  if (i <= 0 || !prev || cleared(hist, prev)) return 'now';
  // 読みの 先取り：読みの 単元どうしの 順番だけ 守る
  if (yomiPre(u, hist)) { const ys = R_.filter(isYomi), j = ys.indexOf(u); return j <= 0 || cleared(hist, ys[j - 1]) ? 'now' : 'lock'; }
  return 'lock';
}
const canOpen = (u, hist) => unitStep(u, hist) !== 'lock' || assignPending(me.id, hist).some(a => a.unit === u);

// スマホ・タブレット（指だけで さわる 画面）では、キーボードや 音が いる 科目を 出さない（2026年11月18日 社長）
// パソコン（キーボード・ローマ字・ロボット）と 音楽。マウスの ある パソコンでは 出す
const PC_ONLY = new Set(['x0', 'x2']);
const isPhone = () => matchMedia('(pointer: coarse) and (hover: none)').matches;
const hideSubj = s => !!s && isPhone() && PC_ONLY.has(s.id);
const hideUnit = u => { const U = UNITS[u]; if (!U) return false; const se = seriesById(U.series); return hideSubj(se && subjectOf(se)); };
function recommendations(hist) {
  const rec = [];
  // 苦手まとめ（試作品では、苦手な単元をもう一度）
  // おすすめの順（仕様書）：苦手まとめ → 苦手な単元 → 次の単元 → 復習 → まとめテスト
  // 1〜3年生は 計算（算数）を いちばん先に すすめる（2026年11月12日。基礎の 計算を しっかり）
  const subjOrder = me.grade <= 3 ? [...SUBJECTS].sort((a, b) => (b.id === 'math') - (a.id === 'math')) : SUBJECTS;
  if (me.label) subjOrder.sort((a, b) => (b.id === 'x7') - (a.id === 'x7'));   // 年長・年少の 子は ひらがな・カタカナを いちばん 先に おすすめ
  // オプションの科目（詰将棋）は おすすめに 出さない。やりたい子が「すすみぐあい」から えらぶ
  const series = subjOrder.filter(s => !OPTIONAL.has(s.id) && !hideSubj(s) && !(s.id === 'x7' && !me.label && me.grade >= 2)).flatMap(s => s.series).filter(se => se.units.length);   // 年長むけの ひらがな・かず（x7）は、2年生より 上の 子には おすすめに 出さない（6年に「かずを かぞえよう」が 出て いた。2026年11月18日）
  const real = se => se.units.filter(u => !UNITS[u].extra);
  series.filter(se => !se.noSum).forEach(se => { const id = `weak-${se.id}`; if (Review.ready(se.id, hist) && !Rules.unitState(hist, id).finished) rec.push({ unit: id, why: '{苦手|にがて}' }); });
  // 5単元ごとの 総復習：苦手まとめの つぎ。カードは 1つだけ
  series.filter(se => !se.noSum).forEach(se => { if (Spaced.blocks(se.id, hist).length) rec.push({ unit: `sofuku-${se.id}`, why: '{総復習|そうふくしゅう}' }); });
  Rules.weakUnits(hist).filter(w => !UNITS[w.unit].extra && !hideUnit(w.unit) && !OPTIONAL.has(subjectOf(seriesById(UNITS[w.unit].series))?.id) &&!Rules.unitState(hist, w.unit).finished).forEach(w => rec.push({ unit: w.unit, why: '{苦手|にがて}' }));
  const nx = [];
  for (const se of series) for (const u of real(se)) { const st = Rules.unitState(hist, u); if (!st.perfect && (st.tries || !cleared(hist, u))) nx.push({ unit: u, why: 'つぎの{勉強|べんきょう}' }); }   // 学年の スタートで とばした 単元（やって いない）は すすめない
  // 算数の「つぎの単元」は 教科書（わくわく算数）の 月の 順に ならべる（2026年12月3日 案B'。textbook_month.js）。ほかの 科目の 場所は そのまま
  { const isM = r => UNITS[r.unit].subject === 'math', ms = nx.filter(isM).map((r, i) => [r, i]).sort((a, b) => (unitGrade(a[0].unit) - unitGrade(b[0].unit)) || (textOrder(a[0].unit) - textOrder(b[0].unit)) || (a[1] - b[1])).map(x => x[0]); let k = 0; rec.push(...nx.map(r => isM(r) ? ms[k++] : r)); }
  for (const se of series) for (const u of real(se)) { if (Rules.unitState(hist, u).reviewNext) rec.push({ unit: u, why: '' }); }
  series.filter(se => !se.noSum).forEach(se => { const id = `all-${se.id}`; if (real(se).every(u => Rules.unitState(hist, u).tries) && !Rules.unitState(hist, id).finished) rec.push({ unit: id, why: 'まとめ' }); });
  const f = finCurrent(hist); if (f && f.s === 'now') rec.unshift({ unit: finId(f.g), why: '{仕上|しあ}げ' });   // 学年の 仕上げが ひらいたら いちばん先に
  // 苦手まとめは 1つだけ 出す（同じ ような カードが ならばないように。2026年11月13日）
  const seen = new Set(); let weak = 0, sf = 0; return rec.filter(r => unitStep(r.unit, hist) !== 'lock' && !seen.has(r.unit) && seen.add(r.unit) && !(UNITS[r.unit].kind === 'weak' && weak++) && !(UNITS[r.unit].kind === 'sofuku' && sf++)).slice(0, 4);
}

// テスト用の アカウントだけ：見る 学年を 切りかえる（ふりがな・字の 大きさ・キーボードなどが その学年に なる。2026年12月20日 ユーザー）
const testGradeBox = () => !me.test ? '' : `<p class="testg"><label for="testg">テスト用：</label><select id="testg" onchange="testGrade(+this.value)">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}" ${g === me.grade ? 'selected' : ''}>${g}年生の 画面で 見る</option>`).join('')}</select></p>`;
function testGrade(g) { const u = Store.get().users.find(x => x.id === me.id); if (!u || !u.test || !(g >= 1 && g <= 6)) return; u.grade = g; me = u; monthOpen = null; Store.save(); route(); }
// 単元の 名前の「（1〜5）」などは 1つの かたまりで 折る（「（」だけ 行の さいごに のこらない ように。2026年12月9日 ユーザー）
const nowrapParen = h => h.replace(/[（(【][^（()）【】]{1,60}[）)】]/g, m => `<span class="nw">${m}</span>`);
function showTop() {
  delete document.body.dataset.subj;   // 講義・問題の 画面の 教科の 色を もどす
  const hist = Store.attemptsOf(me.id), pz = new Map(Pause.list().map(x => [x.unit, x]));   // pz：とちゅうで やめた 勉強（v=700）
  const unitBtn = (u, why, go, hw, ico) => {   // ico：教科の 印を 前に 出す（教科が まざる ならび だけ。v=687）
      // hw：宿題の カード（前に おしまいに した 単元でも「おしまい」と 出さない）
    const st = Rules.unitState(hist, u), U = UNITS[u];
    const tag = pz.has(u) ? R(`とちゅう ${pz.get(u).i}／${pz.get(u).qs.length}`) : hw ? '' : st.finished ? ICO.check + R('おしまい') : st.reviewNext ? R('あと1{回|かい}') : st.retake ? R('もう{一度|いちど}') : st.tries ? R(`さいこう ${st.best}{点|てん}`) : '';
    const plain = t => String(t).replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\(([ぁ-ん]+)\)/g, ''), dup = why && plain(U.name).startsWith(plain(why));   // 「苦手」と「苦手まとめ」の ように、名前と 同じ ことばの ラベルは 出さない（2026年12月9日）
    return `<button class="unit s-${U.subject} ${hw ? 'hwcard' : st.finished ? 'done' : ''} ${why === 'いま' ? 'now' : ''}" onclick="startUnit('${u}')">${ico ? SUBJ_ICO[U.subject] || '' : ''}${why && !dup ? `<small>${R(why)}</small>` : ''}<span class="nm">${nowrapParen(R(U.name))}</span><span class="tag">${tag}</span>${go ? `<span class="go">${R(pz.has(u) ? 'つづきから' : st.tries && !st.finished ? 'つづける' : 'はじめる')}</span>` : ''}</button>`;
  };
  // きょうの ミッション（スマイルゼミを 参考に 2026年12月10日）：おすすめの 1つめを 大きな カードに。教科の 色と、めあて（合格まで あと 何点か）を 大きく 出す
  const mission = (u, why, go) => {   // go：日割りの カード
    const st = Rules.unitState(hist, u), U = UNITS[u], sj = SUBJECTS.find(x => x.id === U.subject);
    // まだ やって いない 単元は、問題を 1回 作って 何問・何点か 数える（漢検の まとめテストは 1問の 点数が ちがう。10問と きめつけない）
    let tot = st.last && st.last.total, nq = 0; if (!tot) { try { const z = U.make(new Set()); nq = z.length; tot = z.reduce((t, q) => t + (q.pts || 1), 0); } catch (e) { tot = 10; } }
    const plain = t => String(t).replace(/\{([^|}]*)\|[^}]*\}/g, '$1'); if (why && plain(U.name).startsWith(plain(why))) why = '';   // 「苦手」と「苦手まとめ」が ならばない ように
    const need = Math.ceil((U.pass || 0.8) * tot - 1e-9);
    const best = `さいこう ${st.best}{点|てん}。`, goal = (pz.has(u) ? [`${pz.get(u).qs.length}{問|もん}の うち、${pz.get(u).i}{問|もん} こたえたよ。`] : !go && st.reviewNext ? ['あと 1{回|かい}で おしまい。'] : !go && st.tries && st.best < need ? [best, `{合格|ごうかく}まで あと ${need - st.best}{点|てん}。`] : !go && st.tries ? [best, `つぎは ${tot}{点|てん}を めざそう。`]
      : [`ぜんぶで ${nq && nq !== tot ? `${nq}{問|もん}（${tot}{点|てん}まんてん）` : `${tot}{問|もん}`}。`, `${need}{点|てん}で {合格|ごうかく}。`]).map(x => `<span class="sen">${R(x)}</span>`).join('');   /* 文ごとに 折り返す（2026年12月16日 UI 1B） */
    return `<button class="mission s-${U.subject}" onclick="${go || `startUnit('${u}')`}"><span class="mtop">${sj ? `<span class="mchip">${SUBJ_ICO[sj.id] || ''}<span>${R(sj.name)}</span></span>` : ''}${why ? `<span class="mwhy">${R(why)}</span>` : ''}</span>
      <span class="mname">${nowrapParen(R(U.name))}</span><span class="mgoal">${goal}</span><span class="go">${R(pz.has(u) ? 'つづきから' : st.tries && !go ? 'つづける' : 'はじめる')}</span></button>`;
  };
  const hwA = assignPending(me.id, hist).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9'))), hw = [...new Set(hwA.map(a => a.unit))].filter(u => !hideUnit(u));
  const hi = Hiwari.active(), rec = recommendations(hist).filter(r => !hw.includes(r.unit) && (!hi || Hiwari.special(UNITS[r.unit])));   // 日割りの 子には、メニューの ほかは 仕上げ・まとめだけ
  const menu = hi ? Hiwari.home(mission) : '', half = [...pz.keys()].filter(u => !hw.includes(u) && !hideUnit(u) && canOpen(u, hist) && !(hi ? Hiwari.has(u) : rec.some(r => r.unit === u)));   // half：とちゅうの 勉強で、上の ならびに ない もの
  const month = roadMonth(hist, unitBtn), subjs = SUBJECTS.filter(s => !OPTIONAL.has(s.id) && !hideSubj(s)), low = s => s.id === 'x7' && !me.label && me.grade >= 3;   // 年長むけの ひらがな・かずは、3年から 上では いちばん 下（v=700）
  app().innerHTML = header(`${isPhone() ? '' : `<button onclick="Typing.menu()">${R('タイピング')}</button>`}<button onclick="showAccount()">${R('{口座|こうざ}')}</button>`) + `
  <main>
    ${testGradeBox()}
    <div class="home2"><div class="hmain">
    ${hw.length ? `<h2>${R('{宿題|しゅくだい}')}</h2><p class="note">${R('{合格|ごうかく}すると おわり。')}</p><div class="units rec-sub">${hw.map(u => unitBtn(u, hwLabel(hwA.find(a => a.unit === u).due), false, true, true)).join('')}</div>` : ''}
    ${hi ? menu + (rec.length ? `<p class="subhead">${R('テスト')}</p><div class="units rec-sub">${rec.map(r => unitBtn(r.unit, r.why, false, false, true)).join('')}</div>` : '') : `<h2>${R('きょうの {勉強|べんきょう}')}</h2>
    ${rec.length ? `<div class="rec-main">${mission(rec[0].unit, rec[0].why === 'つぎの{勉強|べんきょう}' ? 'まずは これ' : rec[0].why)}</div>
    ${rec.length > 1 ? `<p class="subhead">${R('ほかに できる {勉強|べんきょう}')}</p>
    <div class="units rec-sub">${rec.slice(1).map(r => unitBtn(r.unit, r.why === 'つぎの{勉強|べんきょう}' ? '' : r.why, false, false, true)).join('')}</div>` : ''}` : R('ぜんぶ おしまい！')}`}
    ${half.length ? `<p class="subhead">${R('とちゅうの {勉強|べんきょう}')}</p><div class="units rec-sub">${half.map(u => unitBtn(u, '', false, false, true)).join('')}</div>` : ''}
    </div><aside class="hside">
    <h2>${R('すすみぐあい')}</h2>
    ${hi ? Hiwari.side() : todayDots()}
    ${weekKid(me.id)}
    ${hi ? '' : paceKid(me.id)}
    ${hw.length ? '' : `<p class="note hwnone">${R('{宿題|しゅくだい}は ないよ。')}</p>`}
    ${Shiori.home()}
    </aside></div>
    ${hi ? `<details class="kdetail mfold"${monthShow ? ' open' : ''} ontoggle="monthShow=this.open"><summary><span>${R('{月|つき}ごとの {勉強|べんきょう}を {見|み}る')}</span></summary>${month}</details>` : `<h2>${R('{月|つき}ごとの {勉強|べんきょう}')}</h2>
    <p class="note">${R('{合格|ごうかく}すると、つぎの {勉強|べんきょう}が ひらくよ。')}</p>
    ${month}`}
    ${finBox(hist, unitBtn)}
    ${kinderNow(hist) ? '' : `<details class="kdetail"><summary><span>${R('{学年|がくねん}の {仕上|しあ}げ')}</span></summary>
      <p class="note">${R('{国語|こくご}と {算数|さんすう}が ぜんぶ {合格|ごうかく}に なると ひらくよ。')}</p>
      ${finBox(hist, unitBtn, true)}</details>`}
    <h2>${R('{教科|きょうか}から えらぶ')}</h2>
    <div class="subjs">${[...subjs.filter(s => !low(s)), ...subjs.filter(low)].map(s => roadSubject(s, hist, unitBtn)).join('')}</div>
    <h2>${R('すきな ときに')}</h2>
    <div class="subjs">${SUBJECTS.filter(s => OPTIONAL.has(s.id) && !hideSubj(s)).map(s => roadSubject(s, hist, unitBtn)).join('')}</div>
    <p class="xfer">${R('{先生|せんせい}と つかう')}：<button class="mini" onclick="Transfer.showCopy(me.id)">${R('{記録|きろく}を コピー')}</button> <button class="mini" onclick="Transfer.showLoad(() => showTop())">${R('{記録|きろく}を {読|よ}みこむ')}</button></p>
  </main>`;
  const ob = document.querySelector('.mbox.open');   // 月の 箱は、えらんで いる 月（はじめは 今月）が 見える ところまで 横に ずらす
  if (ob) ob.parentNode.scrollLeft = Math.max(0, ob.offsetLeft - ob.parentNode.offsetLeft - 60);
}
// 先生の画面（子どもごと）：シリーズごとに「いまの単元」を えらびなおす。前に もどす＝差し戻し、後ろ＝先に進める
function roadAdminHTML(kid) {
  const hist = Store.attemptsOf(kid), adj = roadAdj(kid), users = Store.get().users;
  const posOf = se => { const us = realUnits(se), i = us.findIndex(u => !cleared(hist, u, kid)); return i < 0 ? us.length : i; };
  return `<details class="roadadm"><summary>すすみぐあいの調整（差し戻し・先に進める）</summary>
    <p class="note">「いまの勉強」を前にもどすと、そこから後ろはもう一度合格するまで「まだ」になります（差し戻し）。後ろにすると、そこより前は合格あつかいになります。ルトの記録は消えません。</p>
    <p><b>学年のスタートにする</b>（途中から入った子など）：<select id="rs_g">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}" ${g === (users.find(u => u.id === kid) || {}).grade ? 'selected' : ''}>${g}年のスタート</option>`).join('')}</select>
      <button onclick="roadStart('${kid}')">このスタートにする</button> <span class="note">ぜんぶのシリーズをまとめて変えます。スタートの場所は「ロードマップ」タブで決めます。</span></p>
    ${SUBJECTS.filter(s => s.series.some(se => se.units.length)).map(s => `<h3>${R(s.name)}</h3><table class="list"><tr><th>シリーズ</th><th>いまの勉強</th><th>調整</th></tr>
      ${s.series.filter(se => se.units.length).map(se => { const us = realUnits(se), p = posOf(se), o = adj[se.id], by = o && users.find(u => u.id === o.by);
        return `<tr><td>${R(se.name)}</td><td><select onchange="roadSet('${kid}','${se.id}',+this.value,${p})">
          ${us.map((u, i) => `<option value="${i}" ${i === p ? 'selected' : ''}>${i + 1}. ${esc(UNITS[u].name.replace(/\{([^|}]+)\|[^}]*\}/g, '$1'))}</option>`).join('')}
          <option value="${us.length}" ${p === us.length ? 'selected' : ''}>（ぜんぶ合格）</option></select></td>
          <td>${o ? `<small>${o.start ? `${o.start}年のスタート` : `${o.at.slice(5, 10).replace('-', '/')} ${esc(by ? by.name : '')}が調整`}</small> <button onclick="roadClear('${kid}','${se.id}')">調整を消す</button>` : ''}</td></tr>`; }).join('')}</table>`).join('')}
    ${finAdminHTML(kid, hist)}
  </details>`;
}
// 先生が 学年の 仕上げを「合格」に する（2026年11月13日）。テストを うけなくても 次の学年が ひらく。
// ルトは 出さない（仮）。記録は attempts に kind:'teacher' で のこす（ルトの回・練習の 数には 入らない）
function finAdminHTML(kid, hist) {
  const c = Store.get().users.find(u => u.id === kid), users = Store.get().users;
  const rows = [];
  for (let g = c.grade; g <= 6; g++) {
    const t = hist.find(a => a.unit === finId(g) && a.kind === 'teacher'), by = t && users.find(u => u.id === t.by);
    const st = t ? `先生が合格にした（${t.day.slice(5).replace('-', '/')} ${esc(by ? by.name : '')}）` : finPassed(hist, g) ? 'テストで合格' : finReady(hist, g) ? 'テストをうけられる' : 'まだひらいていない';
    rows.push(`<tr><td>${g}年の仕上げ</td><td>${st}</td><td>${t ? `<button onclick="finTeacher('${kid}',${g},false)">取り消す</button>` : finPassed(hist, g) ? '' : `<button onclick="finTeacher('${kid}',${g},true)">合格にする</button>`}</td></tr>`);
  }
  return `<h3>学年の仕上げ</h3><p class="note">「合格にする」と、仕上げのテストを合格あつかいにします。その学年までの国語・算数の勉強がぜんぶ合格なら、次の学年がひらきます（勉強を先に進めるときは、上の「調整」を使う）。ルトは出ません（仮）。</p>
    <table class="list"><tr><th>仕上げ</th><th>いま</th><th></th></tr>${rows.join('')}</table>`;
}
function finTeacher(kid, g, on) {
  const c = Store.get().users.find(u => u.id === kid);
  if (!confirm(on ? `${c.name}の${g}年の仕上げを合格あつかいにします。` : `${g}年の仕上げの「先生が合格にした」を取り消します。`)) return;
  const S = Store.get();
  if (on) Store.addAttempt(kid, { unit: finId(g), day: Store.today(), at: new Date().toISOString(), kind: 'teacher', passed: true, perfect: false, score: 0, total: 0, ruto: 0, bonus: 0, invalid: null, notes: ['先生が合格にした'], questions: [], by: me.id });
  else { S.attempts = S.attempts.filter(a => !(a.child === kid && a.unit === finId(g) && a.kind === 'teacher')); Store.save(); }
  tKid = kid; showTeacher('child'); $('.roadadm').open = true;
}
function roadSet(kid, sid, pos, old) {
  const se = seriesById(sid), us = realUnits(se), nm = i => i >= us.length ? 'ぜんぶ合格' : UNITS[us[i]].name.replace(/\{([^|}]+)\|[^}]*\}/g, '$1');
  const msg = pos < old ? `差し戻します：「${nm(pos)}」からもう一度。後ろの勉強は、合格するまで「まだ」になります。` : `先に進めます：「${nm(pos)}」から。前の勉強は合格あつかいになります。`;
  if (!confirm(msg)) { tKid = kid; showTeacher('child'); $('.roadadm').open = true; return; }
  const S = Store.get(); S.road = S.road || {}; S.road[kid] = S.road[kid] || {};
  S.road[kid][sid] = { pos, u: us[pos] || null, at: new Date().toISOString(), by: me.id }; Store.save();
  tKid = kid; showTeacher('child'); $('.roadadm').open = true;
}
function roadClear(kid, sid) {
  if (!confirm('調整を消して、子どもの合格の記録どおりにもどします。')) return;
  const S = Store.get(); delete S.road[kid][sid]; Store.save();
  tKid = kid; showTeacher('child'); $('.roadadm').open = true;
}
// ================= 先生の画面「ロードマップ」：単元を ドラッグして、ひらく学年と 順番を 変える =================
// 行＝シリーズ、列＝学年。左から右へ ならんだ順が、その シリーズの 順番。シリーズを こえては 動かせない（保護者のページの らんが 変わるため）
// タブレットでも 使えるように、カードを おして えらび → 置きたい ところを おす、でも 動かせる
const PLAN_COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const gName = g => g > 6 ? `中${g - 6}` : `${g}年`;
let planPick = null, planSubj = 'math', planStartG = 0, planView = 'table', planFlowSer = null, planPeek = null;   // planView：'table'＝表、'flow'＝フローチャート（2026年12月3日 ユーザー：A＋B）   // planStartG：学年の スタートを 決める モード（0＝ふつう）
function planSetStart(g, sid, u) {
  const S = Store.get(); S.startDef = S.startDef || {}; S.startDef[g] = S.startDef[g] || {};
  if (u === undefined) delete S.startDef[g][sid]; else S.startDef[g][sid] = u;
  S.planLog = S.planLog || []; S.planLog.push({ at: new Date().toISOString(), by: me.id, what: `${g}年のスタート（${plainName(seriesById(sid).name)}）：${u === undefined ? 'はじめにもどした' : u === null ? 'ぜんぶ合格あつかい' : plainName(UNITS[u].name)}` });
  Store.save(); showTeacher('plan');
}
const plainName = s => String(s).replace(/\{([^|}]+)\|[^}]*\}/g, '$1').replace(/\[\[([^|\]]+)(\|[^\]]*)?\]\]/g, '$1');
// 学年ごとの 単元の 数（ぜんぶの 科目。2026年11月15日）：多すぎる 学年が ないかを 見る ための 表。まとめテスト・苦手まとめは 数えない
function planTotals(subs) {
  const rows = subs.map(x => [plainName(x.name), PLAN_COLS.map(g => x.series.reduce((n, se) => n + planOf(se).filter(p => p.g === g).length, 0))]);
  const tot = PLAN_COLS.map((_, i) => rows.reduce((n, r) => n + r[1][i], 0));
  return `<details class="summary"><summary><b>学年ごとの勉強の数（ぜんぶの科目）</b>　${PLAN_COLS.map((g, i) => `${gName(g)} ${tot[i]}`).join('・')}</summary>
    <table class="list"><tr><th>科目</th>${PLAN_COLS.map(g => `<th>${gName(g)}</th>`).join('')}<th>計</th></tr>
    ${rows.map(([n, c]) => `<tr><td>${n}</td>${c.map(v => `<td>${v || ''}</td>`).join('')}<td>${c.reduce((a, b) => a + b, 0)}</td></tr>`).join('')}
    <tr><th>計</th>${tot.map(v => `<th>${v}</th>`).join('')}<th>${tot.reduce((a, b) => a + b, 0)}</th></tr></table>
    <p class="note">変えたロードマップを Claude に見せるとき：<button class="mini" onclick="planExport()">ロードマップをファイルに書き出す</button>（roadmap.json がダウンロードのフォルダにできます。名前や記録は入りません）</p></details>`;
}
function planExport() {
  const S = Store.get(), d = { at: new Date().toISOString(), plan: S.plan || {}, startDef: S.startDef || {}, month: S.month || {} };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' })); a.download = 'roadmap.json'; a.click();
}
function planHTML() {
  const subs = SUBJECTS.filter(s => s.series.some(se => realUnits(se).length));
  const s = subs.find(x => x.id === planSubj) || subs[0], log = (Store.get().planLog || []).slice(-5).reverse(), users = Store.get().users;
  const colName = g => g === 7 ? (s.id === 'kanken' ? '前の級のあと' : '中1（6年で）') : g === 8 ? '中2（中1のあと）' : g === 9 ? '中3（中2のあと）' : `${g}年`;
  // 2026年11月14日見直し：①やることを2つに分けた（単元を動かす／学年のスタートを決める）②シリーズはたたんで、学年ごとの数だけ見せる（おすとひらく）
  // ③えらんだ単元をボタンで動かせる（前の学年・後の学年・先に・後に）④学年の見出しとシリーズの名前は、スクロールしても動かない ⑤単元をさがす ⑥学年ごとの単元の数
  const sers = s.series.filter(se => realUnits(se).length), q = planQ.trim();
  const nm = u => plainName(UNITS[u].base || UNITS[u].name), hit = u => q && nm(u).includes(q);
  const cntAll = PLAN_COLS.map(g => sers.reduce((n, se) => n + planOf(se).filter(x => x.g === g).length, 0));
  const pk = planPick && UNITS[planPick] && sers.some(se => se.id === UNITS[planPick].series) ? planPick : null;
  return `<div class="summary planmode"><b>なにをしますか</b>
      <button class="${planStartG ? '' : 'primary'}" onclick="planStartG=0;planPick=null;showTeacher('plan')">① 勉強の学年・順番を変える</button>
      <span class="pgrp">② 学年のスタートを決める：${[1, 2, 3, 4, 5, 6].map(g => `<button class="${planStartG === g ? 'primary' : ''}" onclick="planStartG=${g};planPick=null;showTeacher('plan')">${g}年</button>`).join('')}</span>
      ${planStartG ? `<p class="note">${ICO.flag}＝${planStartG}年のスタート（途中から入った子がはじめる場所）。<b>カードをおすと、そのシリーズのスタートが変わります。</b>うすいカード＝スタートより前（合格あつかい。子どもは「前の勉強」からえらべる）。はじめは国語（漢検）と算数が「その学年のさいしょの勉強」、ほかの科目ははじめから。</p>`
        : `<p class="note"><b>カードをおしてえらぶ → 下に出るボタンで動かす</b>（ドラッグでも動かせます）。同じシリーズの中だけ動かせます。左から右のじゅんにひらきます。学年の目安は Claude の案（仮）。</p>`}</div>
    ${planTotals(subs)}
    <nav class="sub">${subs.map(x => `<button class="${x === s ? 'on' : ''}" onclick="planSubj='${x.id}';planPick=null;showTeacher('plan')">${R(x.name)}</button>`).join('')}</nav>
    <p class="plantools">さがす <input id="planq" value="${esc(planQ)}" placeholder="勉強の名前（Enter）" style="width:12em" onchange="planQ=this.value;showTeacher('plan')">${q ? ` <button class="mini" onclick="planQ='';showTeacher('plan')">けす</button>` : ''}
      <button class="mini" onclick="planOpen=new Set(${JSON.stringify(sers.map(se => se.id)).replace(/"/g, "'")});showTeacher('plan')">ぜんぶひらく</button> <button class="mini" onclick="planOpen=new Set();showTeacher('plan')">ぜんぶとじる</button>
      <span class="note">シリーズの名前をおすと、ひらく／とじる</span></p>
    <p class="plantools">見せ方：<button class="mini ${planView === 'table' ? 'primary' : ''}" onclick="planView='table';showTeacher('plan')">表</button><button class="mini ${planView === 'flow' ? 'primary' : ''}" onclick="planView='flow';showTeacher('plan')">フローチャート</button></p>
    ${planView === 'flow' ? planFlowHTML(sers, colName, pk, nm, hit) : `<div class="planwrap"><table class="plan"><thead><tr><th>シリーズ</th>${PLAN_COLS.map((g, i) => `<th>${colName(g)}<br><small>${cntAll[i]}こ</small></th>`).join('')}</tr></thead>
    ${sers.map(se => { const P = planOf(se), changed = !!(Store.get().plan || {})[se.id];
      const sp = planStartG ? startOf(planStartG, se) : -1, sSet = planStartG && se.id in ((Store.get().startDef || {})[planStartG] || {});
      const open = planOpen.has(se.id) || P.some(x => hit(x.u)) || (pk && UNITS[pk].series === se.id);
      return `<tr class="${open ? 'open' : 'shut'}"><th><button class="pser" onclick="planOpen.has('${se.id}')?planOpen.delete('${se.id}'):planOpen.add('${se.id}');showTeacher('plan')">${open ? '▼' : '▶'} ${R(se.name)}</button> <small>${P.length}</small>${changed ? `<br><button class="mini" onclick="planReset('${se.id}')">はじめにもどす</button>` : ''}
        ${planStartG ? `<br><small>${sp >= P.length ? ICO.flag + ' ぜんぶ合格あつかい' : sp === 0 ? ICO.flag + ' はじめから' : `${ICO.flag} ${sp + 1}番目から`}</small>${open && sp < P.length ? `<br><button class="mini" onclick="planSetStart(${planStartG},'${se.id}',null)">ぜんぶ合格あつかいに</button>` : ''}${sSet ? `<br><button class="mini" onclick="planSetStart(${planStartG},'${se.id}')">スタートをはじめにもどす</button>` : ''}` : ''}</th>
      ${PLAN_COLS.map(g => { const L = P.filter(x => x.g === g);
        if (!open) return `<td class="pcell pc0" onclick="planOpen.add('${se.id}');showTeacher('plan')">${L.length ? `<span class="pcnt ${L.some(x => x.g !== unitGradeDefault(x.u)) ? 'moved' : ''}">${L.some(x => P.indexOf(x) === sp) ? ICO.flag + ' ' : ''}${L.length}</span>` : ''}</td>`;
        return `<td class="pcell" data-s="${se.id}" data-g="${g}" ondragover="planOver(event)" ondragleave="this.classList.remove('over')" ondrop="planDrop(event,'${se.id}',${g})" onclick="planTap(event,'${se.id}',${g})">
        ${L.map(x => `<div class="pcard ${pk === x.u ? 'pick' : ''} ${x.g !== unitGradeDefault(x.u) ? 'moved' : ''} ${P.indexOf(x) === sp ? 'startc' : ''} ${sp >= 0 && P.indexOf(x) < sp ? 'skipc' : ''} ${hit(x.u) ? 'hit' : ''}" draggable="true" data-u="${x.u}"
          ondragstart="event.dataTransfer.setData('text/plain','${x.u}');planPick='${x.u}'" onclick="planTap(event,'${se.id}',${g},'${x.u}')">${P.indexOf(x) === sp ? ICO.flag + ' ' : ''}${P.indexOf(x) + 1}. ${esc(nm(x.u))}${monthTag(x.u)}</div>`).join('')}</td>`; }).join('')}</tr>`; }).join('')}
    </table></div>`}
    ${pk && !planStartG ? (() => { const P = planOf(seriesById(UNITS[pk].series)), x = P.find(y => y.u === pk), i = P.indexOf(x);
      return `<div class="planbar"><b>${i + 1}. ${esc(nm(pk))}</b>（いま${gName(x.g)}）
        <button ${x.g <= 1 ? 'disabled' : ''} onclick="planNudge('g',-1)">◀ 前の学年へ</button><button ${x.g >= 9 ? 'disabled' : ''} onclick="planNudge('g',1)">後の学年へ ▶</button>
        <button ${i <= 0 || P[i - 1].g !== x.g ? 'disabled' : ''} onclick="planNudge('o',-1)">▲ 先に</button><button ${i >= P.length - 1 || P[i + 1].g !== x.g ? 'disabled' : ''} onclick="planNudge('o',1)">▼ 後に</button>
        ${monthable(pk) ? `<span class="pgrp">月：<select onchange="planSetMonth('${pk}',+this.value)">${[...MONTHS, 0].map(m => `<option value="${m}" ${unitMonth(pk) === m ? 'selected' : ''}>${m ? m + '月' : '月なし（もっと）'}</option>`).join('')}</select>${unitMonth(pk) !== unitMonthDefault(pk) ? `<button class="mini" onclick="planSetMonth('${pk}',null)">教科書の月（${unitMonthDefault(pk) || 'なし'}）にもどす</button>` : ''}</span>` : ''}
        <button onclick="planPeek=planPeek===planPick?null:planPick;showTeacher('plan')">問題の例を見る</button>
        <button onclick="planPick=null;showTeacher('plan')">えらぶのをやめる</button>${planPeek === pk ? planPeekHTML(pk) : ''}</div>`; })() : ''}
    ${FIN.subj.includes(s.id) ? `<p class="note">算数・国語のカードの「○月」＝月ごとのロードマップの月（算数は教科書、国語・漢字は月に同じくらいずつ。仮）。カードをえらぶと下で月を変えられます。${Object.keys(Store.get().month || {}).length ? ` <button class="mini" onclick="planMonthReset()">月をぜんぶ教科書の割り当てにもどす</button>` : ''}</p>` : ''}
    <p class="note">色がついたカード・数＝はじめの学年から動かした勉強。動かしても、子どもの合格の記録は消えません（もう合格した勉強は「おわった」のまま）。</p>
    ${log.length ? `<h3>さいきんの変更</h3><table class="list">${log.map(l => { const b = users.find(u => u.id === l.by); return `<tr><td>${l.at.slice(5, 16).replace('T', ' ').replace('-', '/')}</td><td>${esc(b ? b.name : '')}</td><td>${esc(l.what)}</td></tr>`; }).join('')}</table>` : ''}`;
}
let planQ = '', planOpen = new Set();   // さがす ことば・ひらいて いる シリーズ
// フローチャート（2026年12月3日 ユーザー「A＋B」）：1つの シリーズを、学年の 帯ごとに 箱と 矢印で 見せる。
// 箱を おして えらぶ → 下の ボタンで 動かす／ほかの 箱や 学年の 帯へ ドラッグ（表と 同じ planMove を 使う。データの 形は かえない）
function planFlowHTML(sers, colName, pk, nm, hit) {
  const se = sers.find(x => x.id === planFlowSer) || (pk && sers.find(x => x.id === UNITS[pk].series)) || sers[0], P = planOf(se);
  const sp = planStartG ? startOf(planStartG, se) : -1, gs = PLAN_COLS.filter(g => g <= Math.max(6, ...P.map(x => x.g)));
  const node = x => { const i = P.indexOf(x); return `<div class="fnode pcard ${pk === x.u ? 'pick' : ''} ${x.g !== unitGradeDefault(x.u) ? 'moved' : ''} ${i === sp ? 'startc' : ''} ${sp >= 0 && i < sp ? 'skipc' : ''} ${hit(x.u) ? 'hit' : ''}" draggable="true" data-u="${x.u}"
    ondragstart="event.dataTransfer.setData('text/plain','${x.u}');planPick='${x.u}'" onclick="planTap(event,'${se.id}',${x.g},'${x.u}')"><span class="fno">${i + 1}</span>${i === sp ? ICO.flag + ' ' : ''}${esc(nm(x.u))}${monthTag(x.u)}</div>`; };
  return `<p class="plantools">シリーズ：<select onchange="planFlowSer=this.value;planPick=null;showTeacher('plan')">${sers.map(x => `<option value="${x.id}" ${x === se ? 'selected' : ''}>${esc(plainName(x.name))}（${planOf(x).length}）</option>`).join('')}</select>
    <span class="note">矢印のじゅんにひらきます。箱をほかの箱の上にドラッグするとその前へ、学年の帯にドラッグするとその学年のおわりへ動きます。</span></p>
    <div class="flow">${gs.map((g, k) => { const L = P.filter(x => x.g === g);
      return `${k ? `<div class="fdown ${L.length ? '' : 'dim'}">↓</div>` : ''}<div class="flane ${L.length ? '' : 'empty'}" data-s="${se.id}" data-g="${g}" ondragover="planOver(event)" ondragleave="this.classList.remove('over')" ondrop="planDrop(event,'${se.id}',${g})" onclick="planTap(event,'${se.id}',${g})">
        <div class="flg">${colName(g)}<small>${L.length}</small></div><div class="fnodes">${L.length ? L.map(node).join('<span class="farr">→</span>') : '<span class="note">（ここにおくとこの学年へ）</span>'}</div></div>`; }).join('')}</div>`;
}
// えらんだ 単元の 問題の 例（3問）。先生が 中身を たしかめる ため。記録は のこさない
function planPeekHTML(u) {
  let qs = []; try { qs = UNITS[u].make().slice(0, 3); } catch (e) { return '<p class="note">この勉強は例を出せません。</p>'; }
  return `<ol class="peek">${qs.map(q => `<li>${Furigana.render(String(q.text || ''), 'none')}</li>`).join('')}</ol>`;
}
// えらんだ 単元を ボタンで 動かす：'g'＝学年（前・後）、'o'＝同じ 学年の 中の 順番（先・後）。動かした あとも えらんだ まま
function planNudge(kind, d) {
  const u = planPick; if (!u || !UNITS[u]) return;
  const sid = UNITS[u].series, P = planOf(seriesById(sid)), x = P.find(y => y.u === u), i = P.indexOf(x);
  if (kind === 'g') { const g = Math.min(9, Math.max(1, x.g + d)), first = P.find(y => y.g === g && y.u !== u); planMove(u, sid, g, d > 0 && first ? first.u : null); }   // 後の学年へ＝その学年の はじめ、前の学年へ＝その学年の おわり
  else if (d < 0) planMove(u, sid, x.g, P[i - 1].u);
  else { const nx = P[i + 2]; planMove(u, sid, x.g, nx && nx.g === x.g ? nx.u : null); }
  planPick = u; showTeacher('plan');
}
function planOver(e) { e.preventDefault(); e.currentTarget.classList.add('over'); }
function planDrop(e, sid, g) {
  e.preventDefault(); e.stopPropagation();
  const u = e.dataTransfer.getData('text/plain') || planPick, card = e.target.closest('.pcard');
  planMove(u, sid, g, card ? card.dataset.u : null);
}
function planTap(e, sid, g, onU) {
  e.stopPropagation();
  if (planStartG) { if (onU) planSetStart(planStartG, sid, onU); return; }   // スタートを 決める モード：おした カードが スタート
  if (!planPick || (onU && onU === planPick)) { planPick = onU && planPick !== onU ? onU : null; return showTeacher('plan'); }
  planMove(planPick, sid, g, onU || null);
}
// u を シリーズ sid の 学年 g へ。before が あれば その 前に 入れる
function planMove(u, sid, g, before) {
  planPick = null;
  if (!u || !UNITS[u]) return showTeacher('plan');
  if (UNITS[u].series !== sid) { alert('ちがうシリーズには動かせません（保護者のページのらんが変わるため）。'); return showTeacher('plan'); }
  const se = seriesById(sid), P = planOf(se), from = P.find(x => x.u === u), oldI = P.indexOf(from), oldG = from.g;
  if (before === u) return showTeacher('plan');
  P.splice(oldI, 1); from.g = g;
  let at = before ? P.findIndex(x => x.u === before) : -1;
  if (at < 0) { at = P.length; for (let i = 0; i < P.length; i++) if (P[i].g > g) { at = i; break; } }
  P.splice(at, 0, from);
  const S = Store.get(); S.plan = S.plan || {}; S.plan[sid] = P.map(x => ({ u: x.u, g: x.g }));
  const newI = planOf(se).findIndex(x => x.u === u);
  if (oldG !== g || oldI !== newI) {
    S.planLog = S.planLog || []; S.planLog.push({ at: new Date().toISOString(), by: me.id, what: `${plainName(UNITS[u].name)}：${oldG === g ? '' : `${gName(oldG)} → ${gName(g)}、`}${oldI + 1}番目 → ${newI + 1}番目` });
  }
  Store.save(); showTeacher('plan');
}
// 月ごとの ロードマップの 月（2026年12月4日）：算数・国語で 1〜6年の 単元だけ
const monthable = u => !!UNITS[u] && FIN.subj.includes(monthSubj(u)) && unitGrade(u) >= 1 && unitGrade(u) <= 6;
const monthTag = u => monthable(u) ? ` <small class="mtag ${unitMonth(u) !== unitMonthDefault(u) ? 'moved' : ''}">${unitMonth(u) ? unitMonth(u) + '月' : 'もっと'}</small>` : '';
function planSetMonth(u, m) {
  const S = Store.get(), old = unitMonth(u); S.month = S.month || {};
  if (m === null || m === unitMonthDefault(u)) delete S.month[u]; else S.month[u] = m;
  const nw = unitMonth(u), mn = x => x ? x + '月' : 'もっと';
  if (old !== nw) { S.planLog = S.planLog || []; S.planLog.push({ at: new Date().toISOString(), by: me.id, what: `${plainName(UNITS[u].name)}：${mn(old)} → ${mn(nw)}${m === null ? '（教科書にもどした）' : ''}` }); }
  planPick = u; Store.save(); showTeacher('plan');
}
function planMonthReset() {
  if (!confirm('算数・国語の月をぜんぶ、はじめの割り当て（教科書）にもどします。')) return;
  const S = Store.get(); S.month = {};
  S.planLog = S.planLog || []; S.planLog.push({ at: new Date().toISOString(), by: me.id, what: '月をぜんぶ教科書の割り当てにもどした' });
  Store.save(); showTeacher('plan');
}
function planReset(sid) {
  if (!confirm('このシリーズのならびを、はじめ（Claude の案）にもどします。')) return;
  const S = Store.get(); delete S.plan[sid];
  S.planLog = S.planLog || []; S.planLog.push({ at: new Date().toISOString(), by: me.id, what: `${plainName(seriesById(sid).name)}：はじめにもどした` });
  Store.save(); showTeacher('plan');
}

// ================= 学年の すすみぐあい（2026年11月26日 ユーザー） =================
// その学年の 算数と 国語（FIN.subj：算数・漢検・国語（文法・古典））は、その学年のうち（3月まで）に おわらせる。
// 目安 ＝ その学年の 単元数 ×（4月1日〔とちゅうで 入った子は 入った日〕から 今日までの 日数 ÷ 3月31日までの 日数）。来た 日数ではなく カレンダーで 見る。
// 先生・保護者の 画面には「予定より ○回分 先／おくれ（○セット）」。子どもの 画面には やさしい ことばだけ（おくれの 数は 出さない。焦らせない）
function paceOf(kid) {
  const c = Store.get().users.find(u => u.id === kid); if (!c || c.role !== 'child' || !(c.grade >= 1 && c.grade <= 6)) return null;
  const g = c.grade, hist = Store.attemptsOf(kid);
  const us = FIN.subj.flatMap(id => SUBJECTS.find(s => s.id === id).series.flatMap(realUnits)).filter(u => unitGrade(u) === g);
  if (!us.length) return null;
  const done = us.filter(u => cleared(hist, u, kid)).length;
  const t = Store.today(), y = +t.slice(0, 4) - (+t.slice(5, 7) < 4 ? 1 : 0);
  const D = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
  const start = Math.max(D(`${y}-04-01`), c.opened ? D(c.opened) : 0), end = D(`${y + 1}-03-31`);
  const now = D(t), expectAt = d => Math.round(us.length * Math.min(1, Math.max(0, (d - start + 1) / (end - start + 1))));
  const expect = expectAt(now);
  return { g, us, total: us.length, done, left: us.length - done, expect, diff: done - expect, now, start, end, expectAt };
}
// 追いつく ペース（2026年12月17日 ユーザー）：今の ペースと、どれくらい やれば 追いつくか。先生・保護者の 画面だけ（子どもには 出さない）
// 今の ペース＝最近 4週間に はじめて 合格した 単元 ÷ 週（先生の 調整は 数えない）。はじめて 2週間 たつまでは 出さない
// 追いつく＝その日の 目安に とどくこと。おくれて いる あいだにも 目安は 進むので、その 分も 入れて 計算する
const CATCH = { span: 28, min: 14, weeks: [4, 8] };
function catchUp(kid, p) {
  const day = n => new Date(n * 864e5).toISOString().slice(0, 10), span = Math.min(CATCH.span, p.now - p.start + 1), from = day(p.now - span + 1);
  const mine = new Set(p.us), first = {};
  for (const a of Store.attemptsOf(kid)) if (a.passed && a.kind !== 'teacher' && mine.has(a.unit)) { const d = a.day || String(a.at).slice(0, 10); if (!first[a.unit] || d < first[a.unit]) first[a.unit] = d; }
  const today = day(p.now), inSpan = d => d >= from && d <= today;
  const rate = span < CATCH.min ? null : Object.values(first).filter(inSpan).length / (span / 7);
  const visits = span < CATCH.min ? 0 : new Set((Store.get().attendance[kid] || []).filter(inSpan)).size / (span / 7);   // 1週間に 来た 日数
  const need = (n, days) => { const w = Math.ceil(n / (days / 7)); return { week: w, day: visits ? Math.ceil(n / (days / 7) / visits) : null }; };
  const rest = p.end - p.now;   // あしたから 3月31日までの 日数
  const opts = p.left && p.diff < 0 ? CATCH.weeks.filter(w => w * 7 < rest).map(w => ({ label: `${w}週間で<span class="nw">追いつく</span>`, w, ...need(p.expectAt(p.now + w * 7) - p.done, w * 7) })) : [];
  const goal = p.left && rest > 0 ? { label: '3月31日までに<span class="nw">おわる</span>', ...(rest < 7 ? { week: p.left, day: null } : need(p.left, rest)) } : null;
  const finish = p.left && rate ? p.now + Math.ceil(p.left / rate * 7) : null;
  return { rate, visits, opts, goal, rest, finish, finishDay: finish && day(finish), remain: rate === null ? null : Math.max(0, Math.ceil(p.left - rate * rest / 7)) };
}
const rateText = c => c.rate === null ? 'まだ出ません' : `週${Math.round(c.rate * 10) / 10}回合格`;
function catchBlock(kid, p) {
  if (!p.left) return '<p>この学年の算数・国語はぜんぶおわりました。</p>';
  const c = catchUp(kid, p), rows = [...c.opts, ...(c.goal ? [c.goal] : [])];
  const fin = c.rate === null ? 'はじめて2週間たつと出ます。' : !c.rate ? '最近4週間は、新しい合格がありません。'
    : c.finish <= p.end ? `このままなら、${+c.finishDay.slice(5, 7)}月${+c.finishDay.slice(8)}日ごろにぜんぶおわります。` : `このままだと、3月31日にあと${c.remain}回分のこります${aboutSet(c.remain)}。`;
  return `<p>今のペース：<b>${rateText(c)}</b>　${fin}</p>
    ${rows.length ? `<div class="tscroll"><table class="list catch goal"><tr><th>めざす</th><th>1週間</th>${c.visits ? '<th>1日</th>' : ''}</tr>
    ${rows.map(o => `<tr><td>${o.label}</td><td><b>${o.week}回</b>${o.week < 3 ? '' : `<br><small>${setText(o.week).replace(/^.*（|）$/g, '')}</small>`}</td>${c.visits ? `<td>${o.day ? `${o.day}回` : '－'}</td>` : ''}</tr>`).join('')}</table></div>` : ''}`;
}
// 先生・保護者の 画面の 数は「回」と「セット」（3回）で 出す（2026年12月17日 ユーザー：「単元」は 単位として 分かりにくい）。1単元は 1回 合格で おわるので、単元の 数 ＝ 合格する 回の 数
const setText = n => n < 3 ? `${n}回` : `${n}回（${Math.floor(n / 3)}セット${n % 3 ? `と${n % 3}回` : ''}）`;
const aboutSet = n => n < 3 ? '' : `（${n % 3 ? '約' : ''}${Math.round(n / 3)}セット）`;
const paceText = p => p.diff === 0 ? '予定どおり' : `予定より${Math.abs(p.diff)}回分${p.diff > 0 ? '先' : 'おくれ'}${aboutSet(Math.abs(p.diff))}`;
// 先生・保護者の 画面（月の 記録の 上）
function paceBlock(kid) {
  const p = paceOf(kid); if (!p) return '';
  return `<div class="summary pace"><h3>${p.g}年の算数・国語のすすみぐあい（3月までにぜんぶ）</h3>
    <div class="pbar"><span class="p-done" style="width:${p.done / p.total * 100}%"></span></div>
    <p><b>${p.total}回分のうち${p.done}回分合格</b>　今日までの目安：${p.expect}回分　→ <b class="${p.diff < 0 && !(me && me.role === 'parent') ? 'late' : ''}">${paceText(p)}</b></p>
    ${catchBlock(kid, p)}
    <p class="note">週1・週3のコースは、ROOTの中だけでは終わりません。家でも進めてください（家で解いた分はルトなし）。</p>
    <details class="detail"><summary>数え方</summary><p class="note">3回で1セットです。目安は、4月1日（とちゅうで入ったときは入った日）から3月31日までを日数で分けた数です。回の数は、どれも1回で合格したときの数です（不合格があるとふえます）。今のペースは、最近4週間の新しい合格で数えます。「1日」は、最近4週間と同じ日数来るときの、1日の数です。</p></details></div>`;
}
// 先生の 画面「注意・苦手」：みんなの すすみぐあい（おくれの 大きい 順）
function paceTable(kids) {
  const rows = kids.map(c => [c, paceOf(c.id)]).filter(x => x[1]).sort((a, b) => a[1].diff - b[1].diff), big = p => p.diff <= -Math.max(3, p.total / 12);   // 「！」は 1か月分 以上の おくれだけ（仮。v=700）
  if (!rows.length) return '';
  return `<h3>学年のすすみぐあい（算数・国語・3月までにぜんぶ）</h3>
    <p class="note">おくれの大きい順。<span class="flag">！</span> は1か月分以上のおくれです。子どもの画面には、おくれの数は出ません。3回で1セットです。</p>
    <div class="tscroll"><table class="list catch"><tr><th>子ども</th><th>予定とくらべて</th><th>今のペース</th><th>4週間で追いつく</th><th>3月までにおわる</th><th>学年</th><th>合格</th><th>今日までの目安</th></tr>
    ${rows.map(([c, p]) => { const k = catchUp(c.id, p), o = k.opts.find(x => x.w === 4); return `<tr><td>${esc(c.name)}</td><td>${big(p) ? '<span class="flag">！</span> ' : ''}${paceText(p).replace('予定より ', '')}</td><td>${rateText(k)}</td><td>${o ? `週${setText(o.week)}` : '－'}</td><td>${k.goal ? `週${setText(k.goal.week)}` : '－'}</td><td>${p.g}年</td><td>${p.done} / ${p.total}</td><td>${p.expect}</td></tr>`; }).join('')}</table></div>`;
}
// 子どもの 画面の すすみぐあいの バー（2026年11月26日 ユーザー）。おわった 分だけ。おくれ（目安）は 子どもには 出さない
const kidBar = (done, total, cls = '') => total ? `<div class="kbar ${cls}" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span style="width:${Math.min(100, done / total * 100)}%"></span></div>` : '';
// ================= 1週間の 目標（2026年12月3日 ユーザー） =================
// 全員 1週間 10単元。月曜スタート・日曜の 夜（24時）に リセット（2026年12月4日 ユーザー。下の weekOf は そう 数えて いる）。教室で できなかった 分は、家で やる 量の 目安。数えるのは 5教科だけ（国語・算数・英語、3年から 理科・社会も）
// 数え方（Claude 案）：その週（月曜〜日曜）に はじめて 合格した 単元の 数。先生の 調整（kind: teacher）は 数えない
// 2026年12月4日 ユーザー（案B）：国語おまけ（x5）は「すきな ときに できる 学習」なので 週の 目標には 数えない
const WEEK = { goal: 10, low: ['kanken', 'x6', 'x7', 'math', 'x3'], mid: ['x1', 'sci'] };
function weekOf(kid) {
  const c = Store.get().users.find(u => u.id === kid); if (!c || c.role !== 'child') return null;
  const subj = new Set([...WEEK.low, ...(c.grade >= 3 ? WEEK.mid : [])]);
  const t = Store.today(), d = new Date(t + 'T00:00:00'), mon = new Date(d); mon.setDate(d.getDate() - (d.getDay() + 6) % 7);
  const pad = n => String(n).padStart(2, '0'), m0 = `${mon.getFullYear()}-${pad(mon.getMonth() + 1)}-${pad(mon.getDate())}`;
  const first = {};
  for (const a of Store.attemptsOf(kid)) if (a.passed && a.kind !== 'teacher' && UNITS[a.unit] && subj.has(UNITS[a.unit].subject)) { const day = a.day || String(a.at).slice(0, 10); if (!first[a.unit] || day < first[a.unit]) first[a.unit] = day; }
  const done = Object.values(first).filter(day => day >= m0).length;
  return { done, goal: WEEK.goal, from: m0, mid: c.grade >= 3 };
}
// 先生・保護者の 画面
function weekBlock(kid) {
  const w = weekOf(kid); if (!w) return '';
  return `<div class="summary pace"><h3>今週の目標：${w.goal}回合格（${w.from.slice(5).replace('-', '/')}〜）</h3>
    <div class="pbar"><span class="p-done" style="width:${Math.min(100, w.done / w.goal * 100)}%"></span></div>
    <p><b>${w.goal}回のうち${w.done}回合格</b>　${w.done >= w.goal ? '今週の目標は達成' : `のこり${w.goal - w.done}回。教室でできなかった分は、家でやってください。`}</p>
    <details class="detail"><summary>数え方</summary><p class="note">国語・算数・英語${w.mid ? '・理科・社会' : ''}の、その週の新しい合格を数えます（同じ勉強に2回合格しても1回）。月曜日にはじまり、日曜日の夜に0にもどります。</p></details></div>`;
}
// 子どもの 画面
const unitsText = (done, total) => `${total}{回|かい}の うち、${done}{回|かい} {合格|ごうかく}。`;   // 数え方は 1とおりだけ（2026年12月16日）
function weekKid(kid) {
  const w = weekOf(kid); if (!w) return '';
  return `<div class="pacebig">${ICO.star}<span>${R('{今週|こんしゅう}の もくひょう')}</span><b>${R(w.done >= w.goal ? 'たっせい！' : unitsText(w.done, w.goal))}</b>${w.done >= w.goal ? `<small>${R('すごい！ この ちょうしで いこう')}</small>` : ''}</div>${kidBar(w.done, w.goal)}`;
}
// 子どもの 画面：やさしい ことばだけ
function paceKid(kid) {
  if (kinderNow(Store.attemptsOf(kid))) return paceKinder(kid);
  const p = paceOf(kid); if (!p) return '';
  const msg = p.done >= p.total ? 'ぜんぶ おわったよ！ すごい！' : p.diff >= 0 ? 'いい ペース！ この ちょうしで いこう' : 'すこしずつ すすめて いこう。おうちでも できるよ';
  return `<div class="pacebig">${ICO.cal}<span>${R(`${p.g}{年|ねん}の {算数|さんすう}と {国語|こくご}`)}</span><b>${R(unitsText(p.done, p.total))}</b></div>${kidBar(p.done, p.total)}<p class="soon pacekid">${R(msg)}</p>${p.done >= p.total ? paceNext(p.g) : ''}`;
}
// 学年の 算数・国語が ぜんぶ おわったら「次の 学年へ」（2026年11月26日 ユーザー）。
// 仕上げが まだ → 仕上げへ の ボタン。仕上げに 合格ずみ → 次の 学年の 算数・国語の さいしょの 単元へ（算数を 先に）
function paceNext(g) {
  const hist = Store.attemptsOf(me.id), st = finStep(g, hist);
  const btn = (label, js) => `<p class="pacenext"><button class="primary big" onclick="${js}">${R(label)}</button></p>`;
  if (st === 'now') return btn(`${ICO.goal} ${g}{年|ねん}の {仕上|しあ}げへ`, `startUnit('${finId(g)}')`);
  if (st === 'wait') return `<p class="soon">${ICO.goal} ${R('{仕上|しあ}げは 1{日|にち} 1{回|かい}。あした また チャレンジしよう')}</p>`;
  if (st === 'lock') return `<p class="soon">${ICO.goal} ${R('まえの {学年|がくねん}の のこりを おわらせると {仕上|しあ}げが ひらくよ')}</p>`;
  const next = FIN.subj.flatMap(id => SUBJECTS.find(s => s.id === id).series.flatMap(realUnits)).find(u => unitGrade(u) > g && unitStep(u, hist) === 'now');
  if (!next) return '';
  return btn(g >= 6 ? '▶ {中学|ちゅうがく}の {算数|さんすう}・{国語|こくご}へ' : `▶ ${g + 1}{年|ねん}の {算数|さんすう}・{国語|こくご}へ`, `startUnit('${next}')`);
}
// 科目ごとの ロードマップ：おわった単元（たたむ）→ いまの単元 → 次の2つ（🔒）→ あと何こ
// 学年の 仕上げ：ひらいたら ボタン、まだなら「あと 何単元で ひらくか」
// 2026年12月3日：detail＝「くわしく 見る」の 中。ひらいた／きょうは もう やった は 上に、「のこり ○単元で ひらく」は 中に 出す
function finBox(hist, unitBtn, detail) {
  if (me.test) return detail ? `<div class="units">${[1, 2, 3, 4, 5, 6].map(g => unitBtn(finId(g), 'いま')).join('')}</div>` : '';   /* テスト用：1〜6年の 仕上げを ぜんぶ 出す */
  if (kinderNow(hist)) return '';
  const f = finCurrent(hist); if (!f) return '';
  const id = finId(f.g);
  if (!detail !== (f.s === 'now' || f.s === 'wait')) return '';
  if (f.s === 'now') return `<div class="series road fin"><h3>${ICO.goal} ${R(UNITS[id].name)} <small class="prog">${R(`${FIN.n}{問|もん}・{合格|ごうかく}で ${FIN.ruto}ルト`)}</small></h3><div class="units path">${unitBtn(id, 'いま')}</div></div>`;
  if (f.s === 'wait') return `<p class="soon fin">${ICO.goal} ${R(`${UNITS[id].name}：きょうは もう やったよ。あした また チャレンジしよう（1{日|にち} 1{回|かい}）`)}</p>`;
  const need = finNeed(f.g), left = need.filter(u => !cleared(hist, u)).length;
  // バーは「この 学年の 単元 ＋ 前の 学年の のこり」で 見る（1年からの 全部で 見ると、もう 進んで いるように 見えて しまう）。前の 学年の のこりが ない ときは 上の 📅 の バーと 同じなので 出さない
  const before = need.filter(u => unitGrade(u) < f.g && !cleared(hist, u)).length, base = need.filter(u => unitGrade(u) === f.g).length + before;
  return `<p class="soon fin">${ICO.goal} ${R(`${UNITS[id].name}：{国語|こくご}と {算数|さんすう}の あと ${left}{回|かい} {合格|ごうかく}すると ひらくよ`)}</p>${before ? kidBar(base - left, base, 'fin') : ''}`;
}
// 年長・年少の 子（label あり）：年長むけの 単元（ひらがな・カタカナ・かず など）が のこって いる あいだは、
// 「1年の ロードマップ」の かわりに「年長の ロードマップ」を 出す（2026年12月9日 ユーザー）。ぜんぶ 合格したら 1年の ロードマップに もどる
const kinderUnits = () => SUBJECTS.find(s => s.id === 'x7').series.flatMap(realUnits).filter(u => UNITS[u] && !hideUnit(u));
const kinderNow = (hist, c = me) => !!(c && c.label) && kinderUnits().some(u => !cleared(hist, u, c.id));
function paceKinder(kid) {
  const c = Store.get().users.find(u => u.id === kid), hist = Store.attemptsOf(kid), us = kinderUnits(), done = us.filter(u => cleared(hist, u, kid)).length;
  return `<div class="pacebig">${ICO.cal}<span>${R(`${c.label}さんの {勉強|べんきょう}`)}</span><b>${R(unitsText(done, us.length))}</b></div>${kidBar(done, us.length)}<p class="soon pacekid">${R('ぜんぶ おわったら、1{年生|ねんせい}の {算数|さんすう}と {国語|こくご}に すすめるよ')}</p>`;
}
let kinderOpen = null;
function roadKinder(hist, unitBtn) {
  const ok = u => cleared(hist, u);
  const boxes = SUBJECTS.find(s => s.id === 'x7').series.map(se => ({ se, units: realUnits(se).filter(u => UNITS[u] && !hideUnit(u)) })).filter(b => b.units.length);
  const cur = boxes.find(b => b.units.some(u => !ok(u)));
  const open = boxes.find(b => b.se.id === kinderOpen) || cur || boxes[0];
  const box = b => { const d = b.units.filter(ok).length, n = b.units.length;
    return `<button class="mbox ${d === n ? 'done' : ''} ${b === cur ? 'now' : ''} ${b === open ? 'open' : ''}" onclick="kinderOpen='${b.se.id}';showTop()"><b>${d === n ? ICO.check + ' ' : ''}${R(b.se.name)}</b><small>${R(`${d} / ${n}`)}</small>${d < n ? `<small class="left">${R(`のこり ${n - d}`)}</small>` : ''}</button>`; };
  const lockBtn = u => `<button class="unit lock" disabled><small>${ICO.lock} ${R('まだ')}</small><span class="nm">${R(UNITS[u].name)}</span></button>`;
  const btn = u => ok(u) ? unitBtn(u) : unitStep(u, hist) === 'lock' ? lockBtn(u) : unitBtn(u, 'いま');
  return `<div class="mroad"><h3>${ICO.cal} ${R(`${me.label}さんの ロードマップ`)}</h3>
    <div class="mflow">${boxes.map(box).join('<span class="marr">→</span>')}</div>
    <div class="mdetail"><h4>${R(open.se.name)}</h4><div class="units">${open.units.map(btn).join('')}</div></div></div>`;
}
// 月ごとの ロードマップ（2026年12月4日 ユーザー。設計：docs/superpowers/specs/2026-12-04-month-roadmap-design.md）
// その学年の 算数・国語を 4月 → 3月の 箱で 見せる。箱を おすと その月の 単元。月は 見せるだけで、ひらく しくみ・合格は かわらない。
// 「教科から えらぶ」は のこす（学年より 先の 単元や 前の 級も えらべる ように）
let monthOpen = null, monthShow = false;   // monthShow：日割りの 子には たたんで 出す（きょうの 勉強と 役目が 重なる ため。v=700）
function roadMonth(hist, unitBtn) {
  if (kinderNow(hist)) return roadKinder(hist, unitBtn);
  const g = me.grade; if (!(g >= 1 && g <= 6)) return '';
  const ok = u => cleared(hist, u), see = u => !hideUnit(u);
  const prev = []; for (let k = 1; k < g; k++) prev.push(...monthUnitsOf(k).filter(u => see(u) && !ok(u)));
  const now = monthNow(), ni = monthIdx(now);
  const boxes = [...(prev.length ? [{ key: 'p', m: -1, units: prev }] : []), ...monthBoxes(g).map(b => ({ key: String(b.m), m: b.m, units: b.units.filter(see) })).filter(b => b.m || b.units.length)];
  const open = boxes.find(b => b.key === monthOpen) || boxes.find(b => b.m === now) || boxes[0];
  const label = b => b.m < 0 ? '{前|まえ}の {学年|がくねん}' : b.m === 0 ? 'もっと' : `${b.m}{月|がつ}`;
  const box = b => { const d = b.units.filter(ok).length, n = b.units.length, past = b.m < 0 || (b.m > 0 && monthIdx(b.m) < ni);
    const cls = [n && d === n ? 'done' : '', b.m === now ? 'now' : '', b.m > 0 && monthIdx(b.m) > ni ? 'later' : '', b === open ? 'open' : ''].join(' ');
    return `<button class="mbox ${cls}" onclick="monthOpen='${b.key}';showTop()"><b>${n && d === n ? ICO.check + ' ' : ''}${R(label(b))}</b><small>${n ? R(`${d} / ${n}`) : '—'}</small>${b.m === now ? `<small class="mnow">${R('{今月|こんげつ}')}</small>` : past && d < n ? `<small class="left">${R(`のこり ${n - d}`)}</small>` : ''}</button>`; };
  const lockBtn = u => `<button class="unit lock" disabled><small>${ICO.lock} ${R('まだ')}</small><span class="nm">${R(UNITS[u].name)}</span></button>`;
  const btn = u => ok(u) ? unitBtn(u) : unitStep(u, hist) === 'lock' ? lockBtn(u) : unitBtn(u, 'いま');
  const part = FIN.subj.map(id => [SUBJECTS.find(s => s.id === id), open.units.filter(u => monthSubj(u) === id)]).filter(x => x[1].length);
  return `<div class="mroad"><h3>${ICO.cal} ${R(`${g}{年|ねん}の ロードマップ（{算数|さんすう}・{国語|こくご}）`)}</h3>
    <div class="mflow">${boxes.map(box).join('<span class="marr">→</span>')}</div>
    <div class="mdetail">${part.length ? part.map(([s, us]) => `<h4 class="s-${s.id}">${SUBJ_ICO[s.id] || ''}${R(s.name)}</h4><div class="units">${us.map(btn).join('')}</div>`).join('') : `<p class="note">${R('この {月|つき}の {勉強|べんきょう}は ないよ')}</p>`}</div></div>`;
}
// 科目ごとの ロードマップ。いまの 学年で できない（学年が まだの）単元・シリーズ・科目は 出さない（2026年11月13日）
function roadSubject(s, hist, unitBtn) {
  const vis = se => realUnits(se).filter(u => cleared(hist, u) || gradeOK(u, hist));
  const open = s.series.filter(se => se.units.length && seriesOpen(se, hist) && vis(se).length);
  if (!open.length) return '';
  // とばした 単元（学年の スタート・先生の「先に進める」で 合格あつかい。自分では 合格して いない）は、数に 入れない
  const skip = u => cleared(hist, u) && !hist.some(a => a.unit === u && a.passed);
  const all = open.flatMap(vis).filter(u => !skip(u)), done = all.filter(u => cleared(hist, u)).length;
  const cnt = (d, n) => R(`{合格|ごうかく} ${d}／${n}`);
  const old = se => vis(se).every(skip);   // ぜんぶ とばした シリーズ（前の 学年の 分）は、下に まとめて たたむ
  const lockBtn = u => `<button class="unit lock" disabled><small>${ICO.lock} ${R('まだ')}</small><span class="nm">${R(UNITS[u].name)}</span></button>`;
  const road = se => {
    const us = vis(se), sk = us.filter(skip), d = us.filter(u => cleared(hist, u) && !skip(u)), nowU = us.filter(u => unitStep(u, hist) === 'now');
    const later = us.filter(u => unitStep(u, hist) === 'lock'), extras = se.units.filter(u => UNITS[u].extra && unitStep(u, hist) === 'now');
    return `<div class="series road"><h3>${R(se.name)} <small class="prog">${cnt(d.length, us.length - sk.length)}</small></h3>
      <div class="units path">
        ${sk.length ? `<details class="donebox"><summary>${ICO.back} ${R(`{前|まえ}の {勉強|べんきょう} ${sk.length}`)}</summary><div class="units">${sk.map(u => unitBtn(u)).join('')}</div></details>` : ''}
        ${d.length ? `<details class="donebox"><summary>${ICO.check} ${R('おわった')} ${d.length}</summary><div class="units">${d.map(u => unitBtn(u)).join('')}</div></details>` : ''}
        ${nowU.map(u => unitBtn(u, 'いま')).join('')}${extras.map(u => unitBtn(u)).join('')}
        ${later.slice(0, 2).map(lockBtn).join('')}
        ${later.length > 2 ? `<span class="more">${R(`あと ${later.length - 2}`)}</span>` : ''}
        ${!nowU.length && !later.length && d.length ? `<span class="fin">${ICO.star} ${R(us.length < realUnits(se).length ? 'いまの {学年|がくねん}の ぶんは ぜんぶ {合格|ごうかく}！' : 'ぜんぶ {合格|ごうかく}！')}</span>` : ''}
      </div></div>`;
  };
  return `<details class="subj s-${s.id}"><summary>${SUBJ_ICO[s.id] || ''}<span class="sn">${nowrapParen(R(s.name))}</span> <small class="prog">${cnt(done, all.length)}</small></summary>
    ${open.filter(se => !old(se)).map(road).join('')}
    ${open.some(old) ? `<details class="donebox oldser"><summary>${ICO.back} ${R(`{前|まえ}の {学年|がくねん}の まとまり ${open.filter(old).length}`)}</summary>${open.filter(old).map(road).join('')}</details>` : ''}</details>`;
}

// ================= 単元：講義 → 10問 → 答え合わせ → 直す → 結果 =================
let cur = null;
function startUnit(id, hi) {   // hi：日割りの メニューから（hiwari.js）
  document.body.dataset.subj = UNITS[id].subject;   // 講義・問題の 画面を 教科の 色に（お手本に 寄せる 2026年12月3日）
  const hist = Store.attemptsOf(me.id), st = Rules.unitState(hist, id);
  if (me.role === 'child' && UNITS[id].kind === 'fin' && !me.test && finToday(hist, UNITS[id].grade)) { alert('しあげは 1日 1かい だよ。あした また チャレンジしよう'); return showTop(); }
  if (me.role === 'child' && !hi && !canOpen(id, hist)) { alert('この べんきょうは まだ ひらいていないよ'); return showTop(); }   // 宿題に 出た単元は ひらく
  const last = hist.filter(a => a.unit === id).pop();
  const avoid = new Set(last ? last.questions.map(qKey) : []);
  const prevKey = last && last.questions.length ? qKey(last.questions[last.questions.length - 1]) : null;
  // 漢検の形の まとめテストは 大問の じゅんばんを くずさない（並べかえない・1回だけ 作る）
  const qs = UNITS[id].exam ? UNITS[id].make() : spread(pickAvoid(id, avoid), prevKey);
  // 仕上げは 1日の ルトの回数に 数えない（1日1回だけ。合格したら もう ひらかない）
  const willPractice = UNITS[id].kind === 'fin' ? false : hi ? !hi.re && Hiwari.paidOut() : Hiwari.active() && !Hiwari.special(UNITS[id]) ? true : UNITS[id].subject === 'x4' || st.finished || Rules.rutoCountOn(hist, Store.today()) >= Rules.capFor(holiday());
  cur = { hi, unit: UNITS[id], st, qs, i: 0, page: 0, practice: willPractice, input: [], checked: UNITS[id].kind === 'fin' || !!UNITS[id].exam };   // 仕上げは 確認の 1問なし
  cur.lec = lecturePages(UNITS[id], qs); cur.must = st.tries === 0 || st.retake;
  cur.ps = Pause.get(id); if (cur.ps) return showResume();
  showLecture(cur.must);
}
// とちゅうで やめた 勉強（2026年12月23日・v=700）：答えるたびに この 端末に おぼえて おき、つづきから できる。「やめる」・10分の ログアウト・画面を とじた ときも 答えた 分が 消えない。
// 1人 3つまで・7日。採点が おわったら 消す。プログラムを 動かして 確かめる 問題（ロボット など）は おぼえられないので、「やめる」の ときに 聞く
const Pause = (() => {
  const KEY = 'root-el-pause-', MAX = 3, DAYS = 7;
  const live = v => typeof v === 'function' || v instanceof RegExp || (!!v && typeof v === 'object' && Object.values(v).some(live));   // 文字に して しまえない もの
  const list = () => { if (!me || me.role !== 'child') return []; try { return JSON.parse(localStorage.getItem(KEY + me.id) || '[]').filter(x => UNITS[x.unit] && Date.now() - x.at < DAYS * 864e5 && x.i > 0 && x.i < x.qs.length && x.answers.length === x.i); } catch (e) { return []; } };
  const write = l => { try { if (l.length) localStorage.setItem(KEY + me.id, JSON.stringify(l)); else localStorage.removeItem(KEY + me.id); return true; } catch (e) { return false; } };
  const get = id => list().find(x => x.unit === id) || null, drop = id => write(list().filter(x => x.unit !== id));
  const save = () => { const id = cur.unit.id; cur.kept = me.role === 'child' && !cur.qs.some(live) && write([{ unit: id, at: Date.now(), i: cur.i, qs: cur.qs, answers: cur.answers }, ...list().filter(x => x.unit !== id)].slice(0, MAX)); };
  return { list, get, drop, save };
})();
const inQuiz = () => !!cur && !!cur.answers && cur.i > 0 && cur.i < cur.qs.length && !!document.querySelector('main.quiz');
function quitUnit() { if (inQuiz() && !cur.kept && !confirm('やめる？ こたえた ところは きえるよ')) return; showTop(); }
function showResume() {
  const s = cur.ps;
  app().innerHTML = unitHeader() + `<main class="center result start"><div class="rcard"><h2>${nowrapParen(R(cur.unit.name))}</h2>
    <p>${R(`${s.qs.length}{問|もん}の うち、${s.i}{問|もん} こたえたよ。`)}</p></div>
    <div class="ract"><button class="big primary" onclick="resumeQuiz()">${R('つづきから')}</button>
    <button onclick="Pause.drop(cur.unit.id);cur.ps=null;showLecture(cur.must)">${R('はじめから')}</button></div></main>`;
}
function resumeQuiz() {
  const s = cur.ps; cur.qs = s.qs; if (hasSound() && !cur.phonesOk) return showPhones(resumeQuiz);
  cur.i = s.i; cur.answers = s.answers; cur.kept = true; showQuestion();
}
// 講義のページ：単元の講義 ＋ その単元の問題を つかった「例題」（答えつき）。
// 答え方の説明（さいごの ページ）が あれば、例題は その前に 入れる
const HOWTO = /テンキー|Enter|いれよう|おそう|ボタン|ドラッグ|マウスで|おしたまま|\{打\|う\}とう|スペースキー/;
// 講義の 本文から「こたえを テンキーで いれよう」などの 操作案内を はずす（講義文の点検 2026年12月3日・ユーザー）。
// 案内は 問題の 画面に 固定で 出す（qHow）。リズム・ドラッグ・タイピングなど、ほかの 操作の 説明は のこす
const HOW_CUT = /(?:\s*<br>)*\s*(?:数で答える問題は\s*)?(?:(?:こたえ|答\(こた\)え|\{答\|こた\}え)(?:の\s*(?:\{番号\|ばんごう\}|番号\(ばんごう\)|番号|ばんごう)を\s*テンキーで\s*(?:いれよう|入\(い\)れよう|\{入\|い\}れよう)|を\s*テンキーで\s*(?:いれて|入\(い\)れて)、\s*Enterを\s*(?:おそう|押\(お\)そう))|こたえだけ\s*テンキーで\s*いれよう|(?:(?:番号\(ばんごう\)|つづり)の\s*|(?:打\(う\)|\{打\|う\})つ\s*)(?:問題\(もんだい\)|\{問題\|もんだい\})は\s*アルファベットで\s*(?:打\(う\)|\{打\|う\})って、\s*Enterを\s*おそう|(?:番号\(ばんごう\)|\{番号\|ばんごう\}|番号|ばんごう)の\s*(?:問題\(もんだい\)|\{問題\|もんだい\}|問題|もんだい)は\s*(?=<br>|$|(?:こたえ|答\(こた\)え|\{答\|こた\}え)の\s*(?:番号\(ばんごう\)|\{番号\|ばんごう\}|番号|ばんごう)を\s*テンキーで))。?/g;
const cutHow = h => String(h).replace(HOW_CUT, '').replace(/(\s*<br>\s*)+$/, '');
function qHow(q) {
  if (q.tap || q.sound || q.keys || q.arrows || q.term || q.judge) return '';
  if (q.pick || autoPick(q)) return 'こたえの ボタンを おそう';
  return (q.latin ? 'アルファベットで {打|う}って' : 'こたえを いれて') + '、「こたえる」を おそう'   /* v=676：ボタンに「（Enter）」が 出て いる ときは、案内では くり返さない */   /* 点検 第108回：画面の ボタンでも わかる ように */;
}
function lecturePages(u, qs) {
  const L = (u.lecture || []).map(cutHow).filter(h => memoPlain(h) || /<(svg|table|img)/i.test(h));
  if (!L.length) L.push(...(u.lecture || []));
  // 話しかける 講義（lecture_talk.js）：さいごの「問題に いきましょう」の あとには なにも 足さない。もとの ページを のこした 勉強だけ、例題を しめの 前に 入れる
  if (/class="talk tend"/.test(L[L.length - 1])) { if (/data-ex="1"/.test(L[L.length - 1])) { let e = ''; try { e = exampleHTML(u, qs); } catch (x) { console.warn('例題を作れなかった', u.id, x); } if (e) L.splice(L.length - 1, 0, e.replace('こんな {形|かたち}だよ。', 'こんな {形|かたち}です。')); /* 話しかける 講義は です・ます（v=697） */ } return L; }
  let ex = '';
  try { ex = exampleHTML(u, qs); } catch (e) { console.warn('例題を作れなかった', u.id, e); }
  let memo = [];
  try { memo = memoPages(u, qs); } catch (e) { console.warn('おぼえようを作れなかった', u.id, e); }
  if (!ex && !memo.length) return L;
  const at = L.length > 1 && HOWTO.test(L[L.length - 1]) ? L.length - 1 : L.length;
  L.splice(at, 0, ...memo, ...(ex ? [ex] : []));
  return L;
}
// 「おぼえよう」の ページ（2026年11月26日 ユーザー「初見で 誰でも 解ける ように」）。
// 知識の 単元（漢検・社会・理科・英単語・故事成語・情報モラル など）は、講義に 答えが ないと 初見では 解けない。
// その 単元の 問題を 何回か 作って「問題 → 答え」の 表に し、例題の 前に 入れる。問題の データから 作るので、新しい 事実は 足さない。
// 出さない もの：算数（考え方で 解く）・音や リズム・プログラム・盤面・長い 文の 問題。講義に もう 答えが 半分 以上 出て いる 単元
// 点検 第112回：正しい 読みが 2つ ある 問題（十＝とお・じゅう）は、講義の 表と 例題にも 両方を 出す
const altOf = q => (q.altRead || (q.kana && q.alts) || []).filter(Boolean), withAlt = (q, a) => altOf(q).length ? `${a}・${altOf(q).join('・')}（どちらも ○）` : a;
const MEMO = { per: 8, maxPages: 5, tries: 8, longText: 70 };
const memoPlain = h => String(h).replace(/<rt>[^<]*<\/rt>/g, '').replace(/<[^>]+>/g, ' ').replace(/\{([^|}]+)\|[^}]*\}/g, '$1').replace(/\[\[|\]\]/g, '').replace(/\s+/g, ' ').trim();
function memoPages(u, qs = []) {
  if (u.kind || u.extra || u.subject === 'math' || u.subject === 'x4') return [];
  const items = new Map(); let still = 0;
  const mine = new Set(qs.map(qKey));   // この 回に 出る 10問は かならず 表に 入れる（初見でも 解ける ように）
  for (let t = -1; t < MEMO.tries && still < 2; t++) {
    const before = items.size;
    for (const q of (t < 0 ? qs : u.make(new Set())) || []) {
      if (!q || q.tap || q.sound || q.judge || q.keys || q.arrows || q.term || items.has(qKey(q))) continue;
      if (/いちばん(古|新)/.test(memoPlain(q.text))) continue;   // ならべかえの 問題は 表に しない（講義の 年表で おぼえる。2026年12月4日）
      const ap = autoPick(q);
      let stem = q.memo ? R(q.memo) : ap ? ap.stem : R(q.text);   // q.memo：表に のせる 文（点検 第90回：故事の 話・慣用句の 意味が <br> の あとで 消えて いた）
      const cut = stem.split(/<br\s*\/?>/i); if (!q.memo && cut.length > 1 && memoPlain(cut[0])) stem = cut[0];   // 「<br>この ことばに あう 絵は？」などの 指示は けす
      const ans = ap ? ap.pick[Number(q.answer[0]) - 1] : ansText(u.id, q.answer.map(String), q.boxes);
      if (!ans) continue;
      const ansA = withAlt(q, ans);
      const long = /<(table|div|svg)/i.test(stem) || memoPlain(stem).length > (q.memo ? 120 : MEMO.longText);
      items.set(qKey(q), long ? null : { stem, ans: ansA, mine: mine.has(qKey(q)) });
    }
    still = items.size === before ? still + 1 : 0;
  }
  const all = [...items.values()], ok = all.filter(Boolean);
  if (ok.length < 3 || ok.length < all.length * 0.6) return [];                      // 長文・盤面が 多い 単元は 出さない
  if (ok.every(x => /^[\d.\-\/\s]+$/.test(memoPlain(x.ans)))) return [];             // 答えが 数だけ（計算）の 単元は 出さない
  const lec = memoPlain((u.lecture || []).join(' '));
  if (ok.filter(x => lec.includes(memoPlain(x.ans))).length >= ok.length * 0.8) return [];   // 講義に もう 答えが 8割 以上 ある
  // 表に のせる 数は ページの 上限まで。この 回の 問題を 先に えらび、のこりを ほかの 問題で うめて、まぜる
  const cap = MEMO.maxPages * MEMO.per, list = shuffle([...ok.filter(x => x.mine), ...shuffle(ok.filter(x => !x.mine))].slice(0, cap));
  const pages = [], n = Math.ceil(list.length / MEMO.per);
  for (let i = 0; i < n; i++) {
    const part = list.slice(i * MEMO.per, (i + 1) * MEMO.per);
    pages.push(`<span class="lh memo">おぼえよう${n > 1 ? `（${i + 1}/${n}）` : ''}</span>${i === 0 ? 'この {勉強|べんきょう}で {出|で}る ことだよ。よく {見|み}て おぼえてから、{問題|もんだい}に すすもう。' : ''}
      <table class="memo"><tr><th>{問題|もんだい}</th><th>こたえ</th></tr>${part.map(x => `<tr><td>${x.stem}</td><td><b>${x.ans}</b></td></tr>`).join('')}</table>`);
  }
  return pages;
}
function exampleHTML(u, qs) {
  if (u.kind) return '';                                    // まとめテスト・苦手まとめは なし
  const keys = new Set(qs.map(qKey));
  let q = null;
  for (let k = 0; k < 6 && !q; k++) { const c = u.make(new Set()).find(x => !keys.has(qKey(x))); if (c) q = c; }
  if (!q) q = u.make(new Set())[0];
  if (!q) return '';
  // リズムを打つ問題：答えの 数は プログラムの ための もの（子どもには 意味が ない）ので 出さない（2026年11月15日 社長の 指摘）
  if (q.tap) return `<span class="lh ex">{例題|れいだい}</span>この {勉強|べんきょう}の {問題|もんだい}は、こんな {形|かたち}だよ。
    <div class="q ex lbox" style="pointer-events:none;margin:10px 0;font-size:1.05em;text-align:center">${q.text}</div>
    <p class="hint" style="font-size:1.15em;text-align:center;margin:4px 0">${q.exHint || (q.tap.p ? '「スタート」を おして、{音符|おんぷ}の リズムに {合|あ}わせて「タン」を おそう。' : '')}</p>`;
  // えらぶ 問題は、例題も 本番と 同じ「ボタン」で 見せて、答えも えらんだ ことばで 出す（番号は 本番に 出ない。v699）
  const ap = q.pick ? { stem: q.text, pick: q.pick } : autoPick(q);
  let a = q.exAns || (ap ? ap.pick[Number(q.answer[0]) - 1] : ansQ(u.id, q.answer.map(String), q));
  if (!ap && /[一-鿿]/.test(a) && q.boxes[0] !== 'マス') a = `[[${a}]]`;                   // 県の名前など（ふりがなの しくみで 線つきに なる）
  a = withAlt(q, a);
  const snd = q.sound ? `<p class="note">（{音|おと}が {出|で}る {問題|もんだい}だよ。{問題|もんだい}の ときに「きく」ボタンで {聞|き}けるよ）</p>` : '';
  return `<span class="lh ex">{例題|れいだい}</span>この {勉強|べんきょう}の {問題|もんだい}は、こんな {形|かたち}だよ。
    <div class="q ex lbox" style="pointer-events:none;margin:10px 0;font-size:1.05em;text-align:center">${ap ? ap.stem : q.text}</div>${ap ? `<div class="pickrow ex">${ap.pick.map(h => `<span class="pickb">${h}</span>`).join('')}</div>` : ''}${snd}
    ${typeof Steps === 'object' ? Steps.html(u.id, q) : ''}
    <p class="hint" style="font-size:1.15em;text-align:center;margin:4px 0">こたえ：<b${memoPlain(a).length > (ap ? 7 : 14) ? '' : ' class="big"'}>${a}</b></p>`;
}
// 問題の見分け方：key（えらぶ問題は、答えの順番が変わっても同じ key）。古い記録は key がないので文で
const qKey = q => q.key || q.text;
function pickAvoid(id, avoid) {
  // 前の回と同じ問題が なるべく出ないようにする（何回か作って、かさなりが いちばん少ないものを使う）
  let best = null, bs = Infinity;
  // 2026年12月4日（Museの 点検）：同じ回の 中に 同じ問題が 2つ 出ないように、回の 中の かさなりは 重く 数える
  const inner = qs => qs.length - new Set(qs.map(qKey)).size;
  for (let k = 0; k < 12; k++) { const qs = UNITS[id].make(new Set()), s = qs.filter(q => avoid.has(qKey(q))).length + 100 * inner(qs); if (s < bs) { best = qs; bs = s; } if (!s) break; }
  // それでも かさなる ときは、2つめ からを 外す（問題が 少なく なりすぎない ときだけ）
  if (inner(best)) { const seen = new Set(), u = best.filter(q => !seen.has(qKey(q)) && seen.add(qKey(q))); if (u.length >= Math.ceil(best.length * 0.7)) best = u; }
  return best;
}
// 同じ問題を となりどうしに しない。前の回の さいごの問題と、今回の 1問目も ちがう問題に する
function spread(qs, prevKey) {
  const a = qs.slice(), same = (i, x) => i === 0 ? prevKey && qKey(x) === prevKey : qKey(x) === qKey(a[i - 1]);
  for (let i = 0; i < a.length; i++) {
    if (!same(i, a[i])) continue;
    let done = false;
    for (let j = i + 1; j < a.length && !done; j++) if (qKey(a[j]) !== qKey(a[i]) && !same(i, a[j])) { [a[i], a[j]] = [a[j], a[i]]; done = true; }
    // うしろに いれかえる 問題が ないとき（さいごの ほう）：前の ほうの 問題と いれかえる
    const fits = (k, x) => (k === 0 ? !(prevKey && qKey(x) === prevKey) : qKey(x) !== qKey(a[k - 1])) && (k === a.length - 1 || qKey(x) !== qKey(a[k + 1]));
    for (let k = 0; k < i - 1 && !done; k++) { const x = a[k], y = a[i]; if (fits(i, x) && (a[i] = x, a[k] = y, fits(k, y))) done = true; else { a[i] = y; a[k] = x; } }
  }
  return a;
}

function unitHeader() {
  return `<header><span>${R(cur.unit.name)}</span>
    <span>${cur.unit.subject === 'x4' ? R('<b class="practice">{練習|れんしゅう}</b>') : cur.practice ? R('<b class="practice">{練習|れんしゅう}</b>') : cur.st.retake ? R('もう{一度|いちど}') : ''}</span>
    ${PhoneView.btn()}${Shiori.unitBtn(cur.unit)}<button onclick="quitUnit()">${R('やめる')}</button></header>`;
}

const LONG_LEC = 20;   // これより 長い 講義（漢検の 前に 習った 字の まぜこぜ など 6つ）は、はじめてでも 問題へ すすめる（v=700）
// 講義（初めて・再受講のときは講義から。2回目からは「講義を見る」で見られる）
function showLecture(must) {
  const L = cur.lec || cur.unit.lecture;
  if (!must && cur.page === 0 && !cur.viewing) {
    const tot = cur.qs.reduce((t, q) => t + (q.pts || 1), 0), need = Math.ceil((cur.unit.pass || 0.8) * tot - 1e-9);
    app().innerHTML = unitHeader() + `<main class="center result start"><div class="rcard"><h2>${nowrapParen(R(cur.unit.name))}</h2>
      <p>${R(`ぜんぶで ${cur.qs.length}{問|もん}。`)}<span class="sen">${R(`${need}{点|てん}で {合格|ごうかく}。`)}</span></p></div>
      <div class="ract"><button class="big primary" onclick="startQuiz()">${R(`${cur.qs.length}{問|もん} はじめる`)}</button>
      <button onclick="cur.viewing=true;showLecture(true)">${R('{講義|こうぎ}を {見|み}る')}</button></div></main>`;
    return;
  }
  const p = cur.page;
  if (p >= L.length) {
    if (cur.review) { cur.review = false; return showResult(); }   // 結果の 画面から 見なおした とき（v=700）
    if (cur.st.retake && !cur.checked) return showCheck();
    return startQuiz();
  }
  // ページの しゅるいの ふだ：ページの はじめに .lh が あれば それを 上に出す。なければ 場所で きめる
  let body = L[p], tag = '';
  const m = body.match(/^\s*(<span class="lh[^"]*">[\s\S]*?<\/span>)(\s*<br>)?/);
  if (m) { tag = m[1]; body = body.slice(m[0].length); }
  else if (p === 0) tag = '<span class="lh st">きょう まなぶ こと</span>';
  else if (p === L.length - 1 && HOWTO.test(body)) tag = '<span class="lh how">こたえかた</span>';
  else tag = '<span class="lh">せつめい</span>';
  // えらぶ ボタンで こたえる 単元は、「こたえの 番号を テンキーで いれよう」を「こたえの ボタンを おそう」に する（2026年11月19日）
  if (cur.qs && cur.qs.some(q => q.pick || autoPick(q))) body = body.replace(/(こたえ|\{答\|こた\}え|答え)の\s*(\{番号\|ばんごう\}|番号|ばんごう)を\s*テンキーで\s*(いれよう|\{入\|い\}れよう|入れよう)/g, '$1の ボタンを おそう');
  body = body.replace(/class="lh( [^"]*)?"/g, (_, c) => `class="lsec${c || ''}"`);   // ページの とちゅうの ふだは 見出しに
  if (window.LecLay) body = LecLay.fmt(body);   // 英単語の ならび・長い 文の 行わけ（lecture_layout.js）
  const last = p === L.length - 1, brief = cur.unit.kind === 'weak';   // brief：苦手まとめの みじかい 案内。見出し・文・ボタンを 近くに（2026年12月16日）
  // 文が みじかい ページは、大きな 字で まん中に（ページ ぜんたいを つかう）
  const short = !/<(svg|table|div|ol)/.test(body) && body.replace(/\{([^|}]+)\|[^}]*\}/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, '').length < 70;
  app().innerHTML = unitHeader() + `<main class="lecture${brief ? ' brief' : ''}">
    <div class="page"><div class="ptop">${R(tag)}</div><div class="pc${short ? ' short' : ''}"><div>${R(body)}</div></div></div>
    <div class="nav">${p > 0 ? `<button onclick="cur.page--;showLecture(true)">${R('まえ')}</button>` : '<span></span>'}
    ${brief ? `<span class="pnum">${p + 1} / ${L.length}</span>` : `<span class="pdots">${L.map((_, i) => `<i class="${i === p ? 'on' : ''}"></i>`).join('')}</span>`}
    <button class="primary" onclick="cur.page++;showLecture(true)">${last ? R(cur.review ? 'もどる' : cur.st.retake && !cur.checked ? '{確認|かくにん}の 1{問|もん}へ' : `${cur.qs.length}{問|もん} はじめる`) : R('つぎ')}</button></div>
    ${L.length >= LONG_LEC && !last && !cur.review ? `<p class="lskip"><button onclick="cur.page=cur.lec.length;showLecture(true)">${R('もう わかる ときは {問題|もんだい}へ')}</button></p>` : ''}</main>`;
}

// 再受講のときの、講義の確認問題（正解すると10問に進める）
function showCheck() {
  if (hasSound() && !cur.phonesOk) return showPhones(showCheck);
  const q = cur.nextCheck || cur.unit.make(new Set())[0]; cur.nextCheck = null;
  // 確認問題だけに 音が ある とき（10問には ない）も、先に ヘッドホンの ページ。同じ 問題に もどる（点検 2026-12-22・v=696）
  if (soundQ(q) && !cur.phonesOk) { cur.nextCheck = q; return showPhones(showCheck); }
  cur.checkQ = q; cur.redraw = showCheck;
  app().innerHTML = unitHeader() + `<main class="center"><p>${R('{確認|かくにん}の 1{問|もん}')}</p><p class="msg up" id="cmsg"></p>${questionHTML(q)}</main>`;
  bindInput(q, ans => {
    if (isRight(q, ans)) { cur.checked = true; startQuiz(); }
    else { $('#cmsg').innerHTML = R('ちがうよ。{講義|こうぎ}を もう{一度|いちど} {見|み}よう。'); setTimeout(() => { cur.page = 0; showLecture(true); }, 1500); }
  });
}

// 音が出る問題（音楽の「聞く」・リズムを打つ）の前に、ヘッドホンを つける ページを 出す（1回の 単元で 1回だけ）
// q.tap は 地図の問題（答えの箱を かくす ため）にも ついているので、リズム（tap.p が ある）だけを 音の問題と する
const soundQ = q => q.sound || (q.tap && q.tap.p) || /class="say"/.test(q.text || '');
const hasSound = () => cur.qs.some(soundQ);
function showPhones(next) {
  cur.afterPhones = next;
  app().innerHTML = unitHeader() + `<main class="lecture"><div class="page"><div class="ptop"><span class="lh how">${R('{始|はじ}める {前|まえ}に')}</span></div>
    <div class="pc short"><div>
      <div style="font-size:3.2em;line-height:1.2;color:var(--main)">${ICO.phones}</div>
      <b>${R('ヘッドホンを つけよう')}</b>
      <p style="font-size:.7em;line-height:1.9;margin:10px auto;max-width:34em;text-align:left">${R('この {勉強|べんきょう}は {音|おと}が {出|で}る {問題|もんだい}だよ。<br>つけたら「{音|おと}を ためす」を おしてね。{大|おお}きすぎる ときは、{音|おと}を {小|ちい}さく してね。')}</p>
      <p style="font-size:.7em"><button class="big" onclick="window.Snd&&Snd.play([[523,.5],[659,.5],[784,1]],96,false,true)">▶ ${R('{音|おと}を ためす')}</button>
      <button class="big primary" onclick="cur.phonesOk=true;cur.afterPhones()">${R('つけた！ はじめる')}</button></p>
    </div></div></div></main>`;
}
function startQuiz() { if (hasSound() && !cur.phonesOk) return showPhones(startQuiz); cur.i = 0; cur.answers = []; cur.shownAt = Date.now(); showQuestion(); }

const LAB_AFTER = new Set(['市', '時', '分', '秒', '時間', '画', '月', '度', '°', '倍', '個', '人', '円', '%', 'm', 'cm', 'km', 'g', 'mL', 'cm³', 'g/cm³', 'cm/s', 'm/s', 'Hz', 'N', 'Pa', 'A', 'V', 'Ω', 'J', 'W', 'Wh']);
// 画面の ボタンで 答えを 入れる（タブレット・スマホ用。2026年11月13日）。指で さわる 画面では はじめから on。「⌨」で 切りかえ（その ブラウザで おぼえる）
const padOn = () => { try { const v = localStorage.getItem('root-pad'); if (v !== null) return v === '1'; } catch (e) { /* 使えないときは 下へ */ } return matchMedia('(pointer: coarse)').matches; };
function padToggle() { try { localStorage.setItem('root-pad', padOn() ? '0' : '1'); } catch (e) { /* そのまま */ } if (cur && cur.redraw) cur.redraw(); }
const padKeys = (rows, cls) => `<div class="pad ${cls}">${rows.map(r => `<div>${r.map(c => `<button tabindex="-1" data-k="${c}"${c.length > 1 || c === ' ' ? ' class="wide"' : ''}>${{ '-': '−', ' ': 'あける', BS: 'けす', EN: 'つぎ' }[c] || c}</button>`).join('')}</div>`).join('')}</div>`;
const numPad = n => padKeys([[...'789'], [...'456'], [...'123'], [...'0.-'], ['BS', 'EN']], 'npad').replace(/つぎ(?=<\/button><\/div><\/div>$)/, n > 1 ? 'つぎ' : 'OK');   // 箱が 1つなら「OK」（v=700）
const abcPad = cs => padKeys([[...'qwertyuiop'], [...'asdfghjkl'], [...'zxcvbnm'], cs ? ['⇧', ' ', '.', '?', "'", 'BS'] : [' ', '-', '.', 'BS']], 'abc');   // cs：大文字・「?」も 打つ 問題（2026-12-12 点検 第220回）
// ひらがなの 問題を スマホ・タブレットの キーボード（フリック・テンキー）で 入れる（2026年11月15日）。
// 指で さわる 画面だけ。3年生から はじめは この 形（1〜2年は 画面の あいうえお ボタン：仮）。「⌨」で 切りかえ（その ブラウザで おぼえる）
const isTouch = () => matchMedia('(pointer: coarse)').matches;
const kanaNative = () => { if (!isTouch()) return false; try { const v = localStorage.getItem('root-kana'); if (v) return v === 'native'; } catch (e) { /* 下へ */ } return me.grade >= 3; };
function kanaToggle() { try { localStorage.setItem('root-kana', kanaNative() ? 'pad' : 'native'); } catch (e) { /* そのまま */ } if (cur && cur.redraw) cur.redraw(); }
const useKanaButtons = () => !kanaNative() && (me.grade <= 2 || padOn()); // 3年生の3月まではボタン（試作品は学年で分ける：仮）。画面の ボタンが on の ときは どの 学年も ボタン
const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
function questionHTML(q) {
  // 箱は readonly：日本語入力（IME）がオンでも変換されないよう、押したキーをプログラムで読む
  // 箱の名前：「市」「時」「分」などは 箱の 右（あおもり 市・3 時 20 分）。「あまり」「分子」などは 箱の 左
  // スマホの キーボードで 入れる ときだけ、箱を ふつうの 入力に する（readonly に しない）
  const native = q.kana && kanaNative();
  const boxes = q.boxes.map((lab, k) => { const l = lab ? `<span class="lab">${R(lab)}</span>` : '', after = lab && (q.labAfter || LAB_AFTER.has(lab.replace(/\{([^|}]+)\|[^}]*\}/g, '$1')));
    return `<span class="ab${l && !after && memoPlain(lab).length > 6 ? ' lg' : ''}">${after ? '' : l}<input class="ans ${q.kana || q.latin || q.keys || q.arrows ? 'kana' : 'num'}" data-k="${k}" autocomplete="off" ${native ? `lang="ja" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${k < q.boxes.length - 1 ? 'next' : 'done'}"` : 'readonly'}>${after ? l : ''}</span>`; }).join('');
  // 音を聞く問題：出したときに1回鳴らし、「きく」ボタンで何回でも（content_more.js の Snd）
  if (q.tap && window.Snd) Snd.tapQ = q.tap;   // リズムを打つ問題
  if (q.sound && window.Snd) { Snd.cur = q.sound; Snd.metro = !!q.metro; setTimeout(() => Snd.play(q.sound, undefined, q.metro), 300); }
  const play = q.sound ? `<p><button class="play" tabindex="-1" onmousedown="event.preventDefault()" onclick="Snd.play(Snd.cur, undefined, Snd.metro)">▶ きく</button></p>` : '';
  // リズムを打つ問題は、答えの箱とボタンを かくす（打ったあと、プログラムが入れて答える）
  if (q.tap) return `<div class="q">${R(q.text)} <span style="display:none">${boxes}</span></div><button class="primary" id="ok" style="display:none"></button>`;
  // えを おして えらぶ 問題（年長・年少の かず など）：ばんごうを 入れさせない（ばんごうと こたえの かずが まざるため。2026年11月17日）
  // 「1 ミ　2 ソ　3 ファ」のように ばんごうで えらぶ 問題も、えらぶ ものを そのまま ボタンに する（数字の ボタンは 出さない。2026年11月17日 社長）
  // キーボードで 1・2・3 を おして Enter でも こたえられる（かくした 箱に 入る）
  // 2回目に 描く とき（なおす・描きなおし・同じ 問題が 2回）も、番号の 列を けす（2026年11月19日）
  const ap = (!q.pick || q.autoPicked) && autoPick(q);
  if (ap) { q.pick = ap.pick; q.pickHTML = true; q.autoPicked = true; }
  if (q.pick) return `${play}<div class="q">${ap ? ap.stem : R(q.text)} <span style="display:none">${boxes}</span></div>
    <div class="pickrow">${q.pick.map((h, i) => `<button class="pickb" onclick="pickAns(${i + 1})">${q.pickHTML ? h : R(h)}</button>`).join('')}</div>
    <button class="primary" id="ok" style="display:none"></button><p class="msg" id="qmsg"></p>`;
  // 漢字の 読み：文と 箱だけでは 何を 書くか わからないので、1行 そえる（v=700）
  const ask = q.kana && /\[\[/.test(q.text) && !/読み|よみ|\{読\|/.test(q.text) ? `<p class="qask">${R('{線|せん}の {字|じ}の {読|よ}みは？')}</p>` : '';
  return `${play}${ask}<div class="q">${R(q.text)} ${boxes}</div><p class="msg up" id="qmsg"></p>
    ${native ? `<p class="note">${R('{箱|はこ}を さわって、ひらがなで {入|い}れてね（{漢字|かんじ}に しない）')}</p>` : ''}
    ${q.kana && !native && !useKanaButtons() ? `<p class="note">${R('ローマ{字|じ}で {打|う}つと ひらがなに なるよ')}</p>` : ''}
    ${q.kana && useKanaButtons() ? kanaPad() : ''}
    ${padOn() && !q.kana ? (q.keys ? `<p class="note">${R('この {問題|もんだい}は キーボードで {打|う}つ {練習|れんしゅう}だよ（{画面|がめん}の ボタンは ないよ）')}</p>` : q.arrows ? '' : q.latin ? abcPad(q.cs) : numPad(q.boxes.length)) : ''}
    <button class="primary" id="ok">${R('こたえる')}${padOn() ? '' : '（Enter）'}</button>
    <p>${q.kana && isTouch() ? `<button class="mini padtg" tabindex="-1" onclick="kanaToggle()">⌨ ${R(native ? '{画面|がめん}の あいうえお ボタンで {入|い}れる' : 'スマホの キーボードで {入|い}れる')}</button>`
      : `<button class="mini padtg" tabindex="-1" onclick="padToggle()">⌨ ${R(padOn() ? '{画面|がめん}の ボタンを かくす' : '{画面|がめん}の ボタンで {入|い}れる')}</button>`}</p>`;
}
// 問題文の <span class="ch"> の 中の「<b>1</b> …」を、えらぶ ものの ならびに する。形が ちがう ときは null（ふつうの 箱の まま）
function autoPick(q) {
  if (q.tap || q.kana || q.latin || q.keys || q.arrows || q.judge || q.boxes.length !== 1 || q.answer.length !== 1) return null;
  if (!/class="ch"/.test(q.text)) return null;
  const d = document.createElement('div'); d.innerHTML = R(q.text);
  const ch = d.querySelector('.ch'); if (!ch || ch.querySelector('.ch')) return null;
  // <i class="nf">（ふりがなを つけない など）で ぜんぶ つつんで ある ときは、中を 見て、ボタンごとに 同じ つつみを つける
  let box = ch; const wraps = [];
  while (box.children.length === 1 && ![...box.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && box.firstElementChild.nodeName !== 'B') { box = box.firstElementChild; wraps.push(box); }
  const mk = () => { const sp = document.createElement('span'); let in_ = sp; for (const w of wraps) { const c = w.cloneNode(false); in_.appendChild(c); in_ = c; } return [sp, in_]; };
  const opts = [], nums = []; let cur = null;
  for (const n of [...box.childNodes]) {
    if (n.nodeName === 'B' && /^\d+$/.test(n.textContent.trim())) { nums.push(+n.textContent.trim()); const [sp, in_] = mk(); opts.push(sp); cur = in_; continue; }
    if (cur) cur.appendChild(n.cloneNode(true)); else if (n.textContent.trim()) return null;
  }
  if (opts.length < 2 || opts.length > 8 || nums.some((x, i) => x !== i + 1)) return null;
  opts.forEach(o => { const tw = document.createTreeWalker(o, NodeFilter.SHOW_TEXT), ts = []; while (tw.nextNode()) ts.push(tw.currentNode);
    if (ts.length) { ts[0].textContent = ts[0].textContent.replace(/^[\s　]+/, ''); const l = ts[ts.length - 1]; l.textContent = l.textContent.replace(/[\s　]+$/, ''); } });
  if (opts.some(o => !o.textContent.trim() && !o.querySelector('img,svg'))) return null;
  const pick = opts.map(o => o.innerHTML.replace(/^(?:\s|&nbsp;|　|<br\s*\/?>)+|(?:\s|&nbsp;|　|<br\s*\/?>)+$/g, ''));
  if (pick.some(h => !h) || !(Number(q.answer[0]) >= 1 && Number(q.answer[0]) <= pick.length)) return null;
  ch.remove();
  return { stem: d.innerHTML.replace(/(?:\s|<br\s*\/?>)+$/, ''), pick };
}
function pickAns(i) { const el = document.querySelector('.ans'); if (!el || !$('#ok')) return; el.dataset.raw = el.value = String(i); $('#ok').click(); }
function kanaPad() {
  return `<div class="pad">${Kana.ROWS.map(r => `<div>${[...r].map(c => c === ' ' ? '<span></span>' : `<button tabindex="-1" data-c="${c}">${c}</button>`).join('')}</div>`).join('')}
    <div><button data-c="゛">゛</button><button data-c="゜">゜</button><button data-c="⌫" class="wide">けす</button></div></div>`;
}
// 算数は数として同じなら正解（1.50 と 1.5 など）。漢検などの文字は完全に同じとき
function isRight(q, ans) {
  return q.answer.every((a, k) => {
    const s = String(ans[k]).trim();
    if (q.keys) return q.ci ? String(a).toLowerCase() === s.toLowerCase() : String(a) === s; // キーボード：大文字・小文字も そのまま
    if (q.judge) return q.judge(s);     // プログラミング（ロボット）：命令を動かして確かめる（道は何とおりでもよい）
    if (q.latin) { const n = s.toLowerCase().replace(/\s+/g, ' '); return (q.roma && Kana.finish(n) === q.roma) || [a, ...(q.alts || [])].some(x => String(x).toLowerCase() === n); }
    if (!q.kana && s !== '' && !isNaN(Number(s)) && !isNaN(Number(a))) return Number(s) === Number(a);
    if (q.kana) return [a, ...(q.alts || [])].some(x => toHira(String(x)) === toHira(s).replace(/\s+/g, '')); // スマホで カタカナに なっても 同じに あつかう。alts：ほかの 読みも ○
    return String(a) === s;
  });
}

// 入れ方：Enterで次の箱へ、最後の箱でEnterを押すと答える
function bindInput(q, done) {
  const ins = [...document.querySelectorAll('.ans')];
  const native = q.kana && kanaNative();
  const romaji = q.kana && !native && !useKanaButtons();
  let active = 0;
  const focus = k => { active = k; ins.forEach((el, j) => el.classList.toggle('active', j === k)); ins[k].focus(); };
  ins.forEach((el, k) => { el.dataset.raw = ''; el.onfocus = () => focus(k); });
  focus(0);
  const show = el => { if (romaji) { const r = Kana.toHira(el.dataset.raw); el.value = r.kana + r.rest; } else el.value = el.dataset.raw; };
  const read = () => ins.map(el => q.kana ? (romaji ? Kana.finish(el.dataset.raw) : el.value.trim()) : el.dataset.raw);
  const submit = () => { const a = read(); if (a.some(x => x === '')) { focus(a.findIndex(x => x === '')); const m = $('#qmsg'); if (m) m.innerHTML = R('こたえを {入|い}れてね'); return; } done(a); };

  // e.code（キーの場所）で読むので、IMEがオン・オフどちらでも同じに動く
  document.onkeydown = e => {
    if (!document.body.contains(ins[0])) { document.onkeydown = null; return; }
    const el = ins[active], c = e.code;
    // スマホの キーボード：文字は そのまま 入れさせ、変換中で ない Enter（つぎ・完了）だけ 読む
    if (native) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); if (active < ins.length - 1) focus(active + 1); else submit(); } return; }
    if (c === 'Enter' || c === 'NumpadEnter') { e.preventDefault(); if (active < ins.length - 1) focus(active + 1); else submit(); return; }
    if (c === 'Backspace') { e.preventDefault(); if (q.kana && !romaji) el.value = el.value.slice(0, -1); else { el.dataset.raw = el.dataset.raw.slice(0, -1); show(el); } return; }
    // キーボードの単元：e.key（出た文字）で読む。Ctrl＋文字は「Ctrl+C」として入れる
    if (q.keys) {
      if (e.key === 'Process' || e.isComposing) { e.preventDefault(); el.placeholder = '「半角/全角」キーを 1回 おしてね'; return; }
      if ((e.ctrlKey || e.metaKey) && /^Key[A-Z]$/.test(c)) { e.preventDefault(); el.dataset.raw = 'Ctrl+' + c.slice(3); show(el); return; }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); el.dataset.raw += e.key; show(el); }
      return;
    }
    // プログラミング（ロボット）：矢印キーで ↑↓←→ を入れる
    if (q.arrows) { const A = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }; if (A[c]) { e.preventDefault(); el.dataset.raw += A[c]; show(el); } return; }
    let ch = null;
    if (q.latin && q.cs) { if (e.key && e.key.length === 1 && /[A-Za-z .,?'!-]/.test(e.key)) { ch = e.key; if (cur.shift && /[a-z]/.test(ch)) { ch = ch.toUpperCase(); cur.shift = false; document.querySelectorAll('.pad button[data-k="⇧"]').forEach(x => x.style.background = ''); } } }
    else if (q.latin) { const m = c.match(/^Key([A-Z])$/); if (m) ch = m[1].toLowerCase(); else if (c === 'Space') ch = ' '; else if (c === 'Minus') ch = '-'; else if (c === 'Period') ch = '.'; }
    else if (q.kana) { if (romaji) { const m = c.match(/^Key([A-Z])$/); if (m) ch = m[1].toLowerCase(); else if (c === 'Minus') ch = '-'; } }
    else { const m = c.match(/^(?:Digit|Numpad)([0-9])$/); if (m) ch = m[1]; else if (c === 'Period' || c === 'NumpadDecimal') ch = '.'; else if (c === 'Minus' || c === 'NumpadSubtract') ch = '-'; }
    if (ch !== null) { e.preventDefault(); el.dataset.raw += ch; show(el); }
  };
  document.querySelectorAll('.pad button').forEach(b => b.onmousedown = e => e.preventDefault()); // 入れる箱からフォーカスをはなさない
  document.querySelectorAll('.pad button').forEach(b => b.onclick = () => {
    // 数字・アルファベットの ボタン：キーを おしたのと 同じに する
    const k = b.dataset.k;
    if (k === '⇧') { cur.shift = !cur.shift; b.style.background = cur.shift ? '#ffe08a' : ''; return; }
    if (k !== undefined) { const code = k === 'BS' ? 'Backspace' : k === 'EN' ? 'Enter' : k === '.' ? 'Period' : k === '-' ? 'Minus' : k === ' ' ? 'Space' : /\d/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase(); if (document.onkeydown) document.onkeydown({ code, key: k, preventDefault() {} }); return; }
    const el = ins[active], c = b.dataset.c, v = el.value, lastC = v.slice(-1);
    if (c === '⌫') el.value = v.slice(0, -1);
    else if (c === '゛') el.value = v.slice(0, -1) + (Kana.DAKU[lastC] || lastC);
    else if (c === '゜') el.value = v.slice(0, -1) + (Kana.HANDAKU[lastC] || lastC);
    else el.value = v + c;
  });
  $('#ok').onclick = submit;
}

// いま 何問目かの 目もり（こたえた ところまで 色を つける。○×は 出さない。v=687）
const qBar = () => `<div class="qbar" aria-hidden="true">${cur.qs.map((_, i) => `<i class="${i < cur.i ? 'on' : i === cur.i ? 'cur' : ''}"></i>`).join('')}</div>`;
// 1つ まえの 問題に もどって 答えなおす（おしまちがい。○×は まだ 見せて いないので、点の 数え方は かわらない。v=700）。その場で 正解が わかる もの（リズム・ロボット・命令の 画面 など）には 出さない
const canBack = q => !(q.judge || q.arrows || q.term || (q.tap && q.tap.p) || /class="(?:xl|wb|cmterm|lxterm)/.test(q.text || ''));
function backQ() { if (!cur || !(cur.i > 0)) return; const a = cur.answers.pop(); cur.i--; cur.addMs = a.ms; Pause.save(); showQuestion(); }
function showQuestion() {
  const q = cur.qs[cur.i]; cur.redraw = showQuestion;
  app().innerHTML = unitHeader() + `<main class="center quiz"><p class="count">${q.sec ? R(`【${q.sec}】 `) : ''}${cur.i + 1} / ${cur.qs.length}</p>${qBar()}${qHow(q) ? `<p class="qhow">${R(qHow(q))}</p>` : ''}${questionHTML(q)}${cur.i > 0 && canBack(cur.qs[cur.i - 1]) ? `<p class="qback"><button class="mini" tabindex="-1" onclick="backQ()">${R('1つ もどる')}</button></p>` : ''}</main>`;
  cur.shownAt = Date.now();
  bindInput(q, ans => {
    cur.answers.push({ key: q.key, text: q.text, boxes: q.boxes, first: ans, correct: q.answer, ok: isRight(q, ans), ...(q.pick && !q.autoPicked ? { pick: q.pickHTML ? q.pick : q.pick.map(R) } : {}), fixed: false, ms: Date.now() - cur.shownAt + (cur.addMs || 0), ...(q.pts ? { pts: q.pts, sec: q.sec } : {}), ...(q.src ? { src: q.src } : {}) });
    cur.i++; cur.addMs = 0;
    if (cur.i < cur.qs.length) { Pause.save(); showQuestion(); } else grade();
  });
}

// 漢字の 書き取り（えらぶ）：答え合わせで、正しい 字を 入れた 文ぜんたいを 出す（点検 第98回：「かき氷を たべる。」「発表する。」）。
// 問題の key は「w ＋ 字を 入れた 文 ＋ # ＋ 字」なので、そこから 文を とりだす。入れた 字は [[ ]] で 線つきに なる
// まちがえた 問題は、このあと 自分で なおすので 出さない（正しい 答えを 見せる 回だけ 出す）
// 筆順（赤い 線は 何画目）：答え合わせで、その 線の 書きはじめ（青い 点）と すすむ 向き（矢じるし）を 出す（点検 第100回の 任意）。
// 何画目かの 答えは 出さないので、まちがえた 問題でも 出す
// 点検 第104回：読みの 問題で、下線の 字の 前後に 漢字が つづく とき（北極・同時）、語 ぜんたいの 読みも ならべる。れい：北 → ほっ（北極：ほっきょく）
const yomiWord = a => { const c = a.correct && a.correct[0], k = (String(a.text || '').match(/\[\[(.)\]\]/u) || [])[1]; if (!c || !k || !/^[ぁ-ゖー]+$/.test(c)) return '';
  const m = String(a.text || '').match(new RegExp(String.raw`((?:\{[^|}]+\|[^}]+\})*)\[\[${k}\]\]((?:\{[^|}]+\|[^}]+\})*)([ぁ-ゖー]*)`)); if (!m || (!m[1] && !m[2])) return '';
  const rb = (x, i) => [...x.matchAll(/\{([^|}]+)\|([^}]+)\}/g)].map(y => y[i]).join(''), tx = String(a.text || ''), o = /[おご]/.test(tx[m.index - 1] || '') && /^[\s　「（]?$/.test(tx[m.index - 2] || '') ? tx[m.index - 1] : '',   // お月様・お年玉の「お」も 入れる（点検 第110回）
    END = /(ですか|です|します|しない|させる|した|して|する|だった|だね|だ|から|まで|より|な)$/, t = m[3].replace(END, '').replace(/[をがにはでとのへもや]$/, '').replace(END, '').replace(/^か$/, '')   /* 長い おわりを 先に 切る（まで → ま に ならない ように） */, w = o + rb(m[1], 1) + k + rb(m[2], 1) + t, r = o + rb(m[1], 2) + c + rb(m[2], 2) + t;   // うしろの ひらがな（気持ち・北極ぐま）も 入れて、さいごの「を・が・に」などは とる
  return `<div class="kakidone">→ ${k}は「${c}」。<i class="nf">${w}</i>（${r}）</div>`; };
// 点検 第107回：画数の 答え合わせに、1画ずつ 番号を つけた 図
const kakuNum = a => { const m = String(a.key || '').match(/^画(.)$/u); if (!m || typeof strokeNumSvg !== 'function') return ''; const svg = strokeNumSvg(m[1]);
  return svg ? `<div class="hituguide">${svg}<span>${R(`{番号|ばんごう}の じゅんに 1{画|かく}ずつ。{色|いろ}が かわる ところで つぎの {画|かく}だよ。ぜんぶで ${a.correct[0]}{画|かく}`)}</span></div>` : ''; };
const hituGuide = a => { const m = String(a.key || '').match(/^(.):(\d+)$/u);
  if (!m || typeof strokeGuideSvg !== 'function' || !/\{何画目\|なんかくめ\}/.test(a.text || '')) return '';
  const svg = strokeGuideSvg(m[1], +m[2]); return svg ? `<div class="hituguide">${svg}<span>${R('{青|あお}い {点|てん}から {書|か}きはじめて、{矢|や}じるしの {向|む}きへ')}</span></div>` : ''; };
const kakiDone = a => { const k = String(a.key || ''), i = k.lastIndexOf('#');
  if (!/^w/.test(k) || i < 0 || !/\[\[[^\]]+\]\]/.test(k) || !/\{線\|せん\}の ところを \{漢字\|かんじ\}で/.test(a.text || '')) return '';
  return `<div class="kakidone">→ ${R(k.slice(1, i))}</div>`; };
// こたえあわせの 中の 表（問題文の 表）が スマホの 幅に 入らない ときは、字を 小さく（v699）
const ckFit = () => { if (window.LecLay) document.querySelectorAll('.ckbig .cq, .ckbig .ca, .ckbig .cr, .shstem').forEach(e => { try { LecLay.prefit(e); LecLay.wrap(e); LecLay.tabfit(e, e, e.matches('.shstem') ? 0 : 8); LecLay.wordfit(e); } catch (x) { console.warn('こたえあわせの 折り返し', x); } }); };
// 答え合わせ（点数は直す前の最初の答えで数える）→ ルトを決めて記録する
function grade() {
  document.onkeydown = null; Pause.drop(cur.unit.id);
  const hist = Store.attemptsOf(me.id);
  let r = Hiwari.judge({ history: hist, unit: cur.unit, qs: cur.answers, day: Store.today(), holiday: holiday() }, cur.hi);
  r = Object.assign(r, { at: new Date().toISOString(), questions: cur.answers });
  cur.result = Store.addAttempt(me.id, r);
  // ボタンで えらんだ 問題は、ばんごうでは なく えらんだ もの（「laugh at 〜」など）を 出す（2026年11月17日）
  const fmt = (a, x) => { const ap = autoPick({ text: x.text, boxes: x.boxes, answer: x.correct }), i = Number(a[0]) - 1;
    return ap && ap.pick[i] ? ap.pick[i] : ansQ(cur.unit.id, a, x); };
  // 正しい 答え：このあと「なおす」が ない 回（合格に 届かなかった 回 など）は、表に 出す（2026年11月13日）。なおす 回は、自分で なおしてから（2回 まちがえると 出る）
  // 1回目の 不合格では 出さない（講義から もう一度）。同じ 単元で 2回 つづけて 不合格に なったら 出す（2026年11月13日 社長）
  const needFix = cur.unit.kind === 'fin' ? !r.passed && !r.perfect : r.passed && !r.perfect, showAns = !needFix && !r.passed && cur.st.failStreak >= 1;
  app().innerHTML = unitHeader() + `<main>
    <h2 class="ckhead">${R('こたえあわせ')}<span class="ckscore"><b>${r.score}</b> / ${r.total}</span></h2>
    <table class="check ckbig"><tr><th></th><th>${R('{問題|もんだい}')}</th><th style="white-space:nowrap">${R('あなたの {答|こた}え')}</th><th style="white-space:nowrap">○・×</th><th class="cs">${R('{復習|ふくしゅう}')}</th>${showAns ? `<th style="white-space:nowrap">${R('{正|ただ}しい {答|こた}え')}</th>` : ''}</tr>
    ${cur.answers.map((a, k) => `<tr class="${a.ok ? '' : 'ngrow'}" style="--d:${k}"><td class="cn">${k + 1}</td><td class="cq">${(ap => ap ? ap.stem : R(noBtn(a.text)))(autoPick({ text: a.text, boxes: a.boxes, answer: a.correct }))}${a.ok || showAns ? kakiDone(a) + yomiWord(a) + kakuNum(a) : ''}${hituGuide(a)}</td><td class="ca"><small class="ckl">${R('あなたの {答|こた}え')}</small>${fmt(a.first, a)}</td><td class="${a.ok ? 'ok' : 'ng'}"><span class="ckm" role="img" aria-label="${a.ok ? 'まる' : 'ばつ'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">${a.ok ? '<circle cx="12" cy="12" r="8.5"/>' : '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>'}</svg></span></td><td class="cs">${Shiori.qBtn(k)}</td>${showAns ? `<td class="hint cr">${a.ok ? '' : `<small class="ckl">${R('{正|ただ}しい {答|こた}え')}</small><b>${fmt(a.correct.map(String), a)}</b>`}</td>` : ''}</tr>`).join('')}</table>
    <div class="center ckgo">${cur.unit.kind === 'fin' ? (r.passed ? '' : `<p>${R('まちがえた {問題|もんだい}を なおそう')}</p>`) : ''}${needFix ? `<button class="primary big" onclick="startFix()">${R('まちがえた{問題|もんだい}を なおす')}</button>`
      : `<button class="primary big" onclick="showResult()">${R('つぎへ')}</button>`}</div></main>`; ckFit();
}

// 分数の 答えで、大きさは 同じだが 約分が たりない とき（点検 第53回：「もう 一度 約分できるよ」と 出す）
const notReduced = (q, ans) => q.boxes.length === 2 && q.answer.length === 2 && ans.length === 2 && [...ans, ...q.answer].every(x => /^\d+$/.test(String(x).trim())) && +ans[1] > 0 && +ans[0] * +q.answer[1] === +ans[1] * +q.answer[0] && +ans[1] !== +q.answer[1];
// 合格ラインをこえたとき：まちがえた問題をその場で直し、満点になるまで
function startFix() { cur.fix = cur.answers.map((a, k) => a.ok ? -1 : k).filter(k => k >= 0); cur.tries = 0; showFix(); }
function showFix(wrong) {
  if (!cur.fix.length) { Store.save(); return showResult(); }
  const k = cur.fix[0], a = cur.answers[k], q = cur.qs[k]; cur.redraw = () => showFix();
  app().innerHTML = unitHeader() + `<main class="center fixq"><p class="fixhead">${R('なおそう')}（${R('のこり')} ${cur.fix.length}）</p><p class="msg up" id="fmsg">${wrong === 'reduce' ? R('おしい！ 大きさは あって いるよ。もう {一度|いちど} {約分|やくぶん}できるよ') : wrong === true ? R('ちがうよ。もう {一度|いちど} やって みよう') : ''}</p>${cur.tries >= 2 ? `<p class="hint fixans">${R('こたえ')}：${q.pick ? (q.pickHTML ? q.pick[q.answer[0] - 1] : R(q.pick[q.answer[0] - 1])) : ansText(cur.unit.id, q.answer.map(String), q.boxes)}</p>${kakuNum({ key: q.key, correct: q.answer })}${hituGuide(q)}${kakiDone(q)}` : ''}${questionHTML(q)}</main>`;
  bindInput(q, ans => {
    if (isRight(q, ans)) { a.fixed = true; cur.fix.shift(); cur.tries = 0; showFix(); }
    else { cur.tries++; showFix(notReduced(q, ans) ? 'reduce' : true); }
  });
}

// つぎの 単元：同じ シリーズで、いま できる 単元（この 単元の 後ろから さがす）
function nextUnitOf(id) {
  const U = UNITS[id], se = U && !U.extra && seriesById(U.series); if (!se) return null;
  const hist = Store.attemptsOf(me.id), us = realUnits(se), i = us.indexOf(id);
  return [...us.slice(i + 1), ...us.slice(0, i)].find(u => unitStep(u, hist) === 'now') || null;
}
function showResult() {
  const r = cur.result, hi = r.hi ? Hiwari.after(r) : null, nx = !hi && r.passed ? nextUnitOf(r.unit) : null;
  const total = r.ruto + r.bonus;
  let line;
  if (hi) line = hi.line;
  else if (r.kind === 'practice') line = R(cur.unit.subject === 'x4' ? '{練習|れんしゅう}は ルトなし' : '{練習|れんしゅう}は ルトなし');
  else if (r.invalid) line = R('ルトは 0です');               // 理由（早押しなど）は子どもの画面に出さない
  else line = R(`<b class="big">${total}</b> ルト もらえたよ`) + (r.bonus ? `<br><small>${R('{点数|てんすう}アップ ＋1')}</small>` : '');
  // UI 段階4（2026年12月3日）：結果を 1まいの カードに まとめ、画面の まん中へ。まんてん・合格は 紙ふぶきと ひとこと。「つぎの 単元へ」を 主役に
  const kind = r.perfect ? 'perfect' : r.passed ? 'pass' : 'fail';
  const praise = { perfect: 'ぜんぶ {正解|せいかい}！ よく がんばったね', pass: nx || (hi && hi.btn) ? 'この ちょうしで つぎへ すすもう' : 'よく がんばったね', fail: 'まちがえた ところを たしかめて、もう{一度|いちど}' }[kind];
  const conf = kind === 'fail' ? '' : `<div class="confetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.12}s;--c:${['var(--main)', 'var(--accent)', 'var(--info)'][i % 3]}"></i>`).join('')}</div>`;
  app().innerHTML = unitHeader() + `<main class="center result">
    <div class="rcard ${kind}">${conf}
      ${kind === 'fail' ? '' : `<div class="rbadge">${kind === 'perfect' ? ICO.star : ICO.check}</div>`}
      <h2>${r.perfect ? R('まんてん！') : r.passed ? R('{合格|ごうかく}！') : (r.total === cur.qs.length ? [`${r.total}{問|もん}の うち、`, `${r.score}{問|もん} せいかい`] : [`${r.total}{点|てん}の うち、`, `${r.score}{点|てん}`]).map(x => `<span class="sen">${R(x)}</span>`).join('')}</h2>
      ${kind === 'fail' ? '' : `<div class="rscore"><b>${r.score}</b> / ${r.total}</div>`}
      <p class="rpraise">${R(hi && kind === 'fail' ? 'あとで もう{一度|いちど} やろう' : praise)}</p>
      ${line ? `<p class="rruto">${line}</p>` : ''}${hi && hi.end ? `<p class="hidoneall">${R('きょうの 3{回|かい} おわり！')}</p>` : hi && hi.left ? `<p class="hileft">${R(`きょうは あと ${hi.left}{回|かい}`)}</p>` : ''}
      ${!r.passed && cur.unit.kind === 'fin' ? `<p>${R('{仕上|しあ}げは 1{日|にち} 1{回|かい}。あした また チャレンジしよう')}</p>` : ''}
    </div>
    <div class="ract">
    ${hi ? hi.btn : ''}${!hi && !r.passed && cur.unit.kind !== 'fin' ? `<button class="primary big" onclick="startUnit('${r.unit}')">${R('{講義|こうぎ}から もう{一度|いちど}')}</button>` : ''}
    ${hi && !r.passed && !cur.unit.kind ? `<button onclick="cur.review=true;cur.page=0;showLecture(true)">${R('{講義|こうぎ}を {見|み}なおす')}</button>` : ''}
    ${nx ? `<button class="primary big rnext" onclick="startUnit('${nx}')">${R('つぎの {勉強|べんきょう}へ')}<br><small>${R(UNITS[nx].name)}</small></button>` : ''}
    <button onclick="showTop()">${R('ホームへ')}</button></div></main>`;
}

// 口座（マネーラボ）の画面は ml_app.js

// ================= 先生の画面（ふりがななし） =================
let tTab = 'today', tKid = null;   // tKid：「子どもごと」で えらんでいる子（画面を出しなおしても そのまま）
// 今日のまとめ（AIを使わず、プログラムが決まった形の文を作る。社長の判断まではAIにしない：06_社長に決めてほしいこと.md）
function callList(kids, today) {
  return kids.filter(c => { const days = Store.get().attendance[c.id].filter(d => d <= today).slice(-3); const h = Store.attemptsOf(c.id); return days.length === 3 && days.every(d => !h.some(a => a.day === d)); });
}
// 今日発行したルト：今日、教室から子どもの口座に新しく入ったルト（取り置きをもどす・株を売る・定期の満期は、もとからあるルトの移動なので数えない）
const ISSUE_KINDS = [['Eラーニング', m => m.includes('Eラーニング')], ['宿題チェック', m => m === '宿題チェック'], ['利息と配当', m => m === '普通預金の利息' || m === '配当'], ['そのほか（テスト用の入金など）', m => m === 'テスト用の入金']];
function issuedToday(today, childId) {
  const L = Store.get().ledger.filter(l => l.amount > 0 && Store.dayOf(new Date(l.at)) === today && (!childId || l.child === childId));
  const by = ISSUE_KINDS.map(([n, f]) => [n, L.filter(l => f(l.memo)).reduce((s, l) => s + l.amount, 0)]);
  return { total: by.reduce((s, [, v]) => s + v, 0), by };
}

// 宿題チェック（マネーラボ仕様書：先生が出席一覧でOK、その日1回、1ルト。全員ON → できていない子だけOFF → 確定）
// 苦手な単元を宿題にする（仕様書：苦手は先生の画面に出し、宿題にできる）。出したあとに 合格したら おわり。合格するまで のこる。期限（due）を すぎても のこる（2026年12月17日 ユーザー）。無効の回は数えない。宿題チェック（1ルト）とは別のもの
const assignList = () => { const S = Store.get(); return S.assigned || (S.assigned = []); };
const assignRuns = (a, h) => h.filter(x => x.unit === a.unit && !x.invalid && x.at > a.at), assignDone = (a, h) => assignRuns(a, h).find(x => x.passed);   // 宿題に した あとの 回だけ 見る
const HW_DAYS = 3;   // 期限の はじめの 日：3日後（2026年12月17日 ユーザー）。先生が 自由に 変えられる
const hwDay0 = () => { const d = new Date(); d.setDate(d.getDate() + HW_DAYS); return Store.dayOf(d); }, hwMD = d => `${+d.slice(5, 7)}/${+d.slice(8, 10)}`;
const hwLabel = d => !d ? '' : d === Store.today() ? 'きょうまで' : `${hwMD(d)}まで`;   // 子どもの 画面。すぎても せめる ことばは 出さない
function assignDue(childId, unit, due) { const h = Store.attemptsOf(childId); if (due) assignPending(childId, h).filter(a => a.unit === unit).forEach(a => { a.due = due; a.upd = new Date().toISOString(); }); Store.save(); showTeacher(); }
const assignPending = (childId, h) => assignList().filter(a => a.child === childId && !assignDone(a, h));
function assignUnit(childId, unit, due) { const h = Store.attemptsOf(childId); if (!assignPending(childId, h).some(a => a.unit === unit)) assignList().push({ child: childId, unit, at: new Date().toISOString(), due: due || hwDay0() }); Store.save(); showTeacher(); }
function unassignUnit(childId, unit) { const h = Store.attemptsOf(childId), S = Store.get(); S.assigned = assignList().filter(a => a.child !== childId || a.unit !== unit || assignDone(a, h)); Store.save(); showTeacher(); }
function assignTable(kids) {
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const rows = kids.flatMap(c => { const h = Store.attemptsOf(c.id); return assignList().filter(a => a.child === c.id && (a.at >= since || !assignDone(a, h))).sort((a, b) => (!!assignDone(a, h) - !!assignDone(b, h)) || String(a.due || '9').localeCompare(String(b.due || '9'))).map(a => { const d = assignDone(a, h), rs = assignRuns(a, h), late = a.due && (d ? d.day : Store.today()) > a.due; return `<tr><td>${esc(c.name)}</td><td>${R(UNITS[a.unit].name)}</td><td>${Store.dayOf(new Date(a.at)).replace(/-/g, '/')}</td><td>${d ? (a.due ? a.due.replace(/-/g, '/') : 'なし') : `<input type="date" aria-label="期限" value="${a.due || ''}" min="${Store.today()}" onchange="assignDue('${c.id}','${a.unit}',this.value)">`}</td><td>${d ? `合格（${d.day.replace(/-/g, '/')}${late ? '・期限のあと' : ''}・最初の答えで${pct(d.questions.filter(q => q.ok).length, d.questions.length)}）` : `<span class="warn">${late ? '期限すぎ' : 'まだ'}</span>${rs.length ? `（${rs.length}回やった・さいこう${Math.max(...rs.map(x => x.score))}/${rs[0].total}点）` : ''} <button onclick="unassignUnit('${c.id}','${a.unit}')">取り消す</button>`}</td></tr>`; }); });
  return `<h3>出した宿題（最近14日と、まだの分）</h3><div class="hwtbl"><table class="list kidc"><tr><th>子ども</th><th>勉強</th><th>出した日</th><th>期限</th><th>ようす</th></tr>${rows.join('') || '<tr><td colspan="5">ありません</td></tr>'}</table></div>`;
}
// 先生が 見て いて「実力が 足りない」と 思う 単元を、どれでも 宿題に できる（子どもごとの タブ。2026年12月17日 ユーザー）。まだ ひらいて いない 単元も、宿題なら ひらく（canOpen）
let hwSer = null;
function hwAdminHTML(kid) {
  const h = Store.attemptsOf(kid), plain = t => String(t).replace(/\{([^|}]+)\|[^}]*\}/g, '$1'), p = new Set(assignPending(kid, h).map(a => a.unit));
  const sers = SUBJECTS.flatMap(s => s.series.filter(se => realUnits(se).length).map(se => ({ s, se }))), on = sers.find(x => x.se.id === hwSer) || sers.find(x => x.s.id === 'math') || sers[0];
  const st = u => p.has(u) ? '宿題にした' : h.some(a => a.unit === u && a.passed) ? '合格' : h.some(a => a.unit === u) ? 'まだ合格していない' : 'やっていない';
  return `<div class="hwadm"><h3>宿題をわたす</h3><p class="note">実力が足りないと思う勉強をえらびます。その子のホームのいちばん上に「宿題」として出ます。合格するまでのこります（期限をすぎてものこります）。パソコン・音楽の勉強は、スマホ・タブレットには出ません。</p>
    <p><select id="hwser" aria-label="科目とまとまり" onchange="hwSer=this.value;showTeacher()">${SUBJECTS.map(s => { const l = sers.filter(x => x.s === s); return l.length ? `<optgroup label="${esc(plain(s.name))}">${l.map(x => `<option value="${x.se.id}" ${x === on ? 'selected' : ''}>${esc(plain(x.se.name))}</option>`).join('')}</optgroup>` : ''; }).join('')}</select>
    <select id="hwunit" aria-label="勉強">${realUnits(on.se).map(u => `<option value="${u}">${esc(plain(UNITS[u].name))}（${st(u)}）</option>`).join('')}</select>
    <label>期限 <input type="date" id="hwdue" value="${hwDay0()}" min="${Store.today()}"></label>
    <button class="primary" onclick="assignUnit('${kid}', $('#hwunit').value, $('#hwdue').value)">宿題にする</button></p>
    ${assignTable(Store.get().users.filter(u => u.id === kid))}</div>`;
}
const HW_MEMO = '宿題チェック';
function hwState(today) { const S = Store.get(); S.homework = S.homework || {}; return S.homework[today] || (S.homework[today] = { done: false, off: [] }); }
const hwPaid = (id, today) => Store.get().ledger.some(l => l.child === id && l.memo === HW_MEMO && Store.dayOf(new Date(l.at)) === today);
const hwOn = (id, today) => { const st = hwState(today); return st.done ? hwPaid(id, today) : !st.off.includes(id); };
function hwToggle(id, on) {
  const today = Store.today(), st = hwState(today), S = Store.get();
  if (!st.done) st.off = on ? st.off.filter(x => x !== id) : st.off.concat(id);
  else if (on && !hwPaid(id, today)) S.ledger.push({ child: id, at: new Date().toISOString(), amount: 1, memo: HW_MEMO });
  else if (!on) S.ledger = S.ledger.filter(l => !(l.child === id && l.memo === HW_MEMO && Store.dayOf(new Date(l.at)) === today));   // 確定のあとに外したら、その日の1ルトを取り消す
  Store.save(); showTeacher();
}
function hwConfirm() {
  const today = Store.today(), st = hwState(today), S = Store.get();
  Store.children().filter(c => S.attendance[c.id].includes(today) && !st.off.includes(c.id) && !hwPaid(c.id, today))
    .forEach(c => S.ledger.push({ child: c.id, at: new Date().toISOString(), amount: 1, memo: HW_MEMO }));
  st.done = true; Store.save(); showTeacher();
}

// 漢検の状況：実施率（来た日のうち、漢検の単元を1回でもやった日の割合）と、合格点（10〜8級は8割、7〜3級は7割）をこえた割合
// 無効の回は数えない。練習の回はふくめる（力を見るため）
const KK = { lowDo: 0.5, lowPass: 0.7 };   // ！の 印を つける目安（仮）：実施率50%未満、合格率70%未満
const isKanken = a => UNITS[a.unit] && UNITS[a.unit].subject === 'kanken';
function kankenStats(c, from, to) {
  const days = Store.get().attendance[c.id].filter(d => d >= from && d <= to);
  const as = Store.attemptsOf(c.id).filter(a => isKanken(a) && !a.invalid && a.day >= from && a.day <= to);
  const did = days.filter(d => as.some(a => a.day === d)).length;
  return { days: days.length, did, n: as.length, ok: as.filter(a => a.passed).length, last: as[as.length - 1] };
}
function kankenBlock(kids, today) {
  const d = new Date(today), from7 = Store.dayOf(new Date(d - 6 * 864e5)), fromM = today.slice(0, 8) + '01';
  const sum = (from) => kids.map(c => kankenStats(c, from, today)).reduce((s, x) => ({ days: s.days + x.days, did: s.did + x.did, n: s.n + x.n, ok: s.ok + x.ok }), { days: 0, did: 0, n: 0, ok: 0 });
  const p = (a, b) => b ? `${Math.round(a / b * 100)}%` : '-';
  const cols = [['今日', today], ['最近7日', from7], [`今月（${+today.slice(5, 7)}月）`, fromM]].map(([n, f]) => [n, sum(f)]);
  const rows = kids.map(c => [c, kankenStats(c, fromM, today)]).filter(([, x]) => x.days);
  const flag = x => (x.days && x.did / x.days < KK.lowDo) || (x.n && x.ok / x.n < KK.lowPass);
  return `<div class="summary kk"><h3>漢検の状況</h3>
    <table class="list"><tr><th></th>${cols.map(([n]) => `<th>${n}</th>`).join('')}</tr>
      <tr><td><b>実施率</b><br><small class="note">来た日のうち漢検をやった日</small></td>${cols.map(([, x]) => `<td><b>${p(x.did, x.days)}</b><br><small class="note">${x.did}/${x.days}日</small></td>`).join('')}</tr>
      <tr><td><b>合格点をこえた割合</b><br><small class="note">10〜8級は8割、7〜3級は7割</small></td>${cols.map(([, x]) => `<td><b>${p(x.ok, x.n)}</b><br><small class="note">${x.ok}/${x.n}回</small></td>`).join('')}</tr></table>
    <details class="detail"><summary>子どもごと（今月）${rows.some(([, x]) => flag(x)) ? '　<span class="flag">！</span> あり' : ''}</summary>
      <p class="note"><span class="flag">！</span> は、実施率${KK.lowDo * 100}%未満か、合格点をこえた割合が${KK.lowPass * 100}%未満の子（目安は仮）。無効の回は数えない。</p>
      <table class="list kidc"><tr><th>子ども</th><th>実施率</th><th>漢検の回数</th><th>合格点をこえた</th><th>最近の回</th></tr>
      ${rows.map(([c, x]) => `<tr><td>${flag(x) ? '<span class="flag">！</span> ' : ''}${esc(c.name)}（${c.grade}年）</td><td>${p(x.did, x.days)}（${x.did}/${x.days}日）</td><td>${x.n}回</td><td>${p(x.ok, x.n)}（${x.ok}/${x.n}回）</td>
        <td>${x.last ? `${R(UNITS[x.last.unit].name)} ${x.last.score}/${x.last.total}点${x.last.passed ? '○' : '×'}` : '-'}</td></tr>`).join('') || '<tr><td colspan="5">ありません</td></tr>'}</table></details></div>`;
}
function todaySummary(kids, today) {
  const names = cs => cs.map(c => esc(c.name)).join('、');
  const S = Store.get(), here = kids.filter(c => S.attendance[c.id].includes(today));   // 来ていない子の名前は出さない（人数が多いと長くなるので）
  const all = here.flatMap(c => Store.attemptsOf(c.id).filter(a => a.day === today).map(a => Object.assign({ c }, a)));
  const ruto = all.filter(a => a.kind === 'ruto' && !a.invalid), prac = all.filter(a => a.kind === 'practice');
  const zero = here.filter(c => !all.some(a => a.c === c));
  const invalid = all.filter(a => a.invalid);
  const stuck = here.filter(c => { const h = Store.attemptsOf(c.id); return Object.keys(UNITS).some(u => { const st = Rules.unitState(h, u); return st.failStreak >= 2 && st.last && st.last.day === today; }); });
  const perfect = all.filter(a => a.perfect && a.kind === 'ruto' && !a.invalid);
  const up = all.filter(a => a.bonus > 0);
  const passedKids = [...new Set(ruto.filter(a => a.passed).map(a => a.c))];
  const finished = here.flatMap(c => { const h = Store.attemptsOf(c.id); return Object.keys(UNITS).filter(u => { const st = Rules.unitState(h, u); return st.finished && st.last && st.last.day === today; }).map(u => `${esc(c.name)}（${R(UNITS[u].name)}）`); });
  const call = callList(kids, today);
  const orders = (typeof ML !== 'undefined' ? ML.state().orders : []).filter(o => Store.dayOf(new Date(o.at || 0)) === today && here.some(c => c.id === o.child));
  const iss = issuedToday(today), hw = hwState(today), hwNg = here.filter(c => !hwOn(c.id, today));
  // 物品の交換：今日の交換と、まだ渡していないもの（見落とさないように、今日のまとめにも出す）
  const exAll = typeof ML !== 'undefined' ? ML.exchanges().filter(e => e.status !== 'キャンセル' && kids.some(c => c.id === e.child)) : [];
  const exLine = e => `${esc(kids.find(c => c.id === e.child).name)}（${Furigana.render(ML.GOOD[e.goods].name, 'none')}${e.size ? `・${e.size}` : ''}）`;
  const exToday = exAll.filter(e => Store.dayOf(new Date(e.at)) === today), exWait = exAll.filter(e => e.status === '受け取り待ち'), exOrder = exAll.filter(e => e.status === '注文受付');
  // 正答率：今日と、最近7日（今日をのぞく）の平均をくらべる。最初の答えで数える
  const rate = as => { const qs = as.flatMap(a => a.questions); return qs.length ? Math.round(qs.filter(q => q.ok).length / qs.length * 100) : null; };
  const since = Store.dayOf(new Date(Date.now() - 7 * 864e5));
  const week = kids.flatMap(c => Store.attemptsOf(c.id).filter(a => a.day >= since && a.day < today));
  const rToday = rate(all), rWeek = rate(week);
  const sec = all.length ? (all.flatMap(a => a.questions).reduce((s, q) => s + q.ms, 0) / all.flatMap(a => a.questions).length / 1000).toFixed(1) : null;
  const byUnit = {}; all.forEach(a => byUnit[a.unit] = (byUnit[a.unit] || 0) + 1);
  const topUnits = Object.entries(byUnit).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([u, n]) => `${R(UNITS[u].name)} ${n}回`).join('、');
  // 来た子：最近7日の1日あたりの平均とくらべる
  const days = [...new Set(kids.flatMap(c => S.attendance[c.id]).filter(d => d >= since && d < today))];
  const avgHere = days.length ? (kids.reduce((s, c) => s + S.attendance[c.id].filter(d => d >= since && d < today).length, 0) / days.length).toFixed(1) : null;
  const ri = typeof ML !== 'undefined' && ML.state().history; const idx = ri && ri.length > 1 ? [rootIndex(ri[ri.length - 1].prices), rootIndex(ri[ri.length - 2].prices)] : null;
  const tile = (label, big, small) => `<div class="tile"><div class="tl">${label}</div><div class="tb">${big}</div><div class="ts">${small || '&nbsp;'}</div></div>`;
  const sect = (title, items) => { items = items.filter(Boolean); return items.length ? `<div class="sect"><h4>${title}</h4><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''; };
  return `<div class="summary"><h3>今日のまとめ（${today.slice(5).replace('-', '/')}）</h3>
    <div class="tiles">
      ${tile('来た子', `${here.length}<small>/${kids.length}人</small>`, avgHere ? `最近7日の平均${avgHere}人` : '')}
      ${tile('ルトの回', `${ruto.length + invalid.filter(a => a.kind === 'ruto').length}<small>回</small>`, `練習${prac.length}回`)}
      ${tile('正答率（最初の答え）', rToday === null ? '-' : `${rToday}<small>%</small>`, rWeek === null ? '' : `最近7日${rWeek}%${rToday !== null ? `（${rToday - rWeek >= 0 ? '＋' : '−'}${Math.abs(rToday - rWeek)}）` : ''}`)}
      ${tile('今日発行したルト', `${iss.total.toLocaleString()}<small>ルト</small>`, iss.by.filter(([, v]) => v).map(([n, v]) => `${n.replace('（テスト用の入金など）', '')} ${v.toLocaleString()}`).join('・'))}
    </div>
    <div class="sects">
    ${sect('学習', [
      `ルトの回：合格${ruto.filter(a => a.passed).length}回・満点${perfect.length}回・届かない${ruto.filter(a => !a.passed).length}回${invalid.length ? `・無効${invalid.length}回` : ''}`,
      topUnits ? `よくやった勉強：${topUnits}` : '',
      sec ? `1問にかかった時間：平均${sec}秒` : '',
      `宿題チェック：${hw.done ? `確定ずみ（OK ${here.length - hwNg.length}人）` : '<span class="warn">まだ確定していません</span>（上の表）'}`,
    ])}
    ${sect('ほめるチャンス', [
      perfect.length ? `満点：${names([...new Set(perfect.map(a => a.c))])}` : '',
      up.length ? `前回より点数アップ（＋1ルト）：${names([...new Set(up.map(a => a.c))])}` : '',
      finished.length ? `おわった勉強：${finished.join('、')}` : '',
      passedKids.length ? `合格した子：${names(passedKids)}` : '',
    ])}
    ${sect('気をつけること', [
      invalid.length ? `<span class="warn">無効の回</span>：${invalid.map(a => `${esc(a.c.name)}（${esc(a.invalid)}）`).join('、')}` : '',
      stuck.length ? `<span class="warn">つまずき</span>（同じ勉強で2回続けて届かない）：${names(stuck)}` : '',
      call.length ? `<span class="warn">声かけリスト</span>（来た日が3回続けて0回。1回でもやれば自動で消える）：${names(call)}` : '',
      hwNg.length ? `<span class="warn">宿題ができていない</span>：${names(hwNg)}` : '',
      zero.length ? `まだEラーニングを1回もやっていない（声かけは強制しない）：${names(zero)}` : '',
    ])}
    ${sect('物品の交換（わたすもの）', [
      exToday.length ? `<span class="warn">今日の交換${exToday.length}件</span>：${exToday.map(exLine).join('、')}` : '今日の交換：0件',
      exWait.length ? `<span class="warn">まだ渡していない</span>（受け取り待ち）${exWait.length}件：${exWait.map(exLine).join('、')}` : '',
      exOrder.length ? `<span class="warn">発注がまだ</span>（注文受付）${exOrder.length}件：${exOrder.map(exLine).join('、')}` : '',
      exToday.length || exWait.length || exOrder.length ? '「渡した」「発注した」は、「マネーラボ」タブの「交換の受け渡し」でおす' : '',
    ])}
    ${sect('マネーラボ', [
      typeof ML !== 'undefined' && ML.proposal() && ML.proposal().status === '提案中' ? '<span class="warn">株価の案がまだ承認されていません</span>（「マネーラボ」タブの「株価の承認」）' : '',
      `今日の注文：${orders.length}件${orders.length ? `（買い${orders.filter(o => o.side === 'buy').length}・売り${orders.filter(o => o.side === 'sell').length}）` : ''}`,
      idx ? `ROOT平均：${Math.round(idx[0]).toLocaleString()}（先週から${idx[0] >= idx[1] ? '▲＋' : '▼−'}${Math.abs((idx[0] / idx[1] - 1) * 100).toFixed(1)}%）` : '',
    ])}
    </div>
    </div>`;
}// 1回分の中身（先生だけが見る）：10問の問題・最初の答え・正しい答え・○×・かかった時間。早押しの目安（2秒未満）の行は色をつける
function attemptDetail(a, label) {
  const t = new Date(a.at), fast = q => q.ms < Rules.CONFIG.fastMs;
  return `<div class="att"><p><b>${label ? label + '：' : ''}${t.getMonth() + 1}/${t.getDate()} ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}</b>　${a.score}/${a.total}点　${a.invalid ? `無効（${esc(a.invalid)}）` : a.passed ? '合格' : '合格ラインに届かない'}</p>
    <table class="check"><tr><th></th><th>問題</th><th>最初の答え</th><th>正しい答え</th><th></th><th>時間</th><th>直し</th></tr>
    ${a.questions.map((q, k) => `<tr class="${fast(q) && !q.ok ? 'fastng' : ''}"><td>${k + 1}</td><td>${Furigana.render(noBtn(q.text), 'none')}</td><td>${ansQ(a.unit, q.first, q)}</td><td>${ansQ(a.unit, q.correct, q)}</td><td>${q.ok ? '○' : '×'}</td><td>${(q.ms / 1000).toFixed(1)}秒</td><td>${q.ok ? '' : q.fixed ? '直した' : '直していない'}</td></tr>`).join('')}</table></div>`;
}
// 苦手の中身：その単元の最近20問（新しい順）。苦手の計算（rules.js の weakUnits）と同じ問題を出す。まちがえた問題は色をつける
function weakDetail(childId, unit) {
  const qs = Store.attemptsOf(childId).filter(a => a.unit === unit).reverse()
    .flatMap(a => a.questions.map(q => Object.assign({ at: a.at }, q))).slice(0, Rules.CONFIG.weakRecent);
  const ng = qs.filter(q => !q.ok);
  return `<p class="att">まちがえた問題：${ng.length}問 / ${qs.length}問</p>
    <table class="check"><tr><th>日</th><th>問題</th><th>最初の答え</th><th>正しい答え</th><th></th><th>時間</th></tr>
    ${qs.map(q => { const d = new Date(q.at); return `<tr class="${q.ok ? '' : 'ng'}"><td>${d.getMonth() + 1}/${d.getDate()}</td><td>${Furigana.render(noBtn(q.text), 'none')}</td><td>${ansQ(unit, q.first, q)}</td><td>${ansQ(unit, q.correct, q)}</td><td>${q.ok ? '○' : '×'}</td><td>${(q.ms / 1000).toFixed(1)}秒</td></tr>`; }).join('')}</table>`;
}
// みんながまちがえる問題（仕様書9章の5番の目的：問題文がおかしくないかのチェック）。同じ問題文を、全員分の最初の答えで数える。
// 数字を変えて作る算数は同じ問題がくり返し出にくいので、漢字などの決まった問題で役に立つ
const HARD = { minTries: 4, maxRate: 0.5 };   // 4回以上出て、正答率50%未満（仮）
function hardQuestions(kids) {
  const by = {};
  kids.forEach(c => Store.attemptsOf(c.id).forEach(a => a.questions.forEach(q => {
    const k = a.unit + '\u0000' + q.text, x = by[k] || (by[k] = { unit: a.unit, text: q.text, right: ansQ(a.unit, q.correct, q), n: 0, ok: 0, wrong: {}, grades: new Set() });
    x.n++; x.grades.add(c.grade);
    if (q.ok) x.ok++; else { const w = ansQ(a.unit, q.first, q); x.wrong[w] = (x.wrong[w] || 0) + 1; }
  })));
  const list = Object.values(by).filter(x => x.n >= HARD.minTries && x.ok / x.n < HARD.maxRate).sort((a, b) => a.ok / a.n - b.ok / b.n);
  return `<details class="detail hard"><summary>みんながまちがえる問題（${list.length}問）</summary>
    <p class="note">問題文や答えがおかしくないかのチェック用。${HARD.minTries}回以上出て、正答率${HARD.maxRate * 100}%未満の問題。</p>
    <table class="list"><tr><th>問題</th><th>正しい答え</th><th>正答率</th><th>多いまちがい</th></tr>
    ${list.map(x => { const top = Object.entries(x.wrong).sort((a, b) => b[1] - a[1])[0]; return `<tr><td>${Furigana.render(noBtn(x.text), 'none')}<br><small class="note">${R(UNITS[x.unit].name)}</small></td><td>${x.right}</td><td>${Math.round(x.ok / x.n * 100)}%</td><td>${top ? `${top[0]}（${top[1]}回）` : ''}</td></tr>`; }).join('') || '<tr><td colspan="4">ありません</td></tr>'}</table></details>`;
}
// 答えの見せ方：あまりのあるわり算は「9 あまり 3」
// 答えの見せ方：箱の名前（あまり・分子・分母など）に合わせる
// 記録の 表では、問題の 中の ボタン（リズムの スタート・タン など）は 出さない
const noBtn = t => String(t).replace(/<button[^>]*>[\s\S]*?<\/button>|<p class="tapmsg"><\/p>/g, '');
// 絵や ボタンで えらぶ 問題は、番号では なく えらんだ ものを 出す（問題文に 番号の 列が ない もの。v699）
const ansQ = (unit, arr, q) => { const v = q.pick && q.pick[Number(arr[0]) - 1]; return v || ansText(unit, arr, q.boxes); };
function ansText(unit, arr, boxes) {
  if (unit === 'x2l-5') return String(arr[0]) === '0' ? 'ずれた' : 'ぴったり';   // リズムを打つ：中の 番号は 見せない（2026年11月15日）
  const L = (boxes || []).map(b => (b || '').replace(/\{([^|}]+)\|[^}]*\}/g, '$1'));
  if ((L[1] === 'あまり' || (!boxes && unit === 'm6-3')) && arr.length === 2) return esc(`${arr[0]} あまり ${arr[1]}`);
  if (L[0] === '県' && window.PREF_NAME) return esc(arr.map(x => PREF_NAME(Number(x)) || 'こたえなし').join(''));   // 地図をクリックする問題（県のコード → 名前）
  if (L.join() === '分子,分母') return esc(`${arr[0]}/${arr[1]}`);
  // 詰将棋の答え：マスの 番号（21＝上の 数字 2・右の 数字 1）を、盤の 数字で 読める 形に（2026年11月15日 社長：「21 → 23」は わかりにくい）
  // 1年でも 読めるように ひらがなで（ここは ふりがなを つけられない。2026-12-08 Museの 再点検）
  const SQ = n => `「うえ ${Math.floor(n / 10)}・みぎ ${n % 10}」`;
  const TE = (s, start) => s.map((n, i) => `${start + i * 2}かいめは ${SQ(n)}`).join('、') + ' の マス';
  if (L[0] === 'マス' && String(arr[0]).length === 6) { const v = Number(arr[0]), s = [Math.floor(v / 10000), Math.floor(v / 100) % 100, v % 100].filter(Boolean); return esc(TE(s, 1)); }   // 5手詰の答え（1手目 → 3手目 → 5手目）
  if (L[0] === 'マス' && String(arr[0]).length === 4) { const v = Number(arr[0]), s = [Math.floor(v / 100), v % 100].filter(Boolean); return esc(TE(s, 1)); }   // 3手詰の答え（1手目 → 3手目）
  if (L[0] === 'マス' && String(arr[0]).length === 2 && String(arr[0])[1] !== '0') return esc(`${SQ(Number(arr[0]))} の マス`);   // 1手詰
  if (L.join() === '整数,分子,分母') return esc(`${arr[0]}と${arr[1]}/${arr[2]}`);
  if (L[1] === '：') return esc(`${arr[0]}：${arr[1]}`);
  if (L.some(Boolean)) return esc(arr.map((x, i) => `${x}${L[i] || ''}`).join(' '));
  return esc(arr.join(' '));
}
function showTeacher(tab) {
  seedStartApply();
  if (tab) tTab = tab;
  if (tTab === 'call') tTab = 'today';   // 声かけリストは「今日のまとめ」に入れたので、タブはなくした
  if (tTab === 'weak' || tTab === 'class') tTab = 'warn';    // 苦手と「みんながまちがえる問題」（もとのクラス全体）は「注意・苦手」タブにまとめた
  const kids = Store.children(), today = Store.today(), cap = Rules.capFor(holiday());
  const tabs = [['today', '今日'], ['warn', '注意・苦手'], ['child', '子どもごと'], ['plan', 'ロードマップ'], ['ml', 'マネーラボ'], ['acct', 'アカウント']];
  let body = '';
  if (tTab === 'today') {
    const here = kids.filter(c => Store.get().attendance[c.id].includes(today));
    const hw = hwState(today);
    body = Hiwari.alertBlock(kids) + `<h3>今日来た子（${here.length}人）</h3><div class="tscroll"><table class="list today"><tr><th>子ども</th><th>学年</th><th>日割り</th><th>宿題<wbr>OK</th><th>今日の<wbr>メニュー</th><th>練習</th><th>今日の<wbr>ルト</th></tr>
      ${here.map(c => { const h = Store.attemptsOf(c.id).filter(a => a.day === today); return `<tr><td>${esc(c.name)}</td><td>${c.grade}年</td><td>${Hiwari.nowText(c.id)}</td>
        <td><label class="hw"><input type="checkbox" ${hwOn(c.id, today) ? 'checked' : ''} onchange="hwToggle('${c.id}', this.checked)"> ${hwOn(c.id, today) ? 'OK' : 'まだ'}</label></td>
        <td>${Hiwari.active(c) ? Hiwari.todayText(c.id) : `${h.filter(a => a.kind === 'ruto').length} / ${cap}`}</td><td>${h.filter(a => a.kind === 'practice').length}</td><td>${issuedToday(today, c.id).total}</td></tr>`; }).join('') || '<tr><td colspan="7">まだいません</td></tr>'}</table></div>
      ${hw.done ? `<p class="note">宿題チェックは確定ずみ（OKの子に1ルト）。あとから来た子やまちがいは、チェックを変えるとすぐ反映されます（1ルトを入れる／取り消す）。</p>`
        : `<p><button class="primary" onclick="hwConfirm()">宿題チェックを確定する（OKの子に1ルト）</button> <span class="note">最初は全員OK。宿題ができていない子だけチェックを外してから押す。1日1回。</span></p>`}
      <label class="inline"><input type="checkbox" id="hol" ${holiday() ? 'checked' : ''}> 今日は学校の長い休みの日（1日2セット）</label>` + todaySummary(kids, today) + kankenBlock(kids, today);
  } else if (tTab === 'warn') {
    const since = Store.dayOf(new Date(Date.now() - 14 * 864e5));
    const rows = [];
    kids.forEach(c => {
      const h = Store.attemptsOf(c.id);
      h.filter(a => a.invalid && a.day >= since).forEach(a => rows.push([c, a.day, UNITS[a.unit].name, a.invalid, [a]]));
      Object.keys(UNITS).forEach(u => { const st = Rules.unitState(h, u); if (st.failStreak >= 2) rows.push([c, st.last.day, UNITS[u].name, `同じ勉強で${st.failStreak}回続けて合格ラインに届かない（つまずき）`, h.filter(a => a.unit === u && !a.invalid).slice(-st.failStreak)]); });
    });
    body = `<h3>注意（最近14日）</h3>
      <p class="note">声をかけるための一覧です。子どもの画面には出ません。</p>
      <table class="list kidc"><tr><th>子ども</th><th>日</th><th>勉強</th><th>内容</th></tr>${rows.map(([c, d, u, t, as]) => `<tr><td>${esc(c.name)}</td><td>${d.slice(5).replace('-', '/')}</td><td>${R(u)}</td>
        <td><span class="flag">！</span> ${esc(t)}</td></tr>
        <tr class="drow"><td colspan="4"><details class="detail"><summary>中身を見る</summary>${as.map((a, i) => attemptDetail(a, as.length > 1 ? `${i + 1}回目` : '')).join('')}</details></td></tr>`).join('') || '<tr><td colspan="4">ありません</td></tr>'}</table>
      <h3>苦手</h3>
      <p class="note">最近20問の正答率が80%未満の勉強です。「宿題にする」を押すと、その子のホームに出ます。期限は3日後です（下の表で変えられます）。</p>
      <table class="list kidc"><tr><th>子ども</th><th>勉強</th><th>正答率</th><th>宿題</th></tr>
      ${kids.flatMap(c => { const h = Store.attemptsOf(c.id), p = assignPending(c.id, h); return Rules.weakUnits(h).map(w => `<tr><td>${esc(c.name)}</td><td>${R(UNITS[w.unit].name)}</td><td>${pct(w.ok, w.n)}</td><td>${p.some(a => a.unit === w.unit) ? '宿題にした' : `<button onclick="assignUnit('${c.id}','${w.unit}')">宿題にする</button>`}</td></tr>
        <tr class="drow"><td colspan="4"><details class="detail"><summary>中身を見る（最近${w.n}問）</summary>${weakDetail(c.id, w.unit)}</details></td></tr>`); }).join('') || '<tr><td colspan="4">ありません</td></tr>'}</table>
      ${paceTable(kids)}
      ${assignTable(kids)}
      ${hardQuestions(kids)}`;
  } else if (tTab === 'child') {
    body = `<select id="kid">${kids.map(c => `<option value="${c.id}" ${c.id === tKid ? 'selected' : ''}>${esc(c.name)}（${c.grade}年）</option>`).join('')}</select> <button onclick="Transfer.showCopy($('#kid').value)">この子の記録をコピー</button> <button onclick="Transfer.showLoad(id => { tKid = id; showTeacher('child'); })">記録を読みこむ</button>
      <p class="jump">${[['hi', '日割り'], ['hw', '宿題'], ['road', '調整'], ['rep', '月の記録'], ['log', '1回ごとの記録']].map(([k, n]) => `<button class="mini" onclick="const e=document.getElementById('k-${k}');if(e)e.scrollIntoView()">${n}</button>`).join('')}</p><div id="rep"></div>`;
  } else if (tTab === 'plan') {
    body = planHTML();
  } else if (tTab === 'ml') {
    body = mlTeacherHTML();
  } else if (tTab === 'acct') {
    body = acctHTML(kids) + `
      <button onclick="if(confirm('架空のデータを作りなおします'))Store.reset().then(logout)">架空のデータを作りなおす</button>`;
  }
  app().innerHTML = `<header><span>先生の画面（${esc(me.name)}）</span><span>${testBack ? `<button onclick="testReturn()">${isGuest(Store.get().users.find(u => u.id === testBack)) ? 'こどもの画面へもどる' : 'テスト用の子どもの画面へ'}</button>` : ''}<button onclick="logout()">ログアウト</button></span></header>
    <nav>${tabs.map(([k, n]) => `<button class="${k === tTab ? 'on' : ''}" onclick="showTeacher('${k}')">${n}</button>`).join('')}</nav><main class="wide">${body}</main>`;
  if (tTab === 'ml') { mlTeacherBind(); bindCharts(); }
  if ($('#hol')) $('#hol').onchange = e => { Store.get().settings.holiday = e.target.checked; Store.save(); };
  if ($('#kid')) { const f = () => { tKid = $('#kid').value; $('#rep').innerHTML = `<div id="k-hi">${Hiwari.adminHTML($('#kid').value)}</div><div id="k-hw">${hwAdminHTML($('#kid').value)}</div><div id="k-road">${roadAdminHTML($('#kid').value)}</div><div id="k-rep">${reportHTML($('#kid').value, null)}</div>`; bindReport($('#kid').value); }; $('#kid').onchange = f; f(); }
}
const pct = (ok, n) => n ? `${Math.round(ok / n * 100)}%（${n}問中${ok}問）` : '0問';

// ================= 保護者のページ（見るだけ・ルトはのせない） =================
function showParent(childId) {
  const c = Store.get().users.find(u => u.id === childId), ks = me && me.role === 'parent' ? Store.kidsOf(me) : [];
  const pick = ks.length > 1 ? `<select onchange="parentKid=this.value;showParent(parentKid)">${ks.map(k => `<option value="${k.id}" ${k.id === childId ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select>` : '';   // きょうだい
  app().innerHTML = `<header><span>${esc(c.name)}さんの記録${pick}</span><span><button onclick="print()">印刷</button><button onclick="logout()">ログアウト</button></span></header>
    <main id="rep">${reportHTML(childId, null)}</main>`;
  bindReport(childId);
}
const monthOf = s => s.slice(0, 7);
// タイピングの記録（先生・保護者の画面）。やった月だけ出す
function typingBlock(childId, month, prev) {
  const all = (Store.get().typing || []).filter(r => r.child === childId);
  const inM = all.filter(r => monthOf(r.day) === month);
  if (!inM.length) return '';
  const best = (list, id) => list.filter(r => r.level === id).reduce((m, r) => Math.max(m, r.keys), 0);
  const rows = Typing.LEVELS.map(l => {
    const a = inM.filter(r => r.level === l.id); if (!a.length) return '';
    const b = best(a, l.id), p = best(all.filter(r => monthOf(r.day) === prev), l.id);
    const keys = a.reduce((s, r) => s + r.keys, 0), miss = a.reduce((s, r) => s + r.miss, 0);
    return `<tr><td>${l.label || 'レベル' + l.id}：${Furigana.render(l.name, 'none')}</td><td>${a.length}回</td><td><b>${b}</b>文字（${a[0].sec}秒）</td><td>${p ? `${p}文字` : '―'}</td><td>${keys + miss ? Math.round(keys / (keys + miss) * 100) : 0}%</td></tr>`;
  }).join('');
  return `<h3>タイピング</h3><table class="list"><tr><th>レベル</th><th>今月の回数</th><th>1回の最高　今月</th><th>最高　先月</th><th>正しく打てた割合</th></tr>${rows}</table>`;
}
function reportHTML(childId, month) {
  const all = Store.attemptsOf(childId);
  const months = [...new Set(all.map(a => monthOf(a.day)).concat(monthOf(Store.today())))].sort().reverse();
  month = month || months[0];
  const [y, m] = month.split('-').map(Number);
  const prev = `${m === 1 ? y - 1 : y}-${String(m === 1 ? 12 : m - 1).padStart(2, '0')}`;
  const inM = mm => all.filter(a => monthOf(a.day) === mm);
  const A = inM(month), P = inM(prev);
  const isNow = month === monthOf(Store.today());
  const lastDay = isNow ? Number(Store.today().slice(8)) : new Date(y, m, 0).getDate();
  const qsOf = (list, col) => list.filter(a => UNITS[a.unit].col === col).flatMap(a => a.questions);
  const qn = A.reduce((s, a) => s + a.questions.length, 0);
  const allCols = REPORT_COLUMNS.flatMap(g => g.cols);
  const weak = allCols.filter(col => { const q = qsOf(A, col); return q.length && q.filter(x => x.ok).length / q.length < 0.8; });
  const finished = Object.keys(UNITS).filter(u => !UNITS[u].extra && Rules.unitState(all.filter(a => monthOf(a.day) <= month), u).finished).length;
  const bar = (label, q, cls) => q.length
    ? `<div class="bar ${cls}"><span class="bl">${label}</span><span class="track"><span style="width:${q.filter(x => x.ok).length / q.length * 100}%"></span></span><span class="bv">${pct(q.filter(x => x.ok).length, q.length)}</span></div>`
    : `<div class="bar ${cls}"><span class="bl">${label}</span><span class="zero">この月は0問</span></div>`;
  // 単元の進み具合（その月の終わりまでの記録で見る。練習の回もふくむ）
  const upto = all.filter(a => monthOf(a.day) <= month);
  const ST = [['done', 'おわった'], ['pass', '合格'], ['try', 'とりくみ中'], ['none', 'まだ']];
  const stOf = u => { const s = Rules.unitState(upto, u.id); return s.finished ? 'done' : upto.some(a => a.unit === u.id && a.passed) ? 'pass' : s.tries ? 'try' : 'none'; };
  const prog = us => { const n = { done: 0, pass: 0, try: 0, none: 0 }; us.forEach(u => n[stOf(u)]++); return n; };
  // やっていない種類は表に出さない（2026年11月13日）。1回でもとりくんだ単元がある種類だけ
  const _on = {}, colOn = col => _on[col] ??= upto.some(a => UNITS[a.unit] && UNITS[a.unit].col === col);
  const progBar = (us) => {
    if (!us.length) return '<span class="zero">じゅんびちゅう</span>';
    const n = prog(us), started = us.length - n.none;
    return `<div class="pbar">${ST.filter(([k]) => k !== 'none').map(([k]) => n[k] ? `<span class="p-${k}" style="width:${n[k] / us.length * 100}%"></span>` : '').join('')}</div>
      <div class="pv"><b>${started}この勉強</b>にとりくんだ<br><small>${ST.filter(([k]) => k !== 'none').map(([k, l]) => `${l}${n[k]}`).join('・')}</small></div>
      <details class="detail"><summary>くわしく見る</summary><table class="check">${us.filter(u => stOf(u) !== 'none').map(u => { const s = stOf(u), h = upto.filter(a => a.unit === u.id);
        return `<tr><td>${Furigana.render(u.name, 'none')}</td><td class="st-${s}">${ST.find(([k]) => k === s)[1]}</td><td>${h.length ? `${h.length}回・最高${Math.max(...h.map(a => a.score))}/${h[0].total}` : ''}</td></tr>`; }).join('')}</table></details>`;
  };
  const rate = (q) => q.length ? `<div class="rbar"><span style="width:${q.filter(x => x.ok).length / q.length * 100}%"></span></div>${pct(q.filter(x => x.ok).length, q.length)}` : '<span class="zero">0問</span>';
  const allUnits = Object.values(UNITS).filter(u => !u.extra), tot = prog(allUnits);   // まとめテスト・苦手まとめは進み具合の単元の数に入れない
  // 総評：決まった形の文を、記録から自動で作る（AIは使わない。先生が書く必要もない）
  const review = (() => {
    const days = (Store.get().attendance[childId] || []).filter(d => monthOf(d) === month).length;
    if (!A.length) return [`この月は、まだEラーニングの記録がありません${days ? `（来た日：${days}日）` : ''}。`];
    const P2 = isNow ? P.filter(a => Number(a.day.slice(8)) <= lastDay) : P;   // 今の月は、先月の同じ日までとくらべる
    const qa = A.flatMap(a => a.questions), qp = P.flatMap(a => a.questions);
    const r = q => q.filter(x => x.ok).length / q.length;
    const out = [];
    const cmpN = P2.length ? (A.length > P2.length ? `先月の同じころ（${P2.length}回）より多く取りくめています。` : A.length < P2.length ? `先月の同じころ（${P2.length}回）より少しへっています。` : '先月の同じころと同じくらいです。') : '';
    out.push(`${days ? `${days}日来て、` : ''}${A.length}回（${qn}問）取りくみました。${isNow ? cmpN : ''}`);
    const ra = r(qa), diff = qp.length ? Math.round((ra - r(qp)) * 100) : null;
    out.push(`最初の答えの正答率は<b>${Math.round(ra * 100)}%</b>（${qa.length}問中${qa.filter(x => x.ok).length}問）${diff === null ? 'です。' : diff >= 3 ? `で、先月（${Math.round(r(qp) * 100)}%）より上がりました。` : diff <= -3 ? `で、先月（${Math.round(r(qp) * 100)}%）より少し下がりました。` : `で、先月（${Math.round(r(qp) * 100)}%）と同じくらいです。`}`);
    const colR = allCols.map(col => { const q = qsOf(A, col); return [col, q.length, q.length ? r(q) : 0]; }).filter(x => x[1] >= 10);
    const good = colR.filter(x => x[2] >= 0.9).sort((a, b) => b[2] - a[2]);
    if (good.length) out.push(`<b>${good.map(x => `${x[0]}（${Math.round(x[2] * 100)}%）`).join('、')}</b>がよくできています。`);
    if (weak.length) out.push(`${weak.map(c => `<b>${c}</b>（${Math.round(r(qsOf(A, c)) * 100)}%）`).join('、')}は、もう少し練習するとよさそうです。`);
    const before = all.filter(a => monthOf(a.day) < month);
    const newDone = allUnits.filter(u => stOf(u) === 'done' && !Rules.unitState(before, u.id).finished);
    const newStart = allUnits.filter(u => A.some(a => a.unit === u.id) && !before.some(a => a.unit === u.id));
    if (newStart.length) out.push(`はじめての勉強に${newStart.length}つ取りくみました（${newStart.map(u => Furigana.render(u.name, 'none')).join('、')}）。`);
    if (newDone.length) out.push(`${newDone.length}つの勉強が「おわった」になりました（${newDone.map(u => Furigana.render(u.name, 'none')).join('、')}）。`);
    const tryU = allUnits.filter(u => stOf(u) === 'try');
    if (tryU.length) out.push(`まだ合格していない勉強：${tryU.map(u => Furigana.render(u.name, 'none')).join('、')}。`);
    return out;
  })();
  // 家でやるのがおすすめの単元（3つまで）：まだ合格していない単元 → 最近の正答率が低い単元の順。最近まちがえた問題もそえる
  const HOME = { max: 3, recent: 20, rate: 0.8, qs: 5 };   // 目安は仮
  const homeRec = (() => {
    const list = [];
    allUnits.forEach(u => {
      const h = upto.filter(a => a.unit === u.id); if (!h.length) return;
      const qs = h.flatMap(a => a.questions).slice(-HOME.recent), rr = qs.filter(x => x.ok).length / qs.length;
      const st = stOf(u);
      if (st === 'try') list.push([u, 0, `まだ合格していない（最近の正答率${Math.round(rr * 100)}%）`, qs]);
      else if (rr < HOME.rate) list.push([u, 1 + rr, `最近の正答率が${Math.round(rr * 100)}%（最近${qs.length}問）`, qs]);
    });
    return list.sort((a, b) => a[1] - b[1]).slice(0, HOME.max).map(([u, , why, qs]) => {
      const seen = new Set(), ng = qs.filter(q => !q.ok).reverse().filter(q => !seen.has(q.text) && seen.add(q.text)).slice(0, HOME.qs);
      return `<li><b>${Furigana.render(u.name, 'none')}</b>（${u.col}）　<small class="note">${why}</small>
        ${ng.length ? `<details class="detail"><summary>最近まちがえた問題（${ng.length}問）</summary><table class="check">${ng.map(q => `<tr><td>${Furigana.render(noBtn(q.text), 'none')}</td><td>正しい答え：${ansQ(u.id, q.correct, q)}</td></tr>`).join('')}</table></details>` : ''}</li>`;
    });
  })();
  // 苦手がなくても、予定よりおくれているときはつぎの勉強を出す（上で「おくれ」、下で「よくできています」と言わないように。v=700）
  const pc = isNow && !homeRec.length ? paceOf(childId) : null, kidU = Store.get().users.find(u => u.id === childId);
  const nextUp = pc && pc.diff < 0 && Hiwari.active(kidU) ? Hiwari.rows(Hiwari.state(childId)).filter(r => !r.a).map(r => r.unit) : [];
  const recs = A.slice().reverse(), REC = 5, recTable = l => `<table class="list recs"><tr><th>日時</th><th>勉強</th><th>点数</th></tr>${l.map(a => `<tr><td>${a.at.slice(5, 16).replace('T', ' ').replace('-', '/')}</td><td>${Furigana.render(UNITS[a.unit].name, 'none')}</td><td>${a.score}/${a.total}</td></tr>
      <tr class="drow"><td colspan="3"><details class="detail"><summary>${a.questions.length}問を見る</summary><div class="tscroll"><table class="check">${a.questions.map((q, k) => `<tr><td>${k + 1}</td><td>${Furigana.render(noBtn(q.text), 'none')}</td><td>最初の答え：${ansQ(a.unit, q.first, q)}</td><td>正しい答え：${ansQ(a.unit, q.correct, q)}</td><td>${q.ok ? '○' : '×'}</td><td>${q.ok ? '' : q.fixed ? '直した' : '直していない'}</td></tr>`).join('')}</table></div></details></td></tr>`).join('') || '<tr><td colspan="3">この月の記録はありません</td></tr>'}</table>`;
  return `
    <label>月：<select id="mon">${months.map(x => `<option ${x === month ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <h2>${y}年${m}月1日〜${m}月${lastDay}日${isNow ? `（今日まで）` : ``}</h2>
    ${weekBlock(childId)}
    ${paceBlock(childId)}
    <div class="summary review"><h3>${m}月の総評</h3><ul>${review.map(s => `<li>${s}</li>`).join('')}</ul><p class="note">記録から自動で作った文です。</p></div>
    <div class="summary home"><h3>家でやるのがおすすめの勉強</h3>
      ${homeRec.length ? `<ul>${homeRec.join('')}</ul><p class="note">まだ合格していない勉強と、最近の正答率が80%未満の勉強から、3つまで。「最近まちがえた問題」をいっしょに見てあげてください。</p>` : nextUp.length ? `<p>苦手な勉強はありません。先へ進むなら、つぎの勉強です。</p><ul>${nextUp.map(u => `<li><b>${Furigana.render(UNITS[u].name, 'none')}</b></li>`).join('')}</ul>` : `<p>今は、とくにありません。${pc && pc.diff >= 0 ? 'よくできています。' : ''}</p>`}</div>
    ${typingBlock(childId, month, prev)}
    ${me && me.role !== 'parent' && window.htmlWorksBlock ? htmlWorksBlock(childId, month) : ''}
    <ul class="sum">
      <li>やった回数：${A.length}回、問題数：${qn}問</li>
      <li>正答率80%未満の種類：${weak.join('、') || 'なし'}</li>
      <li>これまでにとりくんだ勉強：${allUnits.length - tot.none}こ（${ST.filter(([k]) => k !== 'none').map(([k, l]) => `${l}${tot[k]}`).join('・')}）</li>
    </ul>
    <details class="detail"><summary>表の見方</summary><p class="legend"><span class="sw p-done"></span>おわった（満点のあと、もう1回やった）　<span class="sw p-pass"></span>合格　<span class="sw p-try"></span>とりくみ中（まだ合格していない）　白＝まだ。正答率は、最初の答えで数えます。</p></details>
    ${REPORT_COLUMNS.map(g => !g.cols.some(colOn) ? '' : `<h3>${g.subject}${g.note ? `<small>（${g.note}）</small>` : ''}</h3>
      <div class="tscroll"><table class="list prog"><tr><th>種類</th><th>進み具合（${isNow ? '今日' : `${m}月の終わり`}まで）</th><th>正答率　今月</th><th>正答率　先月</th></tr>
      ${g.cols.filter(colOn).map(col => `<tr><td>${col}</td><td>${progBar(allUnits.filter(u => u.col === col))}</td><td>${rate(qsOf(A, col))}</td><td class="prev">${rate(qsOf(P, col))}</td></tr>`).join('')}</table></div>`).join('')}
    ${allCols.some(c => !colOn(c)) ? `<p class="note">まだとりくんでいない種類（${allCols.filter(c => !colOn(c)).length}）は、表に出していません。</p>` : ''}
    <h3 id="k-log">1回ごとの記録</h3>
    ${recTable(recs.slice(0, REC))}
    ${recs.length > REC ? `<details class="detail morerec"><summary>のこりの${recs.length - REC}回を見る</summary>${recTable(recs.slice(REC))}</details>` : ''}`;
}
// 印刷：たたんで ある「のこりの 回」も 出す
let prOpen = [];
addEventListener('beforeprint', () => { const add = [...document.querySelectorAll('.morerec:not([open])')]; prOpen.push(...add); add.forEach(d => { d.open = true; }); });
addEventListener('afterprint', () => { prOpen.forEach(d => { d.open = false; }); prOpen = []; });
function bindReport(childId) { const s = $('#mon'); if (s) s.onchange = () => { ($('#k-rep') || $('#rep')).innerHTML = reportHTML(childId, s.value); bindReport(childId); }; }

// ---- 先生の画面：アカウント（マネーラボ仕様書 2章・8-2。Eラーニングとマネーラボで共通） ----
let acctMsg = '';
const ymdS = s => s.replace(/-/g, '/');
function endOfMonth() { const d = new Date(); return Store.dayOf(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
function gradDay() { const d = new Date(); return `${d.getMonth() >= 3 ? d.getFullYear() + 1 : d.getFullYear()}-03-31`; }
function acctHTML(kids) {
  const st = c => c.closed ? `${c.closed.kind}：${ymdS(c.closed.at)}まで` : c.locked ? 'ロック中' : c.fails ? `${c.fails}回まちがい` : '';
  const hid = Store.hidden();
  return `<h3>口座の開設（入会のとき）</h3>
    <p class="note">ユーザー名（番号）と初期パスワード（数字4けた・仮）を自動で作ります。保護者のアカウントもいっしょにできます。Eラーニングとマネーラボで同じアカウントです。<b>試作品では架空の名前だけを入れてください。</b></p>
    <p>名前 <input id="nname" placeholder="例：架空 たろう" style="width:12em"> 学年 <select id="ngrade">${[1, 2, 3, 4, 5, 6].map(g => `<option>${g}</option>`).join('')}</select>
      スタート <select id="nstart"><option value="0">その学年のスタート（ふつう）</option>${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}">${g}年のスタート${g === 1 ? '（ぜんぶはじめから）' : ''}</option>`).join('')}</select>
      きょうだい <span class="sug"><input id="nsib" placeholder="きょうだいの名前（いなければ空）" style="width:14em" autocomplete="off" oninput="sibSuggest()" onfocus="sibSuggest()"><div id="sibList"></div></span>
      <button class="primary" onclick="acctOpen()">開設する</button></p>
    <p class="note">きょうだいがいるときは、もう入っているきょうだいの名前を打つと、下に候補が出ます。えらぶと、その保護者のアカウントできょうだい全員を見られます（保護者のアカウントは増えません）。</p>
    ${acctMsg}
    <p><label><input type="checkbox" ${Store.get().settings.mustChange ? 'checked' : ''} onchange="Store.get().settings.mustChange=this.checked;Store.save()"> はじめてのログイン（とリセットのあと）に、本人がパスワードを変える（仮）</label></p>
    <h3>進級（4月）</h3>
    <p><button onclick="if(confirm('退会・卒業していない子の学年を1つ上げます（6年生はそのまま）'))acctMsg='<p class=msg>'+Store.promoteAll()+'人の学年を上げました</p>',showTeacher('acct')">全員の学年を1つ上げる</button>
      <span class="note">最後に押した日：${Store.get().lastPromote ? ymdS(Store.get().lastPromote) : 'まだ'}。1人ずつ直すときは、下の一覧の学年を変えてください。</span></p>
    <h3>アカウントの一覧</h3>
    <p class="note">パスワードのリセット（試作品：新しいパスワードは1234）・ロックの解除。退会・卒業・スポットに移るは、その日まで使えます（退会・スポット：その月の最後に来る日まで交換できる）。スポット会員はルトなし（2026年11月13日に決定）。その日を過ぎると、Eラーニング・マネーラボ・保護者のページが止まり、残高はなくなります。</p>
    <table class="list"><tr><th>子ども</th><th>ユーザー名</th><th>状態</th><th></th></tr>
    ${kids.map(c => `<tr><td>${esc(c.name)} <button onclick="acctRename('${c.id}')">名前を直す</button><br>
      <select onchange="Store.setGrade('${c.id}',+this.value);showTeacher('acct')">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}" ${g === c.grade ? 'selected' : ''}>${g}年</option>`).join('')}</select></td><td>${c.username}</td><td>${st(c)}</td><td>
      <button onclick="Store.resetPassword('${c.id}','1234').then(()=>showTeacher())">リセット</button>
      ${c.closed ? `<button onclick="if(confirm('${c.closed.kind}を取り消します'))Store.reopen('${c.id}'),showTeacher()">${c.closed.kind}の取り消し</button>${c.closed.kind === '卒業' ? ` <button onclick="acctCert('${c.id}')">修了証の文</button>` : ''}`
        : `<input type="date" id="cd_${c.id}" value="${c.grade === 6 ? gradDay() : endOfMonth()}">
      <button onclick="acctClose('${c.id}','退会')">退会</button> <button onclick="acctClose('${c.id}','スポット移行')">スポットに移る</button>${c.grade === 6 ? ` <button onclick="acctClose('${c.id}','卒業')">卒業</button>` : ''}`}</td></tr>`).join('')}</table>
    <div id="cert"></div>
    <h3>保護者のアカウント</h3>
    <table class="list"><tr><th>保護者</th><th>ユーザー名</th><th>見られる子ども</th><th>状態</th><th></th></tr>
    ${Store.parents().map(p => `<tr><td>${esc(p.name)}</td><td>${p.username}</td><td>${Store.kidsOf(p).map(k => esc(k.name)).join('、')}</td><td>${p.locked ? 'ロック中' : p.fails ? `${p.fails}回まちがい` : ''}</td>
      <td><button onclick="Store.resetPassword('${p.id}','1234').then(()=>showTeacher('acct'))">リセット</button></td></tr>`).join('')}</table>
    <h3>先生のアカウント</h3>
    <p>名前 <input id="tname" placeholder="例：先生C" style="width:10em"> <button onclick="acctTeacher()">先生を追加する</button></p>
    <table class="list"><tr><th>先生</th><th>ユーザー名</th><th>状態</th><th></th></tr>
    ${Store.teachers().map(t => `<tr><td>${esc(t.name)}</td><td>${t.username}</td><td>${t.locked ? 'ロック中' : t.fails ? `${t.fails}回まちがい` : ''}</td>
      <td>${t.id === me.id ? '（いま使っている）' : `<button onclick="Store.resetPassword('${t.id}','1234').then(()=>showTeacher('acct'))">リセット</button>`}</td></tr>`).join('')}</table>
    <p class="note">試作品では、リセットしたパスワードは1234。先生のアカウントを消す・管理者と先生を分けるのは未決。</p>
    <details><summary>かくして保管している記録（管理者だけ）：${hid.length}人</summary>
      <p class="note">退会・卒業の日から半年は、ここにだけ出します（先生の一覧や保護者のページには出ません）。半年たったら、記録を本当に消します（ルトの記録・Eラーニングの記録・マネーラボの株や交換も）。</p>
      <table class="list"><tr><th>子ども</th><th>ユーザー名</th><th>退会・卒業</th><th>本当に消す日</th><th></th></tr>
      ${hid.map(c => `<tr><td>${esc(c.name)}</td><td>${c.username}</td><td>${c.closed.kind}（${ymdS(c.closed.at)}）</td><td>${ymdS(Store.purgeDay(c))}</td>
        <td><button onclick="if(confirm('元にもどします'))Store.reopen('${c.id}'),showTeacher()">元にもどす</button></td></tr>`).join('') || '<tr><td colspan="5">ありません</td></tr>'}</table></details>`;
}
// きょうだい：名前を打つと、もう入っている子の候補を下に出す。えらんだ子の保護者のアカウントに つなぐ
let sibPick = null;
const sibKey = s => s.replace(/[\s　]/g, '');
function sibSuggest() {
  const box = $('#sibList'), v = sibKey($('#nsib').value); sibPick = null;
  if (!box) return;
  const hit = v ? Store.children().filter(c => sibKey(c.name).includes(v)).slice(0, 8) : [];
  box.innerHTML = hit.map(c => `<button type="button" onmousedown="event.preventDefault()" onclick="sibChoose('${c.id}')">${esc(c.name)}（${c.grade}年・${c.username}）</button>`).join('') || (v ? '<span class="note">その名前の子はいません</span>' : '');
}
function sibChoose(id) {
  const c = Store.get().users.find(u => u.id === id), p = Store.parents().find(x => Store.kidsOf(x).some(k => k.id === id));
  sibPick = id; $('#nsib').value = c.name;
  $('#sibList').innerHTML = `<span class="note">→ ${esc(c.name)}の保護者（${p ? p.username : '？'}）のアカウントで見られるようにします</span>`;
}
async function acctOpen() {
  const name = $('#nname').value.trim(), grade = +$('#ngrade').value, sib = $('#nsib').value.trim(), startG = +$('#nstart').value || grade;
  if (!name) { acctMsg = '<p class="msg">名前を入れてください</p>'; return showTeacher(); }
  let par = '';
  if (sib) {
    const same = Store.children().filter(c => sibKey(c.name) === sibKey(sib)), id = sibPick || (same.length === 1 ? same[0].id : null);
    const p = id && Store.parents().find(x => Store.kidsOf(x).some(k => k.id === id));
    if (!p) { acctMsg = '<p class="msg">きょうだいは、名前を打って下に出る候補からえらんでください（いなければ空にする）</p>'; return showTeacher(); }
    par = p.username;
  }
  sibPick = null;
  const r = await Store.openAccount(name, grade, par);
  if (r.error) { acctMsg = `<p class="msg">${r.error}</p>`; return showTeacher(); }
  // すすみぐあいはその学年のスタートから（2026年11月13日）。あとで「子どもごと」→「すすみぐあいの調整」で変えられる
  const nk = Store.get().users.find(u => u.username === r.username); if (nk) applyStart(nk.id, startG, me.id);
  acctMsg = `<div class="msg"><p><b>${esc(name)}（${grade}年）の口座を作りました。</b>すすみぐあいは「${startG}年のスタート」から。この画面を閉じると、パスワードはもう出ません。紙に書いて手わたしてください。</p>
    <table class="list"><tr><th></th><th>ユーザー名</th><th>初期パスワード</th></tr><tr><td>子ども</td><td>${r.username}</td><td>${r.pw}</td></tr><tr><td>保護者</td><td>${r.parent}</td><td>${r.ppw || '（きょうだいと同じ。いまのパスワードのまま）'}</td></tr></table></div>`;
  showTeacher(); acctMsg = '';
}
async function acctTeacher() {
  const name = $('#tname').value.trim(); if (!name) { acctMsg = '<p class="msg">名前を入れてください</p>'; return showTeacher(); }
  const r = await Store.openTeacher(name);
  acctMsg = `<div class="msg"><p><b>${esc(name)}を追加しました。</b>ユーザー名<b>${r.username}</b>　初期パスワード<b>${r.pw}</b>（この画面を閉じると、もう出ません）</p></div>`;
  showTeacher(); acctMsg = '';
}
function acctRename(id) {
  const c = Store.get().users.find(u => u.id === id), n = prompt('新しい名前（試作品では架空の名前）', c.name);
  if (n && n.trim()) { Store.rename(id, n.trim()); showTeacher(); }
}
function acctClose(id, kind) {
  const c = Store.get().users.find(u => u.id === id), at = $('#cd_' + id).value;
  if (!at) return alert('日にちを入れてください');
  // 2段階：①のこっているルトを見て「確認した」をおす → ②「退会（卒業）にする」がおせるようになる
  const a = MoneyLab.assets(id), wait = MoneyLab.exchanges().filter(e => e.child === id && e.status !== '渡した' && e.status !== 'キャンセル').length;
  closeReq = { id, kind, at };
  $('#cert').innerHTML = `<div class="msg closebox"><p><b>${esc(c.name)}を${ymdS(at)}で${kind}にします。</b></p>
    <table class="list" style="max-width:520px"><tr><th>のこっているルト</th><th></th></tr>
      <tr><td>普通預金</td><td>${n0(a.savings + a.reserved)}ルト</td></tr><tr><td>定期預金</td><td>${n0(a.time)}ルト</td></tr><tr><td>株（ETF・セクター株）</td><td>${n0(a.stocks)}ルト</td></tr>
      <tr><td><b>総資産</b></td><td><b>${n0(a.total)}ルト</b></td></tr></table>
    <p>${ymdS(at)}を過ぎると、アカウントが止まり、<b>このルトはなくなります</b>${kind === '卒業' ? '（修了証に「総資産○○ルト」と書く）' : ''}。${kind === 'スポット移行' ? '<b>スポット会員にはルトがありません</b>（Eラーニング・マネーラボは使わない）。レギュラーにもどるときは、新しく口座を作って0ルトから。' : ''}${wait ? `<b>まだ渡していない物品が${wait}件あります。</b>` : ''}その日までは、交換できます。</p>
    <p><button onclick="this.disabled=true;document.getElementById('close2').disabled=false">① のこりのルトを確認した</button>
      <button id="close2" class="primary" disabled onclick="acctCloseDo()">② ${kind}にする</button>
      <button onclick="closeReq=null;document.getElementById('cert').innerHTML=''">やめる</button></p></div>`;
  $('#cert').scrollIntoView({ block: 'center' });
}
let closeReq = null;
function acctCloseDo() { if (!closeReq) return; Store.closeAccount(closeReq.id, closeReq.kind, closeReq.at); closeReq = null; showTeacher(); }
// 修了証に書く文（仕様書 2章：残りは修了証に「総資産○○ルト」と記載）。卒業の日に出す
function acctCert(id) {
  const c = Store.get().users.find(u => u.id === id), a = MoneyLab.assets(id);
  $('#cert').innerHTML = `<div class="msg"><p><b>修了証に書く文（${ymdS(Store.today())}の数字）</b></p><p>${esc(c.name)}さん　ROOTマネーラボ　総資産${Math.round(a.total).toLocaleString()}ルト</p>
    <p class="note">株の値段で変わるので、卒業の日に出してください。紙の明細は出しません（修了証だけ）。</p></div>`;
}
// ほかのタブでデータが変わったとき：いま見ている画面を新しい数字で出しなおす（問題をといている途中はそのまま）
window.onStoreChanged = () => {
  if (!me) return;
  me = Store.get().users.find(u => u.id === me.id) || me;
  if (me.role === 'teacher') return showTeacher();
  if (me.role === 'parent') return route();
  if (document.querySelector('main.ml')) { if (!(mlT && mlT.step === 2)) showAccount(); }
  else if (document.querySelector('.units') && !document.querySelector('.q')) showTop();
  else { const r = document.querySelector('header .ruto b'); if (r) r.textContent = Store.balance(me.id); }
};

// ================= はじめ =================
// 全部のファイル（マネーラボの部品も）を読みこんでから始める
window.addEventListener('DOMContentLoaded', () => Store.init().then(() => {
  MoneyLab.state();   // マネーラボのデータがまだなければ、ここで作って保存する
  const id = sessionStorage.getItem('me');
  me = id ? Store.get().users.find(u => u.id === id) : null;
  if (me && Store.stopped(me)) { me = null; sessionStorage.removeItem('me'); }   // 退会・卒業で止まったアカウントは入れない
  touch(); route(); PhoneView.start();
}));
