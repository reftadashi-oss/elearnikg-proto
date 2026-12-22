// ふりがなの決まり（仕様書 9-1）
// 文は {漢字|よみ} の形で1回だけ書く。ことば単位で、ふりがなをつけるか決める。
// mode: 数字（子どもの学年）→ 前の学年までに習った字だけのことばは、ふりがななし
//       'all'  → 全部ふりがな（ログインする前の画面）
//       'none' → ふりがななし（先生・保護者の画面）
const Furigana = (() => {
  const gradeOf = {};
  KANJI_BY_GRADE.forEach((s, i) => { for (const c of s) gradeOf[c] = i + 1; });
  const isKanji = c => /[一-鿿々]/.test(c);
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // そのことばを、その学年の子がふりがななしで読めるか（前の学年までの字だけ）
  function learned(word, grade) {
    for (const c of word) {
      if (!isKanji(c)) continue;
      const g = gradeOf[c];
      if (!g || g >= grade) return false; // 配当表にない字・今の学年の字・まだの字
    }
    return true;
  }

  // 数字の あとの「分」の 読み：1・3・4・6・8・10（0で おわる）は ぷん、2・5・7・9 は ふん（2026年12月4日 Museの 点検）
  const funYomi = n => { const d = n % 10; return [1, 3, 4, 6, 8].includes(d) || (d === 0 && n > 0) ? 'ぷん' : 'ふん'; };
  const FIX = [
    [/三\{重\|おも\}\{県\|けん\}/g, '{三重県|みえけん}'], [/\{三\|さん\}\{重\|おも\}/g, '{三重|みえ}'], [/三\{重\|おも\}/g, '{三重|みえ}'],
    [/\{生\|う\}かし/g, '{生|い}かし'], [/\{生\|う\}乳/g, '{生乳|せいにゅう}'],
  ];
  // 数字の あとの 読みを なおす（分＝ふん/ぷん、1人＝ひとり・2人＝ふたり）。元の 文にも 使う（yomi_fix.js）
  // 2026年12月12日（v627点検）：「1{人|にん}」「2{人|にん}」は ひとり・ふたり（11人・12人などは そのまま）
  const NUMY = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  const josu = (n, u) => {
    if (u === 'にん') { if (n === 1) return 'ひとり'; if (n === 2) return 'ふたり'; }
    const t = Math.floor(n / 10), d = n % 10, tens = t ? (t > 1 ? NUMY[t] : '') + 'じゅう' : '';
    if (u === 'にん') return tens + (d === 4 ? 'よ' : NUMY[d]) + 'にん';
    const p = u === 'ほん' ? ['ぽん', 'ぼん', 'ほん'] : u === 'はい' ? ['ぱい', 'ばい', 'はい'] : ['ぴき', 'びき', 'ひき'];
    if (d === 0) return tens.replace(/う$/, '') + 'っ' + p[0];
    if (d === 1 || d === 6 || d === 8) return tens + NUMY[d].replace(/ち$|く$/, '') + 'っ' + p[0];
    if (d === 3) return tens + 'さん' + p[1];
    return tens + NUMY[d] + p[2];
  };
  const NICHI = { 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか' };
  function fixYomi(text) {
    text = String(text).replace(/(\d+)(\s*)\{分\|[ぷふ]ん\}/g, (_, n, sp) => `${n}${sp}{分|${funYomi(+n)}}`).replace(/(\d+)(\s*)\{分間\|[ぷふ]んかん\}/g, (_, n, sp) => `${n}${sp}{分間|${funYomi(+n)}かん}`);
    text = text.replace(/(^|[^\d.])([12])\{人\|[^}]*\}/g, (_, pre, d) => `${pre}{${d}人|${d === '1' ? 'ひとり' : 'ふたり'}}`);
    // 2026-12-13 Codex 2周目 第451・471・479・480回：ひらがなで 書いた 数え方（3ほん・1ぴき・2にん）は、数に あわせた 読みの ふりがなに する
    text = text.replace(/(^|[^\d.,])(\d{1,2})(ほん|ひき|にん)/g, (_, pre, n, u) => `${pre}{${n}${{ ほん: '本', ひき: '匹', にん: '人' }[u]}|${josu(+n, u)}}`)
      .replace(/(^|[^\d.,{])(\d{1,2})はい(?![るっりられろ|])/g, (_, pre, n) => `${pre}{${n}はい|${josu(+n, 'はい')}}`)   // 第608回：コップ 3はい＝さんばい。「{」「|」：2回 かけても 重ならない（v=696）
      .replace(/なんほん/g, 'なんぼん').replace(/なんひき/g, 'なんびき')
    // 第485・523・527・531回：漢字の 数え方（3{本|ほん}・4{日|にち}）も 数と いっしょの 読みに する（日は「〜日間」の 日数の 読み）
      .replace(/(^|[^\d.,])(\d{1,2})(\s*)\{(本|匹)\|[^}]*\}/g, (_, pre, n, sp, k) => `${pre}{${n}${k}|${josu(+n, k === '本' ? 'ほん' : 'ひき')}}`)
      .replace(/(^|[^\d.,])(\d{1,2})(\s*)\{日\|にち\}/g, (m, pre, n) => NICHI[+n] ? `${pre}{${n}日|${NICHI[+n]}}` : m)
      .replace(/(^|[^\d.,])(\d{1,2})(\s*)\{日([後間前目])\|にち([ぁ-ん]+)\}/g, (m, pre, n, sp, k, y) => NICHI[+n] ? `${pre}{${n}日|${NICHI[+n]}}{${k}|${y}}` : m);   // 10日後＝とおかご（v699）
    // 第960回：数字の あとの「月」（5月）は がつ
    text = text.replace(/(^|[^\d.,])(\d{1,2})(\s*)\{月\|つき\}/g, (_, pre, n) => `${pre}{${n}月|${{ 4: 'し', 7: 'しち', 9: 'く' }[+n] || (+n >= 10 ? 'じゅう' + (['', 'いち', 'に'][+n - 10] || '') : NUMY[+n])}がつ}`);
    FIX.forEach(([re, to]) => { text = text.replace(re, to); });
    return text;
  }
  function render(text, mode) {
    text = fixYomi(text);
    let out = '', last = 0;
    const re = /\{([^|{}]+)\|([^{}]+)\}/g;
    let m;
    while ((m = re.exec(text))) {
      out += plain(text.slice(last, m.index), mode === 'none');
      let [, kan, yomi] = m;
      // 送りがなは ルビの 外に 出す（{上が|あが} → {上|あ}が、{お金|おかね} → お{金|かね}）。2026年12月22日・v699
      const ok = kan.match(/^([ぁ-ん]*)([\s\S]*[一-鿿々])([ぁ-ん]*)$/);
      let tail = '';
      if (ok && (ok[1] || ok[3]) && yomi.length > ok[1].length + ok[3].length && yomi.startsWith(ok[1]) && yomi.endsWith(ok[3])) { out += ok[1]; tail = ok[3]; kan = ok[2]; yomi = yomi.slice(ok[1].length, yomi.length - tail.length); }
      const ruby = mode === 'all' || (typeof mode === 'number' && !learned(kan, mode));
      out += ruby ? `<ruby>${esc(kan)}<rt>${esc(yomi)}</rt></ruby>` : esc(kan);
      out += tail;
      last = re.lastIndex;
    }
    return out + plain(text.slice(last), mode === 'none');
  }

  // 文はプログラムの中に書いた決まった文だけ（子どもや保護者が書いた文は入れない）。
  // [[漢字]]＝漢検の答えになる字：ふりがなをつけず、線を引く。
  // 読み方のない漢字があれば知らせる（仕様書 9-1）
  // quiet＝先生・保護者の画面（ふりがなを つけない画面）では、注意を出さない
  function plain(s, quiet) {
    s = s.replace(/\[\[([^\]]+)\]\]/g, '<u class="target">$1</u>');
    if (quiet) return s;
    // <i class="nf">…</i>＝漢字の形そのものを見せるところ（部首の えらぶもの）。読み方は いらない
    const bare = s.replace(/<u class="target">[^<]*<\/u>/g, '').replace(/<i class="nf">[\s\S]*?<\/i>/g, '').replace(/<[^>]*>/g, '');
    if (/[一-鿿]/.test(bare)) console.warn('読み方のない漢字があります:', bare);
    return s;
  }

  // 学年の表示：「年」を習っていれば「4年」、1年生は「1ねん」
  function gradeLabel(grade, viewerGrade) {
    if (viewerGrade === 'none') return `${grade}年`;
    if (viewerGrade === 'all') return `${grade}ねん`;
    return learned('年', viewerGrade) ? `${grade}年` : `${grade}ねん`;
  }

  return { render, learned, gradeLabel, gradeOf, fixYomi };
})();
