// まとめテストと苦手まとめ（仕様書：級やシリーズごとに置く）。全部の単元を読みこんだあとに、シリーズごとに2つ足す。
// まとめテスト：そのシリーズの全部の単元から10問。漢検は 漢検の 出題分野を 参考に した 形（分野ごとの 大問・点数。下の KEXAM）。
// 苦手まとめ：その子が最近まちがえた問題と、苦手な単元（Rules.weakUnits）から10問。子どもごとに中身が変わる。ルトの決まりは普通の単元と同じ（仮）。
const Review = (() => {
  const RECENT = 30;   // 最近の何回から、まちがえた問題を探すか（仮）
  const stem = t => t.split('<br><span class="ch">')[0];   // えらぶ問題は番号の順がかわるので、問いの部分でくらべる
  const realUnits = sid => SUBJECTS.flatMap(s => s.series).find(s => s.id === sid).units.filter(u => !UNITS[u].extra);
  // 2026年12月3日（Codexの 点検 第22回）：まとめの 問題に 元の 単元（src）を つける。まとめで まちがえた 問題も 苦手まとめに 入る
  const mk = u => UNITS[u].make(new Set()).map(q => ({ ...q, src: q.src || u }));
  const fill = (qs, more, n = 10) => { const seen = new Set(qs.map(q => stem(q.text))); more.forEach(q => { if (qs.length < n && !seen.has(stem(q.text))) { qs.push(q); seen.add(stem(q.text)); } }); return qs; };

  // まだ直っていない、まちがえた問題：{問いの文 → 単元}
  function wrongOf(sid, history) {
    const us = new Set(realUnits(sid)), mine = new Set([...us, `weak-${sid}`, `all-${sid}`]), out = new Map();
    // まとめの回で正解したら「直った」にする。まとめの回のまちがいは、問題に のこした 元の 単元（src）で 足す
    history.filter(a => mine.has(a.unit) && !a.invalid).slice(-RECENT).forEach(a => a.questions.forEach(q => { const t = stem(q.text); if (q.ok) out.delete(t); else if (us.has(a.unit)) out.set(t, a.unit); else if (q.src && us.has(q.src)) out.set(t, q.src); }));
    return out;
  }
  const weakOf = (sid, history) => { const us = new Set(realUnits(sid)); return Rules.weakUnits(history).filter(w => us.has(w.unit)).map(w => w.unit); };
  // 苦手まとめを出せるか：苦手な単元があるか、まちがえた問題が3問以上（3問は仮）
  const ready = (sid, history) => weakOf(sid, history).length > 0 || wrongOf(sid, history).size >= 3;

  function makeWeak(sid) {
    const hist = Store.attemptsOf(me.id), wrong = wrongOf(sid, hist), weak = weakOf(sid, hist), qs = [];
    // 問題の数が決まっている単元（漢検など）は、まちがえた問題そのものをもう一度出す
    [...new Set(wrong.values())].filter(u => UNITS[u].subject === 'kanken').slice(0, 6).forEach(u => {
      for (let i = 0; i < 12 && qs.length < 10; i++) fill(qs, mk(u).filter(q => wrong.has(stem(q.text)) && wrong.get(stem(q.text)) === u));
    });
    // のこりは、苦手な単元 → まちがえたことのある単元 の順に、新しい問題で
    const from = [...new Set([...weak, ...wrong.values()])];
    for (let i = 0; i < 8 && qs.length < 10 && from.length; i++) fill(qs, mk(from[i % from.length]).slice(0, Math.max(3, Math.ceil(10 / from.length))));
    const all = realUnits(sid);
    for (let i = 0; qs.length < 10 && i < 12; i++) fill(qs, mk(all[i % all.length]));
    return shuffle(qs).slice(0, 10);
  }
  // 2026年12月3日（Codexの 点検 第22回・ユーザー OK）：まとめテストは その子の 学年までの 単元から。半分（10単元の 枠の うち 5）は その学年の 単元。
  // 枠は 単元ごとに 1つなので、えらばれた 単元は かならず 出る。その学年の 単元が 少ない ときは 同じ 単元を くり返し 入れて 半分に する（問題は ちがう ものが 出る）
  function allUnits(sid) {
    const g = (typeof me !== 'undefined' && me && me.grade) || 99, gr = u => { try { return unitGrade(u); } catch (e) { return 1; } };
    let pool = realUnits(sid).filter(u => gr(u) <= g); if (!pool.length) pool = realUnits(sid);
    const mine = shuffle(pool.filter(u => gr(u) === g)), rest = shuffle(pool.filter(u => gr(u) !== g));
    if (!mine.length) return rest.slice(0, 10);
    const k = Math.max(5, 10 - rest.length), own = [];
    for (let i = 0; own.length < k; i++) own.push(mine[i % mine.length]);
    return [...own, ...rest.slice(0, 10 - own.length)];
  }
  function makeAll(sid, n = 10) {
    const units = allUnits(sid);
    for (let t = 0; ; t++) {
      const sets = units.map(u => shuffle(mk(u))), qs = [];
      for (let i = 0; qs.length < n && i < 10; i++) sets.forEach(s => { if (s[i]) fill(qs, [s[i]], n); });
      const c = {}; qs.forEach(q => { const k = q.answer.join('/'); c[k] = (c[k] || 0) + 1; });
      if (t >= 8 || Math.max(...Object.values(c)) <= Math.ceil(n * 0.6)) return shuffle(qs).slice(0, n);
    }
  }
  // 理科・社会の カテゴリーの まとめは 20問・合格で 5ルト（2026年11月13日。rules.js の bigAllRuto）
  const BIG = new Set(['x1', 'sci']);

  // 漢検の まとめテストは 本物の 漢検の 形（2026年11月13日 社長回答 1-6 B）。
  // 出る分野・満点（10〜8級 150点、7級から 200点）・合格ライン（10〜8級 8割、7〜3級 7割）は 漢検協会「各級の概要」
  //   https://www.kanken.or.jp/kanken/grades/overview/ による。
  // 分野ごとの 問題数・1問の点数は 公式ページに 出ていないので ROOT の 仮（過去問からは 写していない）。
  // 4級・3級は 書き取りの 単元が まだ ないので 入れていない。9級・10級は 公式の 分野に 部首が ないので 入れていない。
  // ［大問の名前, 単元の名前（ふりがなを とったもの）, 問題数, 1問の点数］
  const KR = /^読み/, KW = /^書き/, KK = /^画数/, KH = /^筆順/, KB = /^部首/, OK = /^送り仮名/, TR = /^(対|類)義語/, DO = /^同(音|訓)異字/;
  const KEXAM = {
    k10: [['読み', KR, 30, 2], ['書き取り', KW, 20, 3], ['画数', KK, 5, 2], ['筆順', KH, 10, 2]],
    k8: [['読み', KR, 20, 2], ['書き取り', KW, 25, 2], ['部首', KB, 5, 2], ['画数', KK, 5, 2], ['筆順', KH, 5, 2], ['送り仮名', OK, 5, 2], ['対義語', /^対義語/, 5, 2], ['同じ漢字の読み', /^同じ 漢字の 読み/, 5, 2]],
    k7: [['読み', KR, 30, 2], ['書き取り', KW, 35, 2], ['部首', KB, 5, 2], ['画数', KK, 5, 2], ['筆順', KH, 5, 2], ['送り仮名', OK, 5, 2], ['対義語', /^対義語/, 5, 2], ['同音異字', /^同音異字/, 5, 2], ['三字熟語', /^三字熟語/, 5, 2]],
    k6: [['読み', KR, 20, 2], ['書き取り', KW, 20, 2], ['部首', KB, 5, 2], ['画数', KK, 5, 2], ['筆順', KH, 5, 2], ['送り仮名', OK, 5, 2], ['対義語・類義語', TR, 10, 2], ['同音・同訓異字', DO, 10, 2], ['三字熟語', /^三字熟語/, 10, 2], ['熟語の構成', /^熟語の 構成/, 10, 2]],
    k5: [['読み', KR, 20, 2], ['書き取り', KW, 20, 2], ['部首', KB, 5, 2], ['画数', KK, 5, 2], ['筆順', KH, 5, 2], ['送り仮名', OK, 5, 2], ['対義語・類義語', TR, 10, 2], ['同音・同訓異字', DO, 10, 2], ['誤字訂正', /^誤字訂正/, 5, 2], ['四字熟語', /^四字熟語/, 10, 2], ['熟語の構成', /^熟語の 構成/, 5, 2]],
    k4: [['読み', KR, 30, 2], ['部首', KB, 10, 2], ['送り仮名', OK, 10, 2], ['対義語・類義語', TR, 10, 2], ['同音・同訓異字', DO, 10, 2], ['誤字訂正', /^誤字訂正/, 5, 2], ['四字熟語', /^四字熟語/, 15, 2], ['熟語の構成', /^熟語の 構成/, 10, 2]],
  };
  KEXAM.k9 = KEXAM.k10; KEXAM.k3 = KEXAM.k4; KEXAM.k2p = KEXAM.k4; KEXAM.k2 = KEXAM.k4;   // 準2級（2026年11月17日）：大問と 問題数は 3・4級と 同じ 形に した（仮。書き取りは 画面で 書かないので ない）
  // 英検5級の 形（2026年11月15日。content_eigo.js）：リーディングの 大問と 問題数は 英検協会「5級の試験内容」による。1問 1点・合格 8割は ROOT の 仮（本物は CSEスコア）。リスニングは なし
  KEXAM.x3k5 = [['{短文|たんぶん}の {語句|ごく}', /^短文/, 15, 1], ['{会話文|かいわぶん}の {文|ぶん}', /^会話文/, 5, 1], ['ならべかえ', /^ならべかえ/, 5, 1]];
  // 英検4級の 形（content_eigo2.js）：リーディング 35問（協会「4級の試験内容」）。長文は 同じ 文章の 問題が つづくように まぜない（単元の keep）
  KEXAM.x3k4 = [['{短文|たんぶん}の {語句|ごく}', /^短文/, 15, 1], ['{会話文|かいわぶん}の {文|ぶん}', /^会話文/, 5, 1], ['ならべかえ', /^ならべかえ/, 5, 1], ['{長文|ちょうぶん}', /^長文/, 10, 1]];
  // 英検3級の 形（content_eigo3.js）：リーディング 30問（協会「3級の試験内容」）。ライティング 2問は 入れていない
  KEXAM.x3k3 = [['{短文|たんぶん}の {語句|ごく}', /^短文/, 15, 1], ['{会話文|かいわぶん}の {文|ぶん}', /^会話文/, 5, 1], ['{長文|ちょうぶん}', /^長文/, 10, 1]];
  // 英検準2級・2級の 形（content_eigo10.js。2026年11月17日）：リーディング 準2級 29問・2級 31問（協会「準2級の試験内容」「2級の試験内容」）。長文は 語句空所補充と 内容一致を 1つの 単元に まとめた
  KEXAM.x3kp2 = [['{短文|たんぶん}の {語句|ごく}', /^短文/, 15, 1], ['{会話文|かいわぶん}の {文|ぶん}', /^会話文/, 5, 1], ['{長文|ちょうぶん}', /^長文/, 9, 1]];
  KEXAM.x3kg2 = [['{短文|たんぶん}の {語句|ごく}', /^短文/, 17, 1], ['{長文|ちょうぶん}', /^長文/, 14, 1]];
  const EIKEN = { x3k5: '{英検|えいけん}5{級|きゅう}', x3k4: '{英検|えいけん}4{級|きゅう}', x3k3: '{英検|えいけん}3{級|きゅう}', x3kp2: '{英検|えいけん}{準|じゅん}2{級|きゅう}', x3kg2: '{英検|えいけん}2{級|きゅう}' };
  const FG = { '読み': '{読|よ}み', '書き取り': '{書|か}き{取|と}り', '画数': '{画数|かくすう}', '筆順': '{筆順|ひつじゅん}', '部首': '{部首|ぶしゅ}', '送り仮名': '{送|おく}り{仮名|がな}', '対義語': '{対義語|たいぎご}',
    '同じ漢字の読み': '{同|おな}じ {漢字|かんじ}の {読|よ}み', '同音異字': '{同音異字|どうおんいじ}', '三字熟語': '{三字熟語|さんじじゅくご}', '対義語・類義語': '{対義語|たいぎご}・{類義語|るいぎご}',
    '同音・同訓異字': '{同音|どうおん}・{同訓異字|どうくんいじ}', '熟語の構成': '{熟語|じゅくご}の {構成|こうせい}', '誤字訂正': '{誤字訂正|ごじていせい}', '四字熟語': '{四字熟語|よじじゅくご}' };
  Object.values(KEXAM).forEach(l => l.forEach(x => { if (!x.fg) x[0] = FG[x[0]] || x[0]; x.fg = 1; }));
  const plain = n => n.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
  const examMax = sid => KEXAM[sid].reduce((s, [, , n, p]) => s + n * p, 0);
  // 2026年12月3日（Codexの 点検 第20回）：漢検は その級までに 習う 漢字が 対象（9級＝1・2年の 字）。
  // 9〜5級の「読み」は、前の 級の 読みの 単元からも 4割 出す（4割は ROOTの 仮）
  const KLV = ['k10', 'k9', 'k8', 'k7', 'k6', 'k5'];
  const prevLv = sid => { const i = KLV.indexOf(sid); return i > 0 ? KLV.slice(0, i) : []; };
  const secUnits = (us, re) => us.filter(u => re.test(plain(UNITS[u].base || UNITS[u].name)));   // base＝級を つける 前の 名前（app.js）
  // from の 単元から k問 got に 足す（got の 先頭に いままでの 問題を 入れておくと、同じ 問題が 出ない）
  const pick = (from, k, got) => {
    const want = got.length + k, keep = from.some(u => UNITS[u].keep), mix = a => keep ? a : shuffle(a);
    for (let i = 0; from.length && got.length < want && i < k * 3; i++) fill(got, mix(mk(from[i % from.length])).slice(0, Math.max(2, Math.ceil(k / from.length))), want);
  };
  function makeExam(sid) {
    const us = realUnits(sid), out = [];
    KEXAM[sid].forEach(([sec, re, n, pts]) => {
      const from = secUnits(us, re), got = out.slice();
      const prev = re === KR ? prevLv(sid).flatMap(p => secUnits(realUnits(p), KR)) : [];
      if (prev.length) pick(prev, Math.round(n * 0.4), got);
      pick(from, out.length + n - got.length, got);
      const keep = from.some(u => UNITS[u].keep);
      (keep ? got.slice(out.length) : shuffle(got.slice(out.length))).forEach(q => out.push({ ...q, sec, pts }));
    });
    return out;
  }
  const examLecture = sid => {
    const max = examMax(sid), pass = UNITS[realUnits(sid)[0]].pass;
    // 2026年12月3日（Codexの 点検 第21回）：採点は「正答率 ≧ pass」なので 切り上げ（29点×0.8＝23.2 → 24点）。小数の ずれ（200×0.7＝140.00…03）で 1点 多く ならないように 先に まるめる
    const need = Math.ceil(Math.round(max * pass * 1000) / 1000);
    return [EIKEN[sid] ? `${EIKEN[sid]}の {読|よ}む {問題|もんだい}（リーディング）の {練習|れんしゅう}だよ。{聞|き}く {問題|もんだい}・{書|か}く {問題|もんだい}・{面接|めんせつ}は ないよ。じゅんばんに {出|で}るよ。` : `{漢検|かんけん}の {出題|しゅつだい}{分野|ぶんや}を {参考|さんこう}に した ROOTの まとめテストだよ。{分野|ぶんや}ごとに じゅんばんに {出|で}るよ。{書|か}き{取|と}りは {漢字|かんじ}を えらぶ {形|かたち}で {練習|れんしゅう}するよ。${prevLv(sid).length ? '{読|よ}みには {前|まえ}の {級|きゅう}の {漢字|かんじ}も {出|で}るよ。' : ''}`,
      KEXAM[sid].map(([sec, , n, p]) => `${sec} ${n}{問|もん}（1{問|もん} ${p}{点|てん}）`).join('<br>'),
      `${max}{点|てん}まんてん。ROOTでは ${need}{点|てん}{以上|いじょう}（${pass * 10}{割|わり}）で {合格|ごうかく}。はじめて {合格|ごうかく}すると 30ルト もらえるよ。{時間|じかん}が かかるから、{時間|じかん}の ある {日|ひ}に やろう。`];
  };

  SUBJECTS.forEach(s => s.series.forEach(se => {
    if (!se.units.length || se.noSum) return;   // noSum：まとめテスト・苦手まとめを 作らない シリーズ（Linuxの 宝さがし など）
    const first = UNITS[se.units[0]], base = { subject: first.subject, series: se.id, col: first.col, pass: first.pass, extra: true };
    const allId = `all-${se.id}`, weakId = `weak-${se.id}`;
    const big = BIG.has(s.id), n = big ? 20 : 10;
    UNITS[allId] = { ...base, id: allId, kind: 'all', big, name: 'まとめテスト', make: () => makeAll(se.id, n), lecture: [`ここまでの {勉強|べんきょう}から、${n}{問|もん} {出|で}るよ。`, big ? '{今|いま}までの {力|ちから}を ためして みよう。{合格|ごうかく}すると 5ルト もらえるよ。' : '{今|いま}までの {力|ちから}を ためして みよう。'] };
    if (KEXAM[se.id]) Object.assign(UNITS[allId], { exam: true, name: EIKEN[se.id] ? `まとめテスト（${EIKEN[se.id]} リーディング{練習|れんしゅう}）` : 'まとめテスト（{漢検|かんけん}の {形|かたち}）', make: () => makeExam(se.id), lecture: examLecture(se.id) });
    UNITS[weakId] = { ...base, id: weakId, kind: 'weak', name: '{苦手|にがて}まとめ', make: () => makeWeak(se.id), lecture: ['<span class="lh st">どんな {問題|もんだい}が {出|で}る？</span>まちがえた {問題|もんだい}や、{苦手|にがて}な {勉強|べんきょう}から、10{問|もん} {出|で}るよ。', '<span class="lh">もう{一度|いちど} やってみよう</span>'] };
    se.units.push(weakId, allId);
  }));

  return { ready, wrongOf, weakOf };
})();
