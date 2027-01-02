/* フランス語の処理: 単語分割・活用形の生成・辞書引き（通信なし） */
const Lang = (() => {
  const POS = { d: '限定詞', p: '前置詞', c: '接続詞', r: '代名詞', b: '副詞', a: '形容詞', m: '男性名詞', f: '女性名詞', M: '名詞', v: '動詞', N: '固有名詞', x: '表現' };

  /* ---------- 動詞の活用 ----------
     語尾が一致する中で最も長い見出しを使う（apprendre → prendre）。
     現在形6つ | 未来の語幹 | 過去分詞 | 接続法の語幹[,nous/vous の語幹] | 単純過去 il,ils | 現在分詞（不規則のみ） */
  const IRR = {
    'être': 'suis es est sommes êtes sont|ser|été|-|fut,furent|étant',
    'avoir': 'ai as a avons avez ont|aur|eu|-|eut,eurent|ayant',
    'aller': 'vais vas va allons allez vont|ir|allé|aill,all|alla,allèrent',
    'faire': 'fais fais fait faisons faites font|fer|fait|fass,fass|fit,firent',
    'pouvoir': 'peux peux peut pouvons pouvez peuvent|pourr|pu|puiss,puiss|put,purent',
    'vouloir': 'veux veux veut voulons voulez veulent|voudr|voulu|veuill,voul|voulut,voulurent',
    'devoir': 'dois dois doit devons devez doivent|devr|dû|doiv|dut,durent',
    'savoir': 'sais sais sait savons savez savent|saur|su|sach,sach|sut,surent|sachant',
    'falloir': '- - faut - - -|faudr|fallu|faill|fallut,-',
    'valoir': 'vaux vaux vaut valons valez valent|vaudr|valu|vaill,val|valut,valurent',
    'voir': 'vois vois voit voyons voyez voient|verr|vu|voi|vit,virent',
    'prévoir': 'prévois prévois prévoit prévoyons prévoyez prévoient|prévoir|prévu|prévoi|prévit,prévirent',
    'cevoir': 'çois çois çoit cevons cevez çoivent|cevr|çu|çoiv|çut,çurent',
    'dire': 'dis dis dit disons dites disent|dir|dit|dis|dit,dirent',
    'interdire': 'interdis interdis interdit interdisons interdisez interdisent|interdir|interdit|interdis|interdit,interdirent',
    'lire': 'lis lis lit lisons lisez lisent|lir|lu|lis|lut,lurent',
    'crire': 'cris cris crit crivons crivez crivent|crir|crit|criv|crivit,crivirent',
    'rire': 'ris ris rit rions riez rient|rir|ri|ri|rit,rirent',
    'suffire': 'suffis suffis suffit suffisons suffisez suffisent|suffir|suffi|suffis|suffit,suffirent',
    'uire': 'uis uis uit uisons uisez uisent|uir|uit|uis|uisit,uisirent',
    'croire': 'crois crois croit croyons croyez croient|croir|cru|croi|crut,crurent',
    'boire': 'bois bois boit buvons buvez boivent|boir|bu|boiv|but,burent',
    'plaire': 'plais plais plaît plaisons plaisez plaisent|plair|plu|plais|plut,plurent',
    'taire': 'tais tais tait taisons taisez taisent|tair|tu|tais|tut,turent',
    'prendre': 'prends prends prend prenons prenez prennent|prendr|pris|prenn|prit,prirent',
    'mettre': 'mets mets met mettons mettez mettent|mettr|mis|mett|mit,mirent',
    'battre': 'bats bats bat battons battez battent|battr|battu|batt|battit,battirent',
    'venir': 'viens viens vient venons venez viennent|viendr|venu|vienn|vint,vinrent',
    'tenir': 'tiens tiens tient tenons tenez tiennent|tiendr|tenu|tienn|tint,tinrent',
    'partir': 'pars pars part partons partez partent|partir|parti|part|partit,partirent',
    'sortir': 'sors sors sort sortons sortez sortent|sortir|sorti|sort|sortit,sortirent',
    'sentir': 'sens sens sent sentons sentez sentent|sentir|senti|sent|sentit,sentirent',
    'servir': 'sers sers sert servons servez servent|servir|servi|serv|servit,servirent',
    'dormir': 'dors dors dort dormons dormez dorment|dormir|dormi|dorm|dormit,dormirent',
    'mourir': 'meurs meurs meurt mourons mourez meurent|mourr|mort|meur|mourut,moururent',
    'courir': 'cours cours court courons courez courent|courr|couru|cour|courut,coururent',
    'uvrir': 'uvre uvres uvre uvrons uvrez uvrent|uvrir|uvert|uvr|uvrit,uvrirent',
    'ffrir': 'ffre ffres ffre ffrons ffrez ffrent|ffrir|ffert|ffr|ffrit,ffrirent',
    'cueillir': 'cueille cueilles cueille cueillons cueillez cueillent|cueiller|cueilli|cueill|cueillit,cueillirent',
    'fuir': 'fuis fuis fuit fuyons fuyez fuient|fuir|fui|fui|fuit,fuirent',
    'connaître': 'connais connais connaît connaissons connaissez connaissent|connaîtr|connu|connaiss|connut,connurent',
    'paraître': 'parais parais paraît paraissons paraissez paraissent|paraîtr|paru|paraiss|parut,parurent',
    'naître': 'nais nais naît naissons naissez naissent|naîtr|né|naiss|naquit,naquirent',
    'croître': 'crois crois croît croissons croissez croissent|croîtr|cru|croiss|crut,crurent',
    'vivre': 'vis vis vit vivons vivez vivent|vivr|vécu|viv|vécut,vécurent',
    'suivre': 'suis suis suit suivons suivez suivent|suivr|suivi|suiv|suivit,suivirent',
    'indre': 'ins ins int ignons ignez ignent|indr|int|ign|ignit,ignirent',
    'vaincre': 'vaincs vaincs vainc vainquons vainquez vainquent|vaincr|vaincu|vainqu|vainquit,vainquirent',
    'clure': 'clus clus clut cluons cluez cluent|clur|clu|clu|clut,clurent',
    'inclure': 'inclus inclus inclut incluons incluez incluent|inclur|inclus|inclu|inclut,inclurent',
    'résoudre': 'résous résous résout résolvons résolvez résolvent|résoudr|résolu|résolv|résolut,résolurent',
    'traire': 'trais trais trait trayons trayez traient|trair|trait|trai|-,-',
  };
  const DOUBLE = new Set(['appeler', 'rappeler', 'jeter', 'rejeter', 'projeter', 'renouveler']);
  const T = { pr: '直説法現在', im: '半過去', fu: '単純未来', co: '条件法現在', su: '接続法現在', ps: '単純過去', si: '接続法半過去', pp: '過去分詞', ap: '現在分詞' };
  const P6 = [0, 1, 2, 3, 4, 5];
  const E = {
    im: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
    fu: ['ai', 'as', 'a', 'ons', 'ez', 'ont'],
  };

  function conjugate(inf) {
    const out = [];                                   // [形, 時制, 人称(0-5) または 性数]
    const add = (f, t, p) => { if (f && !f.includes('-')) out.push([f, t, p]); };
    let pres, fut, pps, subj, ps, ap, imp;

    const key = Object.keys(IRR).filter(k => inf.endsWith(k)).sort((a, b) => b.length - a.length)[0];
    if (key) {
      const pre = inf.slice(0, -key.length);
      const [p, f, pp, s, past, part] = IRR[key].split('|');
      pres = p.split(' ').map(x => x === '-' ? '' : pre + x);
      fut = [pre + f]; pps = pre + pp;
      imp = key === 'être' ? 'ét' : key === 'falloir' ? 'fall' : pres[3].replace(/ons$/, '');
      ap = part ? pre + part : key === 'falloir' ? '' : imp + 'ant';
      ps = past.split(',').map(x => x === '-' ? '' : pre + x);
      if (key === 'être') subj = ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'];
      else if (key === 'avoir') subj = ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'];
      else {
        const [a, b] = s.split(',').map(x => pre + x), n = b || imp;
        subj = [a + 'e', a + 'es', a + 'e', n + 'ions', n + 'iez', a + 'ent'];
      }
    } else if (inf.endsWith('er')) {
      const st = inf.slice(0, -2);
      let hard = [st];                                // 語尾が発音されない形の語幹
      fut = [inf];
      if (DOUBLE.has(inf)) { hard = [st + st.slice(-1)]; fut = [hard[0] + 'er']; }
      else if (/yer$/.test(inf)) {
        const i = st.slice(0, -1) + 'i';
        hard = /ayer$/.test(inf) ? [i, st] : [i];
        fut = /envoyer$/.test(inf) ? [inf.replace(/envoyer$/, 'enverr')] : hard.map(h => h + 'er');
      } else if (/e[^aeiouyéèêàâîïôûù]$/.test(st)) { hard = [st.replace(/e(.)$/, 'è$1')]; fut = [hard[0] + 'er']; }
      else if (/é(gu|qu|[^aeiouyéèêàâîïôûù]{1,2})$/.test(st)) { hard = [st.replace(/é([^é]+)$/, 'è$1')]; fut = [inf, hard[0] + 'er']; }
      const soft = /g$/.test(st) ? st + 'e' : /c$/.test(st) ? st.slice(0, -1) + 'ç' : st;   // a / o の前
      pres = [hard[0] + 'e', hard[0] + 'es', hard[0] + 'e', soft + 'ons', st + 'ez', hard[0] + 'ent'];
      if (hard[1]) ['e', 'es', 'e', , , 'ent'].forEach((x, i) => add(hard[1] + x, 'pr', i));
      subj = [hard[0] + 'e', hard[0] + 'es', hard[0] + 'e', st + 'ions', st + 'iez', hard[0] + 'ent'];
      pps = st + 'é'; ap = soft + 'ant'; ps = [soft + 'a', st + 'èrent'];
      imp = null;
      E.im.forEach((x, i) => add((i === 3 || i === 4 ? st : soft) + x, 'im', i));
    } else if (inf.endsWith('ir')) {
      const st = inf.slice(0, -1);
      pres = [st + 's', st + 's', st + 't', st + 'ssons', st + 'ssez', st + 'ssent'];
      fut = [inf]; pps = st; imp = st + 'ss'; ap = imp + 'ant'; ps = [st + 't', st + 'rent'];
      subj = [imp + 'e', imp + 'es', imp + 'e', imp + 'ions', imp + 'iez', imp + 'ent'];
    } else if (inf.endsWith('re')) {
      const st = inf.slice(0, -2);
      pres = [st + 's', st + 's', /[dt]$/.test(st) ? st : st + 't', st + 'ons', st + 'ez', st + 'ent'];
      fut = [st + 'r']; pps = st + 'u'; imp = st; ap = st + 'ant'; ps = [st + 'it', st + 'irent'];
      subj = [st + 'e', st + 'es', st + 'e', st + 'ions', st + 'iez', st + 'ent'];
    } else return out;

    pres.forEach((f, i) => add(f, 'pr', i));
    if (imp) E.im.forEach((x, i) => add(imp + x, 'im', i));
    fut.forEach(s => {
      E.fu.forEach((x, i) => add(s + x, 'fu', i));
      E.im.forEach((x, i) => add(s + x, 'co', i));
    });
    subj.forEach((f, i) => add(f, 'su', i));
    add(ps[0], 'ps', 2); add(ps[1], 'ps', 5);
    add(ap, 'ap', null);
    const b = pps === 'dû' ? 'du' : pps;
    if (pps !== 'dû') add(pps, 'pp', ''); else add('dû', 'pp', '');
    if (!['été', 'pu', 'fallu', 'plu', 'ri', 'suffi', 'dormi'].includes(pps)) {
      add(b + 'e', 'pp', '女性形');
      add(b + 'es', 'pp', '女性形・複数');
      if (!/s$/.test(b)) add(b + 's', 'pp', '複数形');
    }
    // 小説でよく出る形: 単純過去の je・nous・vous（fis, fîmes）と、接続法半過去の il・ils（eût, allât）
    if (/a$/.test(ps[0])) { const b = ps[0].slice(0, -1); add(b + 'ai', 'ps', 0); add(b + 'âmes', 'ps', 3); add(b + 'âtes', 'ps', 4); add(b + 'ât', 'si', 2); add(b + 'assent', 'si', 5); }
    else if (/[iu]n?t$/.test(ps[0])) {
      const b = ps[0].slice(0, -1), hat = b.replace(/[iu](?=n?$)/, c => c === 'i' ? 'î' : 'û');
      add(b + 's', 'ps', 0); add(b + 's', 'ps', 1); add(hat + 'mes', 'ps', 3); add(hat + 'tes', 'ps', 4); add(hat + 't', 'si', 2); add(b + 'ssent', 'si', 5);
    }
    return out;
  }

  /* ---------- 名詞・形容詞の変化 ---------- */
  const PLUS_E = new Set(['meilleur', 'majeur', 'mineur', 'supérieur', 'inférieur', 'extérieur', 'intérieur']);
  function plural(w) {
    if (/[sxz]$/.test(w)) return w;
    if (/al$/.test(w)) return w.slice(0, -2) + 'aux';
    if (/(au|eu)$/.test(w) && w !== 'bleu') return w + 'x';
    return w + 's';
  }
  function feminine(w) {
    if (/e$/.test(w)) return w;
    if (PLUS_E.has(w)) return w + 'e';
    if (/eux$|eur$/.test(w)) return w.slice(0, -1) + 'se';
    if (/f$/.test(w)) return w.slice(0, -1) + 've';
    if (/er$/.test(w)) return w.slice(0, -2) + 'ère';
    if (/(el|en|on)$/.test(w)) return w + w.slice(-1) + 'e';
    return w + 'e';
  }
  function inflect(e) {
    const out = [], add = (f, l) => { if (f !== e.lemma) out.push([f, l]); };
    if (e.pos === 'a' || e.pos === 'M') {
      if (e.extra.length > 1) { e.extra.forEach(f => add(f, '変化形')); add(plural(e.lemma), '男性形・複数'); }
      else {
        const fem = e.extra[0] || feminine(e.lemma);
        add(fem, '女性形');
        add(plural(e.lemma), fem === e.lemma ? '複数形' : '男性形・複数');
        if (fem !== e.lemma) add(plural(fem), '女性形・複数');
      }
    } else if (e.pos === 'm' || e.pos === 'f') {
      const x = e.extra[0];
      if (x && /x$/.test(x)) add(x, '複数形');
      else {
        add(plural(e.lemma), '複数形');
        if (x) { add(x, '女性形'); add(plural(x), '女性形・複数'); }
      }
    } else e.extra.forEach(f => add(f, '変化形'));
    return out;
  }

  /* ---------- 索引 ---------- */
  let index = null, entries = null;
  function build(src) {
    entries = []; index = new Map();
    const put = (form, hit) => {
      const list = index.get(form) || [];
      const same = list.find(h => h.e === hit.e);
      if (same) { if (!same.exact) same.tags.push(...hit.tags); } else list.push(hit);
      index.set(form, list);
    };
    src.trim().split('\n').forEach((line, i) => {
      const [lemma, pos, en, ja, extra] = line.split(';');
      const e = { lemma, pos, en, ja, extra: extra ? extra.split(' ') : [], i };
      entries.push(e);
      put(lemma, { e, exact: true, tags: [] });
      if (pos === 'v') conjugate(lemma).forEach(([f, t, p]) => put(f, { e, exact: false, tags: [[t, p]] }));
      else inflect(e).forEach(([f, l]) => put(f, { e, exact: false, tags: [l] }));
    });
    // 文語だけの形は、ほかの語のふつうの形より後ろに置く（je vis = vivre の現在形が先、voir の単純過去が後）
    const bookish = h => !h.exact && h.tags.length > 0 && h.tags.every(t => t[0] === 'si' || (t[0] === 'ps' && t[1] !== 2 && t[1] !== 5)) ? 1 : 0;
    for (const list of index.values()) list.sort((a, b) => bookish(a) - bookish(b) || a.e.i - b.e.i);
  }

  function describe(tags) {
    if (!tags.length) return '';
    if (typeof tags[0] === 'string') return tags[0];
    const by = new Map();
    tags.forEach(([t, p]) => { if (!by.has(t)) by.set(t, new Set()); by.get(t).add(p); });
    const parts = [...by].map(([t, ps]) => {
      if (t === 'ap') return T.ap;
      if (t === 'pp') { const l = [...ps][0]; return T.pp + (l ? `（${l}）` : ''); }
      const sg = P6.filter(i => i < 3 && ps.has(i)).map(i => i + 1), pl = P6.filter(i => i > 2 && ps.has(i)).map(i => i - 2);
      return T[t] + '・' + [sg.length && sg.join('/') + '人称単数', pl.length && pl.join('/') + '人称複数'].filter(Boolean).join('、');
    });
    return parts.slice(0, 2).join(' ／ ');
  }

  const ELISION = { "l'": ['le', 'la'], "d'": ['de'], "qu'": ['que'], "j'": ['je'], "n'": ['ne'], "s'": ['se', 'si'], "m'": ['me'], "t'": ['te'], "c'": ['ce'], "jusqu'": ['jusque'], "lorsqu'": ['lorsque'], "puisqu'": ['puisque'], "quoiqu'": ['quoique'], "quelqu'": ['quelque'] };
  const norm = s => s.normalize('NFC').replace(/[’ʼ]/g, "'").replace(/[‑‐]/g, '-');

  /* 単語 → 候補の配列（優先順）。見つからなければ空配列 */
  function lookup(raw) {
    const w = norm(raw), lo = w.toLowerCase();
    if (ELISION[lo]) return ELISION[lo].flatMap(l => index.get(l).slice(0, 1)).map(h => ({ ...h.e, note: '母音の前の省略形' }));
    const cap = w !== lo;
    const list = [...((cap && index.get(w)) || []), ...(index.get(lo) || [])];
    const seen = new Set();
    return list.filter(h => !seen.has(h.e) && seen.add(h.e)).slice(0, 3)
      .map(h => ({ ...h.e, note: h.exact ? '' : describe(h.tags) }));
  }

  /* 続いた語 → 辞書に載っていそうな形。元の形に近い順
     a eu lieu → avoir lieu ／ s'est rendu compte → se rendre compte ／ en raison du → en raison de */
  const SELF = new Set(['me', 'te', 'se', 'nous', 'vous', "m'", "t'", "s'"]);
  const TAIL = { "d'": 'de', du: 'de', des: 'de', au: 'à', aux: 'à' };
  const SUBJECT = new Set(["j'", 'je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles']);
  const BETWEEN = new Set(["n'", 'ne', 'pas', 'plus', 'jamais', 'déjà', 'toujours', 'encore', 'aussi', 'également', 'souvent', 'bien', 'donc']);   // 言い回しの間に入りやすい語
  function join(ws) {
    return ws.map((w, i) => {
      const next = ws[i + 1];
      if (!next) return w;
      if (w === 'se' || w === "s'") return /^[aeiouyhàâéèêîïôûœ]/.test(next) ? "s'" : 'se ';
      return /'$/.test(w) ? w : w + ' ';
    }).join('');
  }
  function phrase(words) {
    // 文頭の大文字は小文字にし、途中の大文字（coup d'État）は残す
    const ws = words.map((w, i) => i ? norm(w) : norm(w).toLowerCase()), hits = w => index.get(w) || index.get(w.toLowerCase()) || [];
    const aux = w => hits(w).some(h => h.e.lemma === 'avoir' || h.e.lemma === 'être');
    const pp = w => hits(w).some(h => h.e.pos === 'v' && h.tags.some(t => t[0] === 'pp'));
    const seqs = [ws], bare = ws.filter(w => !BETWEEN.has(w));
    if (bare.length < ws.length) seqs.push(bare);
    if (SUBJECT.has(ws[0])) seqs.push(bare.slice(1));
    for (const s of seqs) {                                // 複合過去・受け身の助動詞を外す（seqs は増えながら回る）
      const i = s.findIndex((w, k) => k + 1 < s.length && aux(w) && pp(s[k + 1]));
      if (i >= 0) seqs.push(s.filter((_, k) => k !== i));
    }
    const found = [];
    seqs.forEach((s, k) => {
      let list = [{ ws: [], n: k / 10 }];                  // n = 変えた語の数
      s.forEach((w, i) => {
        const base = hits(w).filter(h => !h.exact).map(h => h.e).slice(0, 2);
        const alt = [...new Set([
          ...base.map(e => e.lemma),
          ...(s[0] === 'il' ? base.filter(e => e.pos === 'v').flatMap(e => conjugate(e.lemma).filter(f => f[1] === 'pr' && f[2] === 2).map(f => f[0])) : []),   // il y avait → il y a
          ...(/..[^s]s$|..x$/.test(w) && !hits(w).some(h => h.exact) ? [w.slice(0, -1)] : []),
          ...(i === 0 && s === ws && norm(words[0]) !== w ? [norm(words[0])] : []),
          ...(SELF.has(w) ? ['se'] : []),
          ...(i === s.length - 1 && TAIL[w] ? [TAIL[w]] : []),
        ])].filter(x => x !== w);
        list = list.flatMap(p => [{ ws: [...p.ws, w], n: p.n }, ...alt.map(a => ({ ws: [...p.ws, a], n: p.n + 1 }))]).sort((a, b) => a.n - b.n).slice(0, 60);
      });
      for (const p of list) {
        const last = p.ws[p.ws.length - 1];
        found.push(p);
        if (last === 'de' || last === 'à') found.push({ ws: p.ws.slice(0, -1), n: p.n + 1.5 });
        else found.push({ ws: [...p.ws, 'de'], n: p.n + 1.5 }, { ws: [...p.ws, 'à'], n: p.n + 1.5 });
      }
    });
    return [...new Set(found.filter(p => p.ws.length > 1).sort((a, b) => a.n - b.n).map(p => join(p.ws)))];
  }

  /* ---------- 単語分割 ---------- */
  const TOKEN = /aujourd['’]hui|quelqu['’]une?s?(?!\p{L})|(?:jusqu|lorsqu|puisqu|quoiqu|quelqu|qu|[cdjlmnst])['’](?=[\p{L}«"“])|\p{L}[\p{L}\p{M}]*(?:[-‑‐]\p{L}+)*/giu;
  const INVERT = /^(.+?)([-‑‐](?:t[-‑‐])?)(ils?|elles?|on|je|tu|nous|vous|ce|les?|la|lui|leur|moi|toi|y|en)$/i;
  const DEMO = /^(.+?)([-‑‐](?:là|ci))$/i;
  const KEEP = new Set(['rendez-vous', 'peut-être', 'vis-à-vis']);
  function tokenize(text) {
    const out = [];
    let pos = 0;
    const push = (word, s) => { if (s) out.push({ word, s, at: pos }); pos += s.length; };
    for (const m of text.matchAll(TOKEN)) {
      push(false, text.slice(pos, m.index));
      const s = m[0], lo = norm(s).toLowerCase();
      if (s.length === 1 && !/[aàyôo]/i.test(s)) { push(false, s); continue; }
      let r;
      if (/[-‑‐]/.test(s) && !KEEP.has(lo) && !index.has(lo) && !index.has(norm(s))) {
        if ((r = s.match(INVERT))) { push(true, r[1]); push(false, r[2]); push(true, r[3]); continue; }
        if ((r = s.match(DEMO))) { push(true, r[1]); push(false, r[2]); continue; }
      }
      push(true, s);
    }
    push(false, text.slice(pos));
    return out;
  }

  /* 文に区切る（訳を頼む単位・例文の切り出しに使う） */
  function sentences(text) {
    const parts = text.match(/[^.!?…]+(?:[.!?…]+["»”’)\s]*|$)/g) || [text];
    const out = [];
    for (const p of parts) {
      const prev = out[out.length - 1];
      // 「M.」「3.5」や短い切れ端は前につなぐ
      if (prev && (/(?:^|[\s(«"])(?:M|MM|Mme|Mgr|Dr|St|Ste|[A-Z])\.\s*$/.test(prev) || /\d\.$/.test(prev) || p.trim().length < 12 || /^\s*[a-zà-ÿ]/.test(p))) out[out.length - 1] += p;
      else out.push(p);
    }
    return out;
  }

  const fold = s => norm(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').trim();
  /* 解答の判定: 'exact' | 'accent'（アクセント違いだけ）| 'wrong' */
  function grade(answer, target) {
    const strip = s => norm(s).toLowerCase().trim().replace(/\s+/g, ' ').replace(/^(?:(?:le|la|les|un|une|des|se) |(?:l|s)')(?=.)/, '');
    const a = strip(answer), t = strip(target);
    if (!a) return 'wrong';
    if (a === t || norm(answer).toLowerCase().trim() === norm(target).toLowerCase()) return 'exact';
    return fold(a) === fold(t) ? 'accent' : 'wrong';
  }

  /* 品詞名・活用の説明（日本語）を英語にする */
  const GRAM = { 限定詞: 'determiner', 前置詞: 'preposition', 接続詞: 'conjunction', 代名詞: 'pronoun', 副詞: 'adverb', 形容詞: 'adjective', 男性名詞: 'masculine noun', 女性名詞: 'feminine noun', 固有名詞: 'proper noun', 名詞: 'noun', 動詞: 'verb', 間投詞: 'interjection', 表現: 'expression',
    直説法現在: 'present', 半過去: 'imperfect', 単純未来: 'future', 条件法現在: 'conditional', 接続法現在: 'subjunctive', 単純過去: 'simple past', 接続法半過去: 'imperfect subjunctive', 過去分詞: 'past participle', 現在分詞: 'present participle',
    女性形: 'feminine', 男性形: 'masculine', 複数形: 'plural', 変化形: 'inflected form', 母音の前の省略形: 'shortened form before a vowel' };
  const gramRe = new RegExp(Object.keys(GRAM).sort((a, b) => b.length - a.length).join('|'), 'g');
  const gramEn = s => s.replace(/([\d/]+)人称(単数|複数)/g, (_, p, n) => p.replace(/\d/g, d => ['1st', '2nd', '3rd'][d - 1]) + ' person ' + (n === '単数' ? 'singular' : 'plural'))
    .replace(/・複数/g, ' plural').replace(/（/g, ' (').replace(/）/g, ')').replace(/ ／ /g, ' / ').replace(/[・、]/g, ', ').replace(gramRe, w => GRAM[w]);

  return { POS, gramEn, build, lookup, phrase, tokenize, sentences, grade, conjugate, norm, size: () => entries.length };
})();
if (typeof module !== 'undefined') module.exports = Lang;
