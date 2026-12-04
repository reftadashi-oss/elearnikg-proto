// 月ごとの ロードマップ（2026年12月4日 ユーザー：「学年ごとに 各月の ロードマップを フローチャート形式で」「あとで 振り直すから 教科書準拠で」）
// 設計：docs/superpowers/specs/2026-12-04-month-roadmap-design.md
// 月を つけるのは 算数・国語（FIN.subj：math・kanken・x6）で、学年が 1〜6年の 単元だけ。
//   算数：TEXT_MONTH（啓林館 わくわく算数 R6）
//   国語（文法・古典 x6）：KOKUGO_MONTH（光村図書の 年間計画で 入れる 予定。2026年12月4日に 公式サイトで 見つからなかったので いまは 空。
//     空の あいだは 漢字と 同じく、いまの ならび順の まま 4〜3月に 同じくらいずつ）
//   漢字（kanken）：その学年の 漢検 単元を、いまの ならび順の まま 4〜3月に 同じくらいずつ（仮）
// 先生の 振り直しは Store.get().month[単元] に のこす（なければ 上の 割り当て）。
// 月の 表示は 単元の ひらく しくみ・合格には かかわらない（やって いない 単元を「やった」に しない）。
const MONTHS = [4, 5, 6, 7, 9, 10, 11, 12, 1, 2, 3];   // 8月（夏休み）は 単元を 置かない
const monthIdx = m => { const i = MONTHS.indexOf(m); return i < 0 ? MONTHS.length : i; };   // 0（月なし）は さいご
const KOKUGO_MONTH = {};   // Task 2 で 入れる
const monthSubj = u => subjectOf(seriesById(UNITS[u].series)).id;
// 学年 g の 算数・国語の 単元（ならびは シリーズの 順）
function monthUnitsOf(g) {
  return FIN.subj.flatMap(id => SUBJECTS.find(s => s.id === id).series.flatMap(realUnits)).filter(u => unitGrade(u) === g);
}
function unitMonthDefault(u) {
  if (!UNITS[u]) return 0;
  const s = monthSubj(u);
  if (s === 'math') return TEXT_MONTH[u] || 0;
  if (s === 'x6' && KOKUGO_MONTH[u]) return KOKUGO_MONTH[u];
  if (s === 'kanken' || s === 'x6') {   // 国語は 光村の 計画が 見つからなかったので、いまは 漢字と 同じく 同じくらいずつ（2026年12月4日）
    const L = monthUnitsOf(unitGrade(u)).filter(x => monthSubj(x) === s), k = L.indexOf(u);
    return k < 0 ? 0 : MONTHS[Math.floor(k * MONTHS.length / L.length)];
  }
  return 0;
}
function unitMonth(u) {
  const o = (Store.get().month || {})[u];
  return o === undefined ? unitMonthDefault(u) : o;
}
// 今月（8月は 7月の あと・9月の 前なので 7月と して あつかう）
function monthNow() { const m = +Store.today().slice(5, 7); return m === 8 ? 7 : m; }
// 月の 箱：4〜3月の 11箱 ＋「もっと」（m: 0）。どの 単元も ちょうど 1つの 箱に 入る
function monthBoxes(g) {
  const us = monthUnitsOf(g), box = [...MONTHS, 0].map(m => ({ m, units: [] }));
  us.forEach(u => box[monthIdx(unitMonth(u))].units.push(u));
  return box;
}
