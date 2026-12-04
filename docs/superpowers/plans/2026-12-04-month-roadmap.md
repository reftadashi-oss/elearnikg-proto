# 月ごとの ロードマップ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 1〜6年の 算数・国語（math・kanken・x6）の 単元に「何月か」を つけ、子どもの すすみぐあいを 4月→3月の 月の 流れで 見せ、先生が 月を 振り直せるように する。

**Architecture:** 月の データと 計算は 新しい `js/month.js` に まとめる（教科書の 割り当て＋先生の 振り直し `Store.get().month`）。子どもの 画面は `app.js` の `roadSubject` の 前に `roadMonth` を 出し、math・kanken・x6 は 月の 流れで 見せる。先生の 画面は いまの ロードマップの タブ（`planHTML`）の 単元バーに「月」を 足す。

**Tech Stack:** そのままの JavaScript（ビルドなし）・`index.html` で 読む・データは `Store`（localStorage）。テストの しくみは ないので、確かめは プレビュー（eln-proto-2・port 8767）で `javascript_tool` を 使う。

**Spec:** `docs/superpowers/specs/2026-12-04-month-roadmap-design.md`

## Global Constraints
- やって いない 単元を「やった（合格）」に しない。`cleared`・`roadAdj`・`Store.addAttempt` を 月の ために 使わない。
- 単元の ひらく しくみ（`unitStep`・`seriesOpen`・`gradeOK`）は 変えない。
- 子どもの 画面に「おくれ」の 数を 出さない。
- 月を つけるのは `FIN.subj`（`['math', 'kanken', 'x6']`）で `unitGrade(u)` が 1〜6 の 単元だけ。
- 8月は 単元を 置かない。月の じゅんばんは 4,5,6,7,9,10,11,12,1,2,3。
- 1週間の 目標は 月曜スタート・日曜の 夜（24時）リセット（ユーザー 2026-12-04）。
- 子どもむけの 文は ひらがな多め・漢字は `{漢字|よみ}`（`R()` で 出す）。
- ファイルの 版は `index.html` の `v=470` を `v=471` に 一度に 上げる（`sed -i 's/v=470/v=471/g' index.html`）。

## Review Focus
- 先生が 単元を 別の 学年へ 動かした（`planMove`）あとも、月の 箱は `unitGrade(u)` の 学年で 出る（動かした 単元が 消えない・2回 出ない）。→ Task 1 の 確かめ 3。
- 途中で 入った子・前の 学年に のこりが ある 子：「前の 学年の のこり」の 箱に 出て、4月の 箱には 出ない。→ Task 3 の 確かめ 2。
- 1〜3月：今月の 箱が 正しい（1月＝10番目）。年を またいでも こわれない。→ Task 1 の 確かめ 2。
- 中学の 範囲の 子（grade 7 以上）・年長：月の 流れを 出さず、いまの 表示の まま。→ Task 3 の 確かめ 3。
- スマホの はば（375px）で 月の 箱が はみ出さない。→ Task 3 の 確かめ 4。

---

### Task 1: 月の データと 計算（`js/month.js`）

**Files:**
- Create: `js/month.js`
- Modify: `index.html`（`textbook_month.js` の あと・`app.js` の 前に `<script src="js/month.js?v=470">` を 足す）

**Interfaces:**
- Consumes: `TEXT_MONTH`（`textbook_month.js`）、`UNITS`・`SUBJECTS`・`realUnits`・`unitGrade`・`FIN`・`Store`（app.js で 決まる。month.js の 関数は 呼ばれた ときに 使うので、読む 順は 問題 ない）
- Produces:
  - `const MONTHS = [4, 5, 6, 7, 9, 10, 11, 12, 1, 2, 3]`
  - `monthIdx(m: number) -> number`（4→0 … 3→10、0（月なし）→ 11）
  - `KOKUGO_MONTH: { [unitId]: month }`（Task 2 で 中身を 入れる。いまは `{}`）
  - `monthUnitsOf(g: number) -> string[]`（学年 g の math・kanken・x6 の 単元。`realUnits` の 順）
  - `unitMonthDefault(u: string) -> number`（0＝月なし）：math は `TEXT_MONTH[u]`、x6 は `KOKUGO_MONTH[u]`、kanken は その学年の kanken 単元を `MONTHS` に 同じくらいずつ（順番の まま、k 番目／n 個 → `MONTHS[Math.floor(k * 11 / n)]`）。ない ときは 0。
  - `unitMonth(u: string) -> number`：`(Store.get().month || {})[u]` が あれば それ、なければ `unitMonthDefault(u)`
  - `monthNow() -> number`：`Store.today()` の 月（8月は 7 を 返す）
  - `monthBoxes(g: number) -> { m: number, units: string[] }[]`：`MONTHS` の 11箱＋ `m: 0`（もっと）の 1箱。各単元は ちょうど 1つの 箱。

- [ ] **Step 1: 確かめの コードを 書く（まだ 動かない）** — プレビューで:
```js
const r = {}; for (let g = 1; g <= 6; g++) { const all = monthUnitsOf(g), bx = monthBoxes(g).flatMap(b => b.units);
  r[g] = { n: all.length, inBox: bx.length, uniq: new Set(bx).size, same: all.every(u => bx.includes(u)), no8: monthBoxes(g).every(b => b.m !== 8) }; } r
```
期待：どの 学年も `n === inBox === uniq`、`same: true`、`no8: true`。
- [ ] **Step 2: 動かして 失敗を 見る** — `monthUnitsOf is not defined`
- [ ] **Step 3: `js/month.js` を 書き、`index.html` に 足す**
- [ ] **Step 4: 確かめ 1（上）・確かめ 2：** `monthIdx(1) === 8 && monthIdx(3) === 10 && monthIdx(4) === 0 && monthIdx(0) === 11`。`Store.today` を 一時的に `'2027-01-15'` に して `monthNow() === 1`、`'2026-08-10'` で `7`（もとに もどす）。
- [ ] **Step 5: 確かめ 3：** ある 3年の 算数 単元を 先生の `planMove` で 4年へ 動かした `Store`（`S.plan`）で、その 単元が `monthUnitsOf(3)` から 消え `monthUnitsOf(4)` に 出る。終わったら `S.plan` を もとに もどす。
- [ ] **Step 6: Commit** — `git add js/month.js index.html && git commit -m "月の ロードマップ：月の データと 計算（month.js）"`

### Task 2: 国語（x6）の 月（光村図書・仮）

**Files:**
- Modify: `js/month.js`（`KOKUGO_MONTH` の 中身）
- Create: `ROOT/Eラーニング/教科書単元一覧（光村 国語）.md`（出典 URL・見た日・学年ごとの 単元と 月。本文は 写さない）

**Interfaces:**
- Consumes: Task 1 の `KOKUGO_MONTH`・`monthUnitsOf`
- Produces: `KOKUGO_MONTH` に 1〜6年の x6 の 単元 ぜんぶ（つけられない ものは 書かない＝「もっと」）

- [ ] **Step 1:** 光村図書の 公式サイトの 小学校 国語 年間指導計画（令和6年度版）を 見て、学年ごとの「言葉・文法・古典」に あたる 単元と 月を 一覧に する。
- [ ] **Step 2:** プレビューで `monthUnitsOf(g).filter(u => UNITS[u].subject === 'x6')` の 名前を 出し、名前で 対応を つける。迷った ものは 一覧に「仮」と 書く。
- [ ] **Step 3:** 確かめ：`Object.keys(KOKUGO_MONTH).every(u => UNITS[u] && UNITS[u].subject === 'x6' && MONTHS.includes(KOKUGO_MONTH[u]))` が true。Task 1 の 確かめ 1 も もう一度 true。
- [ ] **Step 4: Commit** — `git commit -m "月の ロードマップ：国語の 月（光村・仮）"`

### Task 3: 子どもの 画面の 月の 流れ（`roadMonth`）

**Files:**
- Modify: `js/app.js`（`roadSubject` の 近くに `roadMonth` を 足す。子どもの トップで すすみぐあいを 出す ところで、`me.grade` が 1〜6 の ときは `roadMonth` を 先に 出し、math・kanken・x6 の `roadSubject` は 出さない）
- Modify: `index.html`（月の 箱の CSS。いまの `.series.road`・`.unit`・`.kbar` の 色・形に 合わせる）

**Interfaces:**
- Consumes: Task 1 の `MONTHS`・`monthBoxes`・`monthNow`・`monthIdx`、app.js の `cleared`・`unitStep`・`unitBtn`・`R`・`ICO`
- Produces: `roadMonth(hist, unitBtn) -> string`（HTML。1〜6年 以外は `''`）、`monthOpen`（ひらいて いる 箱の 月。はじめは `monthNow()`）

見せ方（spec の とおり）：
- 上に 横ならびの 月の 箱（4月〜3月・もっと）。箱の 中に「合格 d／n」。ぜんぶ 合格＝✓、今月＝目立つ 色、今月より 後＝うすい。
- 前の 学年の math・kanken・x6 に 合格して いない 単元が あれば、4月の 前に「前の 学年の のこり ○」の 箱（`unitGrade(u) < g`。ひらいて いて 合格して いない もの）。
- 今月より 前の 箱に のこりが あれば「のこり ○」（責めない ことば）。
- 箱を おすと `monthOpen` が 変わり、下に その月の 単元を 科目ごとに（算数・漢字・国語）ならべる。単元の ボタンは `unitBtn(u, unitStep(u,hist)==='now' ? 'いま' : undefined)`、🔒は いまの `lockBtn` と 同じ 見た目。
- 子どもには「おくれ」の 数を 出さない。

- [ ] **Step 1: 確かめの コードを 書く** — 3年の 見本の 子で ログインし、`document.querySelectorAll('.mroad .mbox').length === 12`（前の 学年の のこりが ない とき）、今月の 箱に `.now` が ある、`.mroad` の 中の 単元ボタンの 数 ＝ 今月の `monthBoxes(3)` の 単元の 数。
- [ ] **Step 2: 動かして 失敗を 見る**
- [ ] **Step 3: `roadMonth` と CSS を 書く**
- [ ] **Step 4: 確かめ 1（上）。確かめ 2：** 前の 学年に のこりが ある 子（2年の 単元に 合格して いない 3年の 子）で「前の 学年の のこり」の 箱が 出て、その 単元が 4月の 箱に ない。
- [ ] **Step 5: 確かめ 3：** grade 7 の 子と 年長（grade 0）で `.mroad` が ない、いまの すすみぐあいが 出る。
- [ ] **Step 6: 確かめ 4：** `resize_window` 375×812 で `document.querySelector('.mroad').scrollWidth <= innerWidth` か、箱の 列だけが 横スクロールに なって いる。スクリーンショットを とる。`preset: desktop` に もどす。
- [ ] **Step 7: 確かめ 5：** 合格の 数・ルトが 変わらない：表示の 前と 後で `Store.attemptsOf(me.id).length` が 同じ、`paceOf(me.id)` が 同じ。
- [ ] **Step 8: Commit** — `git commit -m "月の ロードマップ：子どもの 画面を 月の 流れに"`

### Task 4: 先生の 月の 振り直し

**Files:**
- Modify: `js/app.js`（`planHTML` の 単元バー `planbar`・`planReset` の 近く）

**Interfaces:**
- Consumes: Task 1 の `unitMonth`・`unitMonthDefault`・`MONTHS`
- Produces: `planSetMonth(u: string, m: number|null) -> void`（null＝教科書に もどす。`S.month[u]` を 書く／消す、`planLog` に「○○：5月 → 6月」、`Store.save()`、`showTeacher('plan')`）、`planMonthReset() -> void`（`confirm` の あと `S.month` を ぜんぶ 消す・ログ）

- 単元を えらんで 出る バー（`planbar`）に、科目が math・kanken・x6 の ときだけ「月：[4月▼]」の select（MONTHS＋「月なし」）と「教科書の 月に もどす」を 出す。
- 表・フローチャートの カードに、math・kanken・x6 の ときは 小さく「5月」と 出す。
- タブの 上の 説明の 近くに「月を ぜんぶ 教科書に もどす」（`planMonthReset`）。
- `planExport` の 書き出しに `month: S.month || {}` を 足す。

- [ ] **Step 1: 確かめの コードを 書く** — 先生で ログインし、`planSetMonth(u, 6)` の あと `unitMonth(u) === 6`、`Store.get().planLog.at(-1).what` に「6月」、`planSetMonth(u, null)` で `unitMonth(u) === unitMonthDefault(u)`。
- [ ] **Step 2: 動かして 失敗を 見る**
- [ ] **Step 3: 書く**
- [ ] **Step 4: 確かめ（上）＋ 子どもの 画面で、その 単元が 6月の 箱に 出る**
- [ ] **Step 5: Commit** — `git commit -m "月の ロードマップ：先生が 月を 振り直せる"`

### Task 5: 週の 目標の リセット・版・README・最後の 確かめ

**Files:**
- Modify: `js/app.js`（`WEEK` の コメントと、先生・保護者の `weekBlock` の 説明に「月曜スタート・日曜の 夜に リセット」）
- Modify: `index.html`（`v=470` → `v=471`）、`README.md`（変更の 行を 1つ）

- [ ] **Step 1: 確かめ：** `weekOf` の 週の はじめ（`from`）が、`Store.today` を `'2026-12-06'`（日）で `'2026-11-30'`、`'2026-12-07'`（月）で `'2026-12-07'` に なる（いまの 計算で そう なって いる はず。ちがえば 直す）。
- [ ] **Step 2:** 説明の 文を 足す・版を 上げる・README に 書く。
- [ ] **Step 3:** 全部の 確かめを もう一度（Task 1〜4）＋ コンソールの エラーが 0。
- [ ] **Step 4: Commit** — `git commit -m "月の ロードマップ：週の目標の 説明・v471"`
