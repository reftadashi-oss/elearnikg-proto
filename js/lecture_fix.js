// 講義の 足し（2026年12月4日 Museの 点検・ユーザー：「×は 絶対 直す」「多くは 次の 学年の 予習まで 進む。その時に つまずくのを 防ぎたい」）
// lecture_more.js の あとに 読む。
(() => {
  const strip = s => String(s || '').replace(/<[^>]+>/g, '').trim();
  // ---------- 1. 歴史の「いちばん 古い・新しい できごと」の 問題に 年表を 足す（項目⑧）----------
  // 「問い → 答え」の 表は アプリが 講義の ときに 自動で 出す（app.js の memoPages）。ならべかえの 問題は 表では わからないので、年表に する
  function timeline(u) {
    const evs = new Map();   // ふりがなを とった 名前 → ふりがな つきの 名前
    for (let t = 0, idle = 0; t < 200 && idle < 30; t++) {
      let qs; try { qs = UNITS[u].make(new Set()); } catch (e) { break; }
      idle++;
      for (const q of qs) {
        const parts = String(q.text).split(/<span class="ch">/);
        if (!/いちばん(古|新)/.test(strip(parts[0])) || !parts[1]) continue;
        parts[1].split(/<b>\d+<\/b>\s*/).slice(1).forEach(x => { const raw = x.replace(/　?<\/span>.*$/, '').replace(/　$/, '').trim(), k = strip(raw).replace(/\{([^|}]*)\|[^}]*\}/g, '$1').trim(); if (!evs.has(k)) { evs.set(k, raw); idle = 0; } });
      }
    }
    return (window.SHAKAI_EV || []).filter(e => evs.has(e[1])).sort((a, b) => a[0] - b[0]).map(e => [e[0], evs.get(e[1])]);
  }
  Object.keys(UNITS).filter(u => /^x1[hj]-\d+$/.test(u)).forEach(u => {
    const U = UNITS[u]; if (!U || !Array.isArray(U.lecture)) return;
    const base = U.lecture.slice(); let cache = null;
    Object.defineProperty(U, 'lecture', { configurable: true, get() {
      if (cache) return cache;
      const tl = timeline(u);
      return (cache = tl.length ? [...base, `<span class="lh">{年表|ねんぴょう}（{古|ふる}い → {新|あたら}しい）</span><br>` + tl.map(e => `${e[0]}{年|ねん}　${e[1]}`).join('<br>')] : base);
    } });
  });
  // ---------- 2. 1つ下の 学年の 子が 予習で 読んでも わかる ように（項目② ×）----------
  // 講義の さいしょに「はじめての 子へ」の ページを 足す。1つ下の 学年で 習った ことから つなげる
  const HJ = '<span class="lh">はじめての {子|こ}へ</span><br>';
  const dots = (n, k) => Array.from({ length: k }, () => '●'.repeat(n)).join('<br>');
  const KAKE = HJ + `${dots(5, 3)}<br>5こ ずつの まとまりが 3つ。<br>5 ＋ 5 ＋ 5 ＝ 15<br>おなじ {数|かず}を なんども たす ことを、<b>5 × 3 ＝ 15</b> と {書|か}くよ。<br>「5 かける 3」と よむ。×（かける）は「いくつ{分|ぶん}」の しるし。`;
  const KUKU = HJ + `5 × 1 ＝ 5、5 × 2 ＝ 10、5 × 3 ＝ 15 …<br>かける {数|かず}が 1 ふえると、こたえは 5 ふえる（5を もう 1かい たす）。<br>こたえを {全部|ぜんぶ} {言|い}えるように した ものが「{九九|くく}」だよ。わからなく なったら、たし{算|ざん}で もどって たしかめよう。`;
  const BUN = HJ + `■■■■ を おなじ {大|おお}きさに 2つに わけると ■■ と ■■。<br>その 1つ{分|ぶん}を「2{分|ぶん}の1」と いって、${'<span style="display:inline-block;text-align:center;vertical-align:middle;line-height:1.15;margin:0 .15em"><span style="display:block;border-bottom:2px solid currentColor;padding:0 .2em">1</span><span style="display:block">2</span></span>'} と {書|か}くよ。<br>下の {数|かず}＝いくつに わけたか、{上|うえ}の {数|かず}＝その いくつ{分|ぶん}か。`;
  const BRIDGE = {
    'm4-1': [KAKE, KUKU], 'm4-2': [KAKE, KUKU], 'm4-3': [KAKE, KUKU], 'm4-4': [KAKE, KUKU], 'm4-5': [KAKE, KUKU], 'm4-6': [KAKE, KUKU],
    'm4-7': [KAKE, KUKU], 'm4-8': [KAKE, KUKU], 'm4-9': [KAKE, KUKU], 'm4-10': [KAKE, KUKU], 'm4-11': [KAKE, KUKU], 'm4-a123': [KAKE, KUKU],
    'm4-12': [KAKE, HJ + `□ × 4 ＝ 20 の □を さがす ときは、4ずつ たして いこう。<br>4、8、12、16、<b>20</b> → 5かい たしたので □は 5。`],
    'm4-a121': [KAKE, HJ + `「□こ ずつ 4{人|にん}に くばると 20こ」は、□ × 4 ＝ 20。<br>□に 1、2、3 … と じゅんに 入れて、20に なる {数|かず}を さがそう。`],
    'm4-a118': [KAKE], 'm4-a119': [KAKE], 'm4-a124': [KAKE],
    'm4-a120': [KAKE, HJ + `「3ばい」は、おなじ {長|なが}さを 3つ ならべた {長|なが}さ。<br>■■ の 3ばい → ■■ ■■ ■■（2 × 3 ＝ 6）`],
    'm4-a122': [KAKE, KUKU],
    'm8-a135': [BUN],
    'm8-a136': [BUN, HJ + `${'■'.repeat(2)} が もとの {大|おお}きさの 3つに わけた 1つ{分|ぶん}なら、<br>もとの {大|おお}きさは ${'■■　'.repeat(3)}（3つ{分|ぶん}）。`],
    'm1-h4': [HJ + `{数|かず}は、{右|みぎ}から 一の{位|くらい}・十の{位|くらい}・百の{位|くらい}。372 は 100が 3こ・10が 7こ・1が 2こ。<br>そろばんも おなじで、1本の たてぼうが 1つの {位|くらい}。{上|うえ}の {玉|たま}1つで 5、{下|した}の {玉|たま}1つで 1 を あらわすよ。`],
    'm17-1': [HJ + `🌳─🌳─🌳 を {数|かぞ}えよう。{木|き}は 3{本|ぼん}、{間|あいだ}（─）は 2つ。<br>まっすぐ ならべて {両|りょう}はしが {木|き}の ときは、いつも {木|き}が {間|あいだ}より 1 {多|おお}い。<br>{数|かず}が {大|おお}きい ときは、{小|ちい}さい {数|かず}で {図|ず}を かいて たしかめよう。`],
    'm17-2': [HJ + `{大|おお}きい {数|かず}と {小|ちい}さい {数|かず}の ちがいを、テープの {図|ず}で {考|かんが}えるよ。<br>{兄|あに} ■■■■■■■<br>{弟|おとうと} ■■■■■□□ ← □□が ちがい<br>ちがいを ひくと、2人 おなじ {長|なが}さに なる。`],
    'm17-3': [HJ + `「Aは Bの 2ばい」は、Bの テープを 2つ ならべた {長|なが}さが A。<br>B ■■■<br>A ■■■■■■<br>{全部|ぜんぶ}で ■ が いくつ{分|ぶん}か {数|かぞ}えると、1つ{分|ぶん}が わかるよ。`],
    'm17-4': [HJ + `{一人|ひとり} 3こ → 5こ あまる。{一人|ひとり} 5こ → 3こ たりない。<br>{一人|ひとり}に 2こ ずつ {多|おお}く くばると、あまりの 5こが なくなって、さらに 3こ たりなく なった。<br>つまり 2こ ずつ くばるのに 5＋3＝8こ いる → 8 ÷ 2 ＝ 4{人|にん}。`],
    'm17-5': [HJ + `つる（{足|あし} 2{本|ほん}）と かめ（{足|あし} 4{本|ほん}）。<br>まず {全部|ぜんぶ} つる だと して {足|あし}を {数|かぞ}える。{本当|ほんとう}の {数|かず}より {足|た}りない {分|ぶん}は、かめに かえると 1ぴきで 2{本|ほん} ふえるよ。`],
    'm17-6': [HJ + `{年|とし}は、だれでも 1{年|ねん}で 1さい ふえる。<br>だから 2{人|ふたり}の {年|とし}の ちがいは、{何年|なんねん} たっても かわらないよ。`],
    'm17-t1': [HJ + `{月|げつ}{火|か}{水|すい}{木|もく}{金|きん}{土|ど}{日|にち} の 7つで 1しゅう。<br>7{日|にち}後は おなじ {曜日|ようび}。だから 7の まとまりを とって、のこりの {日|ひ}だけ すすめれば いいよ。`],
    'm17-t2': [HJ + `●●●<br>●●●<br>●●●<br>たて 3こ、よこ 3こ の {正方形|せいほうけい}に ならべると 3 × 3 ＝ 9こ。<br>{外|そと}がわの 1しゅう だけ {数|かぞ}える ときは、かどの ● を 2かい {数|かぞ}えないように しよう。`],
    'x3j-6': [HJ + `{名前|なまえ}の かわりに つかう ことばが あるよ。{日本語|にほんご}の「わたし」「あなた」「かれ」と おなじ。<br>{英語|えいご}では、{文|ぶん}の どこで つかうかで {形|かたち}が かわる。<br>I ＝ わたしは　my ＝ わたしの　me ＝ わたしを　mine ＝ わたしの もの`],
  };
  // 2026年12月4日（Museの 再点検 v495）：九九の 表・×11の 分け方・そろばんの 小数と 4けた
  const TBL = '<span class="lh">{九九|くく}の {表|ひょう}</span><br><table style="border-collapse:collapse;font-size:.85em">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(a => '<tr>' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(b => `<td style="border:1px solid #ccc;padding:1px 4px;text-align:right${a === 1 || b === 1 ? ';background:#eef5ef' : ''}">${a * b}</td>`).join('') + '</tr>').join('') + '</table>たての {数|かず} × よこの {数|かず}。わからない ときは この {表|ひょう}で たしかめよう。';
  ['m4-5', 'm4-10', 'm4-11', 'm4-12', 'm4-a119', 'm4-a124'].forEach(u => { BRIDGE[u] = [...(BRIDGE[u] || []), TBL]; });
  BRIDGE['m4-a123'] = [...BRIDGE['m4-a123'], HJ + `× 11 は、× 10 と × 1 に わけて たす。<br>3 × 11 → 3 × 10 ＝ 30、3 × 1 ＝ 3 → 30 ＋ 3 ＝ <b>33</b><br>× 12 も おなじ：4 × 12 → 4 × 10 ＝ 40、4 × 2 ＝ 8 → <b>48</b>`];
  BRIDGE['m1-h4'] = [...BRIDGE['m1-h4'], HJ + `4けたの {数|かず}：{右|みぎ}から 一・十・百・千の {位|くらい}。4085 は 千が 4こ・百が 0こ・十が 8こ・一が 5こ。`,
    HJ + `1を 10こに わけた 1つ{分|ぶん}が 0.1（れい{点|てん}いち）。<br>そろばんでは、一の{位|くらい}（▲）の {右|みぎ}の たてぼうが 0.1の {位|くらい}。<br>4.8 → 一の{位|くらい}に 4、その {右|みぎ}に 8。<br>{小数|しょうすう}の たし{算|ざん}・ひき{算|ざん}も、{同|おな}じ {位|くらい}どうしで {玉|たま}を うごかすよ。`];
  Object.entries(BRIDGE).forEach(([u, pages]) => { const U = UNITS[u]; if (U && Array.isArray(U.lecture)) U.lecture = [...pages, ...U.lecture]; });
  // ---------- 3. 社会の ふりがな（項目⑤ ×：5年「公害の 原因と 改善」x1s-23）----------
  // 問題は 作る ときに CHU の 読みの 表で ふりがなが つく。1字だけの ことば（国・市など）は、ほかの ことばの 読みを こわすので 入れない
  if (window.CHU) CHU.yomi({ 熊本県: 'くまもとけん', 水俣市: 'みなまたし', 新潟水俣病: 'にいがたみなまたびょう', 水俣病: 'みなまたびょう', 水銀: 'すいぎん', 公害病: 'こうがいびょう',
    新潟県: 'にいがたけん', 阿賀野川: 'あがのがわ', 下流: 'かりゅう', 富山県: 'とやまけん', 神通川: 'じんづうがわ', 流いき: 'りゅういき', 三重県: 'みえけん', 四日市市: 'よっかいちし', 四日市: 'よっかいち',
    石油化学: 'せきゆかがく', 硫黄酸化物: 'いおうさんかぶつ', 患者: 'かんじゃ', 企業: 'きぎょう', 訴えた: 'うったえた', 判決: 'はんけつ', 全面勝訴: 'ぜんめんしょうそ', 勝訴: 'しょうそ', 裁判: 'さいばん',
    地域: 'ちいき', 実施: 'じっし', 総量規制: 'そうりょうきせい', 入国審査: 'にゅうこくしんさ', 自由貿易: 'じゆうぼうえき', 対策: 'たいさく', 排煙脱硫装置: 'はいえんだつりゅうそうち', 装置: 'そうち', 硫黄: 'いおう',
    取り組み: 'とりくみ', 認定: 'にんてい', 医療費: 'いりょうひ', 負担: 'ふたん', 制度: 'せいど', 資料: 'しりょう', 測定局: 'そくていきょく', 環境基準: 'かんきょうきじゅん', 環境: 'かんきょう', 達成: 'たっせい', 物質: 'ぶっしつ',
    二酸化硫黄: 'にさんかいおう', 二酸化炭素: 'にさんかたんそ', 酸素: 'さんそ', 公害対策基本法: 'こうがいたいさくきほんほう', 法律: 'ほうりつ', 日本国憲法: 'にほんこくけんぽう', 消防法: 'しょうぼうほう',
    環境庁: 'かんきょうちょう', 環境省: 'かんきょうしょう', 消防庁: 'しょうぼうちょう', 気象庁: 'きしょうちょう', 役所: 'やくしょ', 原因: 'げんいん', 工場: 'こうじょう', 公害: 'こうがい', 行われなかった: 'おこなわれなかった' });
  // ---------- 4. 中3「論語」に 足した 問題の 講義（項目⑬・⑧）----------
  if (UNITS['x6m-8'] && Array.isArray(UNITS['x6m-8'].lecture)) UNITS['x6m-8'].lecture.splice(-1, 0, '<span class="lh">ほかにも ある 論語の ことば</span><br>'
    + [['知る者は好む者に如かず、好む者は楽しむ者に如かず', '{知|し}っているだけの {人|ひと}は {好|す}きな {人|ひと}に かなわず、{好|す}きな {人|ひと}は {楽|たの}しんでいる {人|ひと}に かなわない'],
       ['学びて思はざれば則ち罔し', '{学|まな}んでも、{自分|じぶん}で {考|かんが}えなければ、はっきり わからない'],
       ['義を見て為さざるは勇無きなり', '{正|ただ}しいと わかっていて しないのは、{勇気|ゆうき}が ないからだ'],
       ['過ぎたるは猶ほ及ばざるがごとし', 'やりすぎは、{足|た}りないのと {同|おな}じくらい よくない'],
       ['巧言令色、鮮なし仁', '{口|くち}が うまく、{顔|かお}つきを よく {見|み}せる {人|ひと}には、まごころが {少|すく}ない'],
       ['吾十有五にして学に志す', '{私|わたし}は 十五{歳|さい}で {学問|がくもん}を こころざした']]
      .map(([a, b]) => `<b>${a}</b><br>→ ${b}`).join('<br>'));
  // ---------- 5. ななめ線の 分数（1/5）を たての 分数に（2026年12月4日 ユーザー：「縦に 直そうか」）----------
  // 文の 中の「数字/数字」だけを かえる（タグ・図の 中は かえない）。答えは かえない
  const VF = (a, b) => `<span style="display:inline-block;text-align:center;vertical-align:middle;line-height:1.15;margin:0 .15em"><span style="display:block;border-bottom:2px solid currentColor;padding:0 .2em">${a}</span><span style="display:block">${b}</span></span>`;
  const vert = h => typeof h !== 'string' ? h : h.split(/(<svg[\s\S]*?<\/svg>|<[^>]+>)/).map((p, i) => i % 2 ? p : p.replace(/(^|[^\d.\/])(\d{1,4})\s*\/\s*(\d{1,4})(?![\d\/])/g, (_, pre, a, b) => pre + VF(a, b))).join('');
  ['m14-6', 'm17-t7', 'm7-h21', 'm10-h25', 'r11-17'].forEach(u => {
    const U = UNITS[u]; if (!U) return;
    if (Array.isArray(U.lecture)) U.lecture = U.lecture.map(vert);
    const make = U.make; U.make = (...a) => make(...a).map(q => q && Object.assign(q, { text: vert(q.text), steps: q.steps && q.steps.map(vert) }));
  });
  // ---------- 6. 2年の 英単語（x3w-1・2・4）：読み方の ページと、つづり入力を へらす（2026年12月4日 Museの 再点検 ×）----------
  // カタカナは 読みの めやす（ほんとうの 発音とは すこし ちがう）。つづりを 打つ 問題は 1回に 1問だけ「チャレンジ」として のこし、ほかは 3つから えらぶ 問題に する
  const YOMI = {
    'x3w-1': [['one', 'ワン'], ['two', 'トゥー'], ['three', 'スリー'], ['four', 'フォー'], ['five', 'ファイブ'], ['six', 'シックス'], ['seven', 'セブン'], ['eight', 'エイト'], ['nine', 'ナイン'], ['ten', 'テン'], ['eleven', 'イレブン'], ['twelve', 'トゥエルブ'],
      ['thirteen', 'サーティーン'], ['fifteen', 'フィフティーン'], ['twenty', 'トゥエンティ'], ['thirty', 'サーティ'], ['forty', 'フォーティ'], ['fifty', 'フィフティ'], ['hundred', 'ハンドレッド'], ['thousand', 'サウザンド'],
      ['first', 'ファースト'], ['second', 'セカンド'], ['third', 'サード'], ['fourth', 'フォース'], ['fifth', 'フィフス'], ['ninth', 'ナインス'], ['twelfth', 'トゥエルフス'], ['twentieth', 'トゥエンティエス']],
    'x3w-2': [['Sunday', 'サンデー'], ['Monday', 'マンデー'], ['Tuesday', 'チューズデー'], ['Wednesday', 'ウェンズデー'], ['Thursday', 'サーズデー'], ['Friday', 'フライデー'], ['Saturday', 'サタデー'],
      ['January', 'ジャニュアリー'], ['February', 'フェブルアリー'], ['March', 'マーチ'], ['April', 'エイプリル'], ['May', 'メイ'], ['June', 'ジューン'], ['July', 'ジュライ'], ['August', 'オーガスト'], ['September', 'セプテンバー'],
      ['October', 'オクトーバー'], ['November', 'ノーベンバー'], ['December', 'ディセンバー'], ['spring', 'スプリング'], ['summer', 'サマー'], ['autumn', 'オータム'], ['fall', 'フォール'], ['winter', 'ウィンター'], ['season', 'シーズン']],
    'x3w-4': [['school', 'スクール'], ['student', 'ステューデント'], ['teacher', 'ティーチャー'], ['classmate', 'クラスメイト'], ['class', 'クラス'], ['subject', 'サブジェクト'], ['math', 'マス'], ['science', 'サイエンス'],
      ['history', 'ヒストリー'], ['music', 'ミュージック'], ['art', 'アート'], ['English', 'イングリッシュ'], ['Japanese', 'ジャパニーズ'], ['homework', 'ホームワーク'], ['test', 'テスト'], ['library', 'ライブラリー'],
      ['gym', 'ジム'], ['classroom', 'クラスルーム'], ['club', 'クラブ'], ['desk', 'デスク'], ['notebook', 'ノートブック'], ['dictionary', 'ディクショナリー'], ['uniform', 'ユニフォーム'], ['lesson', 'レッスン']],
  };
  Object.entries(YOMI).forEach(([u, list]) => {
    const U = UNITS[u]; if (!U) return;
    const words = list.map(w => w[0]);
    U.lecture = [`<span class="lh">{読|よ}み{方|かた}の めやす</span><br>{英語|えいご}の {音|おと}を カタカナで {書|か}くと こうなるよ（ほんとうの {音|おと}とは すこし ちがう）。<br>`
      + list.map(([e, k]) => `<span style="white-space:nowrap">${e}（${k}）</span>`).join('　'), ...U.lecture];
  });
  // つづりを 打つ 問題は 1回に 1問の「チャレンジ」だけ。ほかは 3つから えらぶ（1〜3年の 英単語 ぜんぶ。2026年12月4日 Museの 点検：つづりの 書き取りは 低学年に 重い）
  /* 学年は app.js の UNIT_GRADE（この ファイルより あとで 読む）で、問題を 作る ときに たしかめる */
  const low3 = u => typeof UNIT_GRADE !== 'undefined' && UNIT_GRADE[u] && UNIT_GRADE[u] <= 3;
  Object.keys(UNITS).filter(u => /^x3w-\d+$/.test(u)).forEach(u => {
    const U = UNITS[u], make = U.make; let words = YOMI[u] && YOMI[u].map(w => w[0]);
    U.make = (...a) => {
      if (!low3(u)) return make(...a);
      if (!words) { const w = new Set(); for (let i = 0; i < 12; i++) make(new Set()).forEach(q => { if (q && q.latin) w.add(q.answer[0]); }); words = [...w]; }
      let typed = 0;
      return make(...a).map(q => {
        if (!q || !q.latin) return q;
        const jp = (String(q.text).match(/^「([\s\S]*?)」を/) || [])[1];
        const ans = q.answer[0], low = x => String(x).toLowerCase();
        const near = shuffle(words.filter(w => low(w) !== low(ans) && w !== 'fourty'));
        if (!jp || near.length < 2 || !typed++) { if (jp) q.text = '<b>チャレンジ</b>　' + q.text; return q; }
        const opts = shuffle([ans, ...near.slice(0, 2)]);
        return { key: q.key + '#c', text: `「${jp}」は {英語|えいご}で どれ？<br><span class="ch">${opts.map((x, i) => `<b>${i + 1}</b> ${x}`).join('　')}</span>`, boxes: [''], answer: [opts.indexOf(ans) + 1] };
      });
    };
  });
  // ---------- 7. 手じゅんの 同じ 行が 2回 つづかない ように（m13-a125・a127 など）----------
  Object.values(UNITS).forEach(U => { if (!/^m13-/.test(U.id)) return; const make = U.make;
    U.make = (...a) => make(...a).map(q => { if (q && Array.isArray(q.steps)) q.steps = q.steps.filter((x, i, arr) => i === 0 || x !== arr[i - 1]); return q; }); });
})();
