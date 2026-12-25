/* 画面と通信。外から来た文字列は必ず textContent 経由で入れる（innerHTML は使わない） */
(() => {
  'use strict';
  Lang.build(DICT_SRC);

  /* ---------- 小道具 ---------- */
  const $ = id => document.getElementById(id);
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat().filter(x => x != null && x !== false));
    return el;
  };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('fnews.' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('fnews.' + k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  const DAY = 864e5;
  const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const midnight = (plus = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + plus); return d.getTime(); };
  const jaDate = t => { const d = new Date(t); return isNaN(d) ? '' : `${d.getMonth() + 1}月${d.getDate()}日`; };

  /* ---------- 状態 ---------- */
  const SOURCES = [
    { id: 'tv5monde', name: 'TV5MONDE Info', about: '国際放送。記事の全文を読める', url: 'https://information.tv5monde.com/rss.xml' },
    { id: 'france24', name: 'France 24', about: '国際ニュース。要約のみ', url: 'https://www.france24.com/fr/rss' },
    { id: 'rfi', name: 'RFI', about: 'ラジオ・フランス・アンテルナショナル。要約のみ', url: 'https://www.rfi.fr/fr/rss' },
    { id: 'lemonde', name: 'Le Monde', about: '全国紙。要約のみ', url: 'https://www.lemonde.fr/rss/une.xml' },
    { id: 'lefigaro', name: 'Le Figaro', about: '全国紙。要約のみ', url: 'https://www.lefigaro.fr/rss/figaro_actualites.xml' },
    { id: 'liberation', name: 'Libération', about: '全国紙。要約のみ', url: 'https://www.liberation.fr/arc/outboundfeeds/rss-all/collection/accueil-une/?outputType=xml' },
    { id: 'nouvelobs', name: 'Le Nouvel Obs', about: '週刊誌。要約のみ', url: 'https://www.nouvelobs.com/a-la-une/rss.xml' },
    { id: 'lesechos', name: 'Les Échos', about: '経済紙。要約のみ', url: 'https://services.lesechos.fr/rss/les-echos-economie.xml' },
    { id: 'rts', name: 'RTS Info', about: 'スイスの公共放送。要約のみ', url: 'https://www.rts.ch/info/suisse/?format=rss/news' },
  ];
  let cards = store.get('cards', []);
  let settings = store.get('settings', { src: 'mix' });
  let progress = store.get('progress', {});           // { id, para }
  let streak = store.get('streak', { n: 0, last: '' });
  let wordCache = store.get('words', {}), paraCache = store.get('paras', {});
  let articles = [], art = null, para = 0, notice = '';
  const LOCAL = LOCAL_ARTICLES.map(a => ({ id: a.id, title: a.title, source: a.source, local: true, paras: a.paragraphs.map(p => p.fr), tr: a.paragraphs }));

  const saveCards = () => { if (!store.set('cards', cards)) alert('ブラウザの保存領域がいっぱいで、単語を保存できませんでした。'); header(); };
  const dueCards = () => cards.filter(c => c.due <= Date.now());
  const keepLast = (o, n) => Object.fromEntries(Object.entries(o).slice(-n));

  /* ---------- 通信 ---------- */
  async function get(url, type = 'json', ms = 9000) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try {
      const r = await fetch(url, { signal: ac.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r[type]();
    } finally { clearTimeout(t); }
  }

  /* 記事の HTML → 段落の配列 */
  const SKIP = /browser doesn.t support|^(?:à )?(?:lire|voir|écouter|regarder)(?: aussi| également| la suite)?\s*[:>»]|^lire la suite|^par .{0,70}(?:agences?|afp|reuters)\s*$/i;
  function paragraphs(html) {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.querySelectorAll('script,style,figure,iframe,video,audio,noscript').forEach(x => x.remove());
    doc.querySelectorAll('br').forEach(x => x.replaceWith(' '));
    // 配信元が二重にエスケープした &nbsp; などを戻す
    const clean = s => (/&(?:[a-z]+|#\d+);/i.test(s) ? plain(s) : s).replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim();
    const block = 'p,div,li,blockquote,h2,h3';
    let ps = [...doc.body.querySelectorAll(block)].filter(x => !x.querySelector(block)).map(x => clean(x.textContent));
    if (!ps.some(p => p.length >= 40)) ps = [clean(doc.body.textContent)];
    const out = [], seen = new Set();
    for (const p of ps) {
      if (p.length < 25 || SKIP.test(p) || seen.has(p)) continue;
      seen.add(p);
      if (p.length <= 520) { out.push(p); continue; }
      let cur = '';
      for (const s of Lang.sentences(p)) {
        if (cur && (cur + s).length > 420) { out.push(cur.trim()); cur = ''; }
        cur += s;
      }
      if (cur.trim()) out.push(cur.trim());
    }
    return out;
  }
  const plain = s => new DOMParser().parseFromString(s || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();

  async function fetchFeed(src, force) {
    const cached = store.get('feed.' + src.id);
    if (!force && cached && cached.day === dayKey()) return cached.items;
    let raw;
    try {
      const d = await get('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(src.url));
      if (d.status !== 'ok') throw new Error(d.message || 'rss2json');
      raw = d.items.map(i => ({ title: i.title, link: i.link, date: Date.parse(String(i.pubDate).replace(' ', 'T') + 'Z'), html: (i.content || '').length > (i.description || '').length ? i.content : i.description }));
    } catch (e) {
      try {
        const doc = new DOMParser().parseFromString(await get('https://api.allorigins.win/raw?url=' + encodeURIComponent(src.url), 'text'), 'text/xml');
        const tx = (n, t) => n.getElementsByTagName(t)[0]?.textContent || '';
        raw = [...doc.getElementsByTagName('item')].slice(0, 10).map(n => ({ title: tx(n, 'title'), link: tx(n, 'link'), date: Date.parse(tx(n, 'pubDate')), html: tx(n, 'content:encoded') || tx(n, 'description') }));
        if (!raw.length) throw e;
      } catch { if (cached) return cached.items; throw e; }
    }
    const items = raw.map(i => ({ id: src.id + ':' + i.link, title: plain(i.title), source: src.name, date: i.date || null, url: /^https?:\/\//.test(i.link) ? i.link : '', paras: paragraphs(i.html) })).filter(a => a.title && a.paras.length);
    store.set('feed.' + src.id, { day: dayKey(), items });
    return items;
  }
  /* おまかせ: 全文が読める TV5MONDE ＋ 日替わりの2つ */
  function todaysSources() {
    if (settings.src !== 'mix') return SOURCES.filter(s => s.id === settings.src);
    const rest = SOURCES.slice(1), n = Math.floor(midnight() / DAY);
    return [SOURCES[0], rest[(n * 2) % rest.length], rest[(n * 2 + 1) % rest.length]];
  }
  async function load(force) {
    notice = ''; art = null;
    $('view').replaceChildren(h('p', { class: 'note' }, 'ニュースを読み込んでいます…'));
    const srcs = todaysSources(), mix = settings.src === 'mix';
    const res = await Promise.allSettled(srcs.map(s => fetchFeed(s, force)));
    const got = res.flatMap((r, i) => r.status !== 'fulfilled' ? [] : [...r.value].sort((a, b) => (b.paras.length > 2) - (a.paras.length > 2)).slice(0, mix ? (i ? 3 : 4) : 10));
    const failed = srcs.filter((_, i) => res[i].status !== 'fulfilled').map(s => s.name);
    if (!got.length) notice = 'ニュースを取得できませんでした。内蔵の読み物を表示しています。';
    else if (failed.length) notice = `${failed.join('、')} は取得できませんでした。`;
    articles = [...got, ...LOCAL];
    const i = articles.findIndex(a => a.id === progress.id);
    open(i < 0 ? articles[0] : articles[i], i < 0 ? 0 : progress.para);
  }

  /* ---------- 翻訳 ---------- */
  class QuotaError extends Error {}
  /* word=true: 利用者投稿の訳は1語だと外れやすい（administré → Medicinal Product）ので、機械翻訳の結果を優先する */
  async function mymemory(text, to, word) {
    const d = await get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=fr|${to}`);
    const t = plain(d.responseData?.translatedText);
    if (d.quotaFinished || Number(d.responseStatus) === 429 || /MYMEMORY WARNING/i.test(t)) throw new QuotaError();
    if (Number(d.responseStatus) !== 200 || !t || /QUERY LENGTH LIMIT|INVALID (?:TARGET|SOURCE)/i.test(t)) throw new Error('mymemory');
    if (word) {
      const near = (d.matches || []).filter(m => m.match >= 0.8 && m.translation);
      const best = near.find(m => m['created-by'] === 'MT!') || near.sort((a, b) => Number(b.quality) - Number(a.quality))[0];
      if (best) return plain(best.translation);
    }
    return t;
  }

  const WPOS = { verbe: '動詞', nom: '名詞', adjectif: '形容詞', 'adjectif possessif': '限定詞', adverbe: '副詞', 'nom propre': '固有名詞', prénom: '固有名詞', 'nom de famille': '固有名詞', préposition: '前置詞', conjonction: '接続詞', interjection: '間投詞', pronom: '代名詞', locution: '表現' };
  async function wiktionnaire(titles) {
    const d = await get('https://fr.wiktionary.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&formatversion=2&origin=*&titles=' + encodeURIComponent(titles.join('|')));
    for (const t of titles) {
      const src = d.query?.pages?.find(p => p.title === t)?.revisions?.[0]?.slots?.main?.content || '';
      const fr = src.match(/==\s*\{\{langue\|fr\}\}\s*==([\s\S]*?)(?=\n==\s*\{\{langue\||$)/)?.[1];
      if (!fr) continue;
      // 品詞の節ごとに切り、活用形・複数形などの節（flexion）では元の語を拾う
      const secs = fr.split(/(?=^===\s*\{\{S\|)/m).map(s => ({ s, m: s.match(/^===\s*\{\{S\|([^}|]+)\|fr([^}]*)\}\}/) })).filter(x => x.m && WPOS[x.m[1].trim()]);
      const main = secs.find(x => !/flexion/.test(x.m[2]));
      const flex = secs.find(x => /flexion/.test(x.m[2]));
      const pick = lang => [...new Set([...(main?.s || '').matchAll(new RegExp(`\\{\\{trad[+-]*\\|${lang}\\|([^}|]+)`, 'g'))].map(m => m[1].replace(/[[\]]/g, '').trim()))].slice(0, 3);
      const base = flex?.s.match(/^#\s.*(?:du verbe|de|d[’'])[’' ]*\[\[([^\]|#]+)/im)?.[1];
      return { title: t, pos: WPOS[(main || flex)?.m[1].trim()] || '', en: pick('en'), ja: pick('ja'), base: base && base !== t ? base : null };
    }
    return null;
  }

  /* 内蔵辞書にない語。ウィクショナリー → 足りない言語だけ機械翻訳 */
  async function lookupOnline(raw) {
    const w = Lang.norm(raw), lo = w.toLowerCase();
    if (wordCache[w]) return wordCache[w];
    const titles = [...new Set([lo, w])];
    let e = await wiktionnaire(titles).catch(() => null);
    let note = '';
    for (let i = 0; e && !e.en.length && i < 2; i++) {
      // 活用形 → 原形。訳語欄のない「〜é」の形容詞は、もとの動詞も試す
      const guess = !e.base && /[^é]é$/.test(e.title), base = e.base || (guess ? e.title.slice(0, -1) + 'er' : null);
      if (!base) break;
      const inDict = Lang.lookup(base).filter(x => x.lemma === base);
      if (inDict.length) return (wordCache[w] = { ...inDict[0], note: '変化形' });
      const n = await wiktionnaire([base]).catch(() => null);
      if (guess && !n?.en.length) break;
      note = guess ? '過去分詞' : '変化形';
      e = n || { title: base, pos: e.pos, en: [], ja: [] };
    }
    const lemma = e?.title || lo;
    const out = { lemma: e ? lemma : w, posName: e?.pos || '', note, en: e?.en.join(', ') || '', ja: e?.ja.join('、') || '', mt: {} };
    if (out.posName === '動詞' && out.en) out.en = 'to ' + out.en;
    let quota = false;
    await Promise.all(['en', 'ja'].filter(l => !out[l]).map(async l => {
      try { out[l] = await mymemory(out.lemma, l, true); out.mt[l] = true; } catch (x) { quota ||= x instanceof QuotaError; }
    }));
    if (!out.en && !out.ja) throw quota ? new QuotaError() : new Error('not found');
    if (out.en && out.ja) { wordCache = keepLast({ ...wordCache, [w]: out }, 600); store.set('words', wordCache); }
    return out;
  }

  function chunks(text, max = 460) {
    const bytes = s => new TextEncoder().encode(s).length, out = [];
    let cur = '';
    for (const s of Lang.sentences(text).flatMap(s => bytes(s) > max ? s.match(/[^,;:]+(?:[,;:]+\s*|$)/g).flatMap(p => bytes(p) > max ? p.match(/.{1,200}(?:\s|$)/g) || [p] : p) : s)) {
      if (cur && bytes(cur + s) > max) { out.push(cur); cur = ''; }
      cur += s;
    }
    if (cur.trim()) out.push(cur);
    return out.map(s => s.trim());
  }
  async function translatePara(a, i) {
    if (a.tr) return { en: a.tr[i].en, ja: a.tr[i].ja };
    const key = a.id + '#' + i, text = a.paras[i];
    if (paraCache[key]?.fr === text) return { ...paraCache[key], mt: true };
    const cs = chunks(text);
    const [en, ja] = await Promise.all(['en', 'ja'].map(async l => { const r = []; for (const c of cs) r.push(await mymemory(c, l)); return r.join(l === 'ja' ? '' : ' '); }));
    paraCache = keepLast({ ...paraCache, [key]: { fr: text, en, ja } }, 60); store.set('paras', paraCache);
    return { en, ja, mt: true };
  }

  /* ---------- 英日の対訳表示（どの画面でも共通） ---------- */
  const two = (en, ja, mt = {}) => h('dl', { class: 'two' },
    h('dt', { class: 'en', 'aria-label': '英語' }, '英'), h('dd', { lang: 'en' }, en || '訳が見つかりませんでした', mt.en ? h('span', { class: 'mt', lang: 'ja' }, ' 機械翻訳') : ''),
    h('dt', { class: 'ja', 'aria-label': '日本語' }, '日'), h('dd', { lang: 'ja' }, ja || '訳が見つかりませんでした', mt.ja ? h('span', { class: 'mt' }, ' 機械翻訳') : ''));
  const posName = e => e.posName ?? Lang.POS[e.pos] ?? '';
  const enText = e => e.pos === 'v' ? 'to ' + e.en : e.en;

  /* ---------- 上の帯 ---------- */
  const todayText = () => `きょう保存した単語 ${cards.filter(c => dayKey(c.added) === dayKey()).length}`;
  function header() {
    if ($('today')) $('today').textContent = todayText();
    const n = dueCards().length;
    $('due').textContent = n || ''; $('count').textContent = cards.length || '';
    const alive = streak.last === dayKey() || streak.last === dayKey(midnight(-1));
    $('streak').textContent = alive && streak.n ? `連続 ${streak.n} 日` : '';
  }
  function markDone() {
    if (streak.last === dayKey()) return;
    streak = { n: streak.last === dayKey(midnight(-1)) ? streak.n + 1 : 1, last: dayKey() };
    store.set('streak', streak); header();
  }

  /* ---------- 読む画面 ---------- */
  const savedForms = () => new Set(cards.flatMap(c => [c.fr, ...(c.forms || [])]));
  function frText(text, tag, cls) {
    const saved = savedForms();
    return h(tag, { class: cls, lang: 'fr' }, Lang.tokenize(text).map(t => {
      if (!t.word) return t.s;
      const hit = Lang.lookup(t.s)[0], isSaved = saved.has(hit ? hit.lemma : Lang.norm(t.s).toLowerCase());
      const el = h('span', { class: 'w' + (isSaved ? ' saved' : ''), role: 'button', tabindex: '0' }, t.s);
      const go = () => tap(el, t, text);
      el.addEventListener('click', go);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      return el;
    }));
  }
  function open(a, p = 0) {
    art = a; para = Math.min(Math.max(p | 0, 0), a.paras.length);
    reader();
  }
  function go(p) { para = p; reader(); window.scrollTo(0, 0); $('view').focus({ preventScroll: true }); }

  function reader() {
    closePop();
    progress = { id: art.id, para }; store.set('progress', progress);
    const n = art.paras.length, end = para >= n;
    const pick = h('button', { class: 'pick', type: 'button', onclick: articleDialog },
      h('span', {}, [art.source, art.date && jaDate(art.date)].filter(Boolean).join('・')), h('span', { class: 'go' }, `記事を選ぶ（${articles.length}本）`));
    const kids = [pick, notice && h('p', { class: 'warn', role: 'status' }, notice),
      h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(para + 1, n) / n * 100}%` })),
      h('div', { class: 'pos' }, h('span', {}, end ? '読み終わりました' : `${para + 1} / ${n} 段落`), h('span', { id: 'today' }, todayText())),
      frText(art.title, 'h1', '')];
    if (end) {
      markDone();
      const due = dueCards().length, next = articles[(articles.indexOf(art) + 1) % articles.length];
      kids.push(h('div', { class: 'para' },
        h('p', { style: 'margin-top:0' }, due ? `復習する単語が ${due} 語あります。` : 'いま復習する単語はありません。'),
        h('div', { class: 'act', style: 'flex-wrap:wrap;margin-bottom:12px' },
          due > 0 && h('button', { class: 'btn main', type: 'button', onclick: startReview }, '復習する'),
          h('button', { class: 'btn' + (due ? '' : ' main'), type: 'button', onclick: () => { art = next; go(0); } }, '次の記事を読む'))));
    } else {
      const box = h('div', { class: 'ptr', 'aria-live': 'polite', hidden: true });
      const i = para, a = art;
      const btn = h('button', { type: 'button', 'aria-expanded': 'false', onclick: async () => {
        if (!box.hidden) { box.hidden = true; btn.textContent = 'この段落の訳を見る'; btn.setAttribute('aria-expanded', 'false'); return; }
        box.hidden = false; btn.textContent = '訳を閉じる'; btn.setAttribute('aria-expanded', 'true');
        if (box.dataset.ok) return;
        box.replaceChildren(h('span', { class: 'note' }, '翻訳しています…'));
        try {
          const t = await translatePara(a, i);
          box.replaceChildren(two(t.en, t.ja), t.mt ? h('span', { class: 'mt' }, '機械翻訳（MyMemory）です。不自然な訳や誤訳が混じることがあります。') : '');
          box.dataset.ok = '1';
        } catch (e) {
          const g = l => h('a', { href: `https://translate.google.com/?sl=fr&tl=${l}&op=translate&text=${encodeURIComponent(a.paras[i])}`, target: '_blank', rel: 'noopener noreferrer' }, l === 'en' ? '英語' : '日本語');
          box.replaceChildren(h('span', { class: 'note' }, e instanceof QuotaError ? 'きょうの無料翻訳の上限に達しました。' : '翻訳を取得できませんでした。', 'Google 翻訳で開く: ', g('en'), ' ／ ', g('ja')));
        }
      } }, 'この段落の訳を見る');
      kids.push(h('div', { class: 'para' }, frText(art.paras[para], 'p', 'fr'),
        h('div', { class: 'foot' }, btn, art.url && h('a', { href: art.url, target: '_blank', rel: 'noopener noreferrer' }, '元の記事')), box));
    }
    kids.push(h('div', { class: 'nav' }, h('div', {},
      h('button', { class: 'btn', type: 'button', disabled: para === 0, onclick: () => go(para - 1) }, '前へ'),
      !end && h('button', { class: 'btn main wide', type: 'button', onclick: () => go(para + 1) }, para === n - 1 ? '読み終える' : '次の段落'))));
    $('view').replaceChildren(...kids.filter(Boolean));
  }

  /* ---------- 単語の訳 ---------- */
  const pop = $('pop');
  let popWord = null, popSeq = 0;
  function closePop(refocus) {
    if (pop.hidden) return;
    pop.hidden = true; popSeq++;
    popWord?.classList.remove('on');
    if (refocus) popWord?.focus({ preventScroll: true });
    popWord = null;
  }
  function placePop() {
    if (!popWord || window.innerWidth <= 560) return;
    const r = popWord.getBoundingClientRect(), W = pop.offsetWidth, H = pop.offsetHeight;
    const below = r.bottom + 8 + H <= window.innerHeight - 80 || r.top - 8 - H < 0;
    pop.style.left = Math.max(12, Math.min(r.left + r.width / 2 - W / 2, document.documentElement.clientWidth - W - 12)) + window.scrollX + 'px';
    pop.style.top = (below ? r.bottom + 8 : r.top - 8 - H) + window.scrollY + 'px';
  }
  const cardOf = e => cards.find(c => c.fr === e.lemma && c.pos === posName(e));
  function addCard(e, t, text) {
    const surface = Lang.norm(t.s).toLowerCase();
    let from = 0, ctx = text;
    for (const s of Lang.sentences(text)) { if (t.at < from + s.length) { ctx = s; break; } from += s.length; }
    const lead = ctx.length - ctx.trimStart().length;
    cards.push({ fr: e.lemma, pos: posName(e), en: enText(e), ja: e.ja, mt: e.mt || {}, forms: surface === e.lemma ? [] : [surface], ctx: ctx.trim(), at: t.at - from - lead, len: t.s.length, step: 0, due: Date.now(), added: Date.now() });
    saveCards();
  }
  function markSaved() {
    const saved = savedForms();
    document.querySelectorAll('#view .w').forEach(el => {
      const hit = Lang.lookup(el.textContent)[0];
      el.classList.toggle('saved', saved.has(hit ? hit.lemma : Lang.norm(el.textContent).toLowerCase()));
    });
  }
  async function tap(el, t, text) {
    if (popWord === el) return closePop(true);
    closePop();
    const seq = ++popSeq;
    popWord = el; el.classList.add('on'); pop.hidden = false;
    const x = h('button', { class: 'x', type: 'button', 'aria-label': '閉じる', onclick: () => closePop(true) }, '×');
    let list = Lang.lookup(t.s);
    if (!list.length) {
      pop.replaceChildren(h('div', { class: 'head' }, h('span', { class: 'lemma', lang: 'fr' }, t.s)), h('p', { class: 'form' }, '調べています…'), x);
      placePop();
      try { list = [await lookupOnline(t.s)]; }
      catch (e) {
        if (seq !== popSeq) return;
        pop.replaceChildren(h('div', { class: 'head' }, h('span', { class: 'lemma', lang: 'fr' }, t.s)),
          h('p', { class: 'form' }, e instanceof QuotaError ? 'きょうの無料翻訳の上限に達したため、訳を取得できませんでした。' : '訳を取得できませんでした。通信状況を確認してください。'), x);
        return placePop();
      }
      if (seq !== popSeq) return;
    }
    let isNew = false;
    if (!list.some(cardOf)) { addCard(list[0], t, text); isNew = true; markSaved(); }
    const draw = () => {
      const block = (e, i) => {
        const has = cardOf(e);
        return h('div', { class: i ? 'alt' : '' },
          h('div', { class: 'head' }, h('span', { class: 'lemma', lang: 'fr' }, e.lemma), h('span', { class: 'pos-tag' }, posName(e))),
          (e.note || Lang.norm(t.s).toLowerCase() !== e.lemma.toLowerCase()) && h('p', { class: 'form' }, h('i', { lang: 'fr' }, t.s), e.note ? '：' + e.note : ''),
          two(enText(e), e.ja, e.mt),
          h('div', { class: 'save' }, h('span', { role: 'status' }, has ? (isNew ? '単語帳に保存しました' : '単語帳にあります') : ''),
            has ? h('button', { type: 'button', onclick: () => { cards = cards.filter(c => c !== has); saveCards(); markSaved(); draw(); } }, isNew ? '取り消す' : '単語帳から外す')
              : h('button', { type: 'button', onclick: () => { addCard(e, t, text); isNew = true; markSaved(); draw(); } }, list.length > 1 ? 'この意味を保存' : '保存する')));
      };
      pop.replaceChildren(...list.map(block), x);
      placePop();
    };
    draw();
  }
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest?.('.w')) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) closePop(true); });
  window.addEventListener('resize', placePop);

  /* ---------- 復習 ---------- */
  const STEPS = [0, 1, 3, 7, 14, 30];
  let queue = [], total = 0, firstOk = 0, missed = new Set();
  function startReview() {
    closePop(); if ($('dlg').open) $('dlg').close();
    queue = dueCards().sort((a, b) => a.due - b.due); total = queue.length; firstOk = 0; missed = new Set();
    if (total) return quiz();
    const next = cards.length ? Math.min(...cards.map(c => c.due)) : 0;
    $('view').replaceChildren(h('h1', {}, 'いま復習する単語はありません'),
      h('p', {}, next ? `次の復習は ${jaDate(next)} です。` : '記事の単語をタップすると、ここで復習できるようになります。'),
      h('button', { class: 'btn main', type: 'button', onclick: () => go(para) }, '記事に戻る'));
  }
  function context(c, reveal) {
    if (!c.ctx) return null;
    const w = c.ctx.slice(c.at, c.at + c.len);
    return h('p', { class: 'ctx', lang: 'fr' }, c.ctx.slice(0, c.at), reveal ? h('b', {}, w) : h('b', { 'aria-label': '空欄' }, '＿'.repeat(Math.max(2, Math.ceil(w.length / 2)))), c.ctx.slice(c.at + c.len));
  }
  function quiz() {
    if (!queue.length) return reviewDone();
    const c = queue[0], left = queue.length;
    const input = h('input', { type: 'text', lang: 'fr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'フランス語（辞書に載っている形）', placeholder: 'フランス語で（辞書に載っている形）' });
    const acc = h('div', { class: 'acc' }, [...'éèêëàâçîïôùûœ'].map(ch => h('button', { type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => { input.setRangeText(ch, input.selectionStart, input.selectionEnd, 'end'); input.focus(); } }, ch)));
    const out = h('div', { 'aria-live': 'polite' });
    const act = h('div', { class: 'act' }, h('button', { class: 'btn main wide', type: 'submit' }, '答え合わせ'), h('button', { class: 'btn', type: 'button', onclick: () => check('') }, 'わからない'));
    const form = h('form', { class: 'quiz', onsubmit: e => { e.preventDefault(); if (input.value.trim()) check(input.value); } }, two(c.en, c.ja, c.mt), context(c, false), input, acc, act, out);
    function check(ans) {
      const g = Lang.grade(ans, c.fr);
      queue.shift();
      if (g === 'wrong') { c.step = 0; c.due = Date.now(); missed.add(c); queue.push(c); }
      else { if (!missed.has(c)) firstOk++; c.step = missed.has(c) ? 1 : Math.min(c.step + 1, STEPS.length - 1); c.due = midnight(STEPS[c.step]); }
      saveCards();
      input.disabled = true; acc.hidden = true; act.hidden = true;
      form.querySelector('.ctx')?.replaceWith(context(c, true));
      const next = h('button', { class: 'btn main wide', type: 'button', onclick: quiz }, queue.length ? '次へ' : '結果を見る');
      out.replaceChildren(h('div', { class: 'res' },
        h('p', { class: g === 'wrong' ? 'bad' : 'good' }, { exact: '正解です', accent: '正解です（アクセント記号に注意）', wrong: ans ? '不正解です。あとでもう一度出ます' : 'あとでもう一度出ます' }[g]),
        h('p', {}, h('span', { class: 'lemma', lang: 'fr' }, c.fr), ' ', h('span', { class: 'pos-tag' }, c.pos)),
        h('div', { class: 'act' }, next)));
      next.focus();
    }
    $('view').replaceChildren(h('div', { class: 'bar' }, h('i', { style: `width:${(total - left) / total * 100}%` })),
      h('div', { class: 'pos' }, h('span', {}, `残り ${left} 語`), h('button', { type: 'button', onclick: () => go(para) }, '中断して記事に戻る')), form);
    window.scrollTo(0, 0); input.focus();
  }
  function reviewDone() {
    markDone();
    $('view').replaceChildren(h('h1', {}, '復習が終わりました'), h('p', {}, `${total} 語のうち、1回目で正解したのは ${firstOk} 語です。間違えた語は明日もう一度出ます。`),
      h('button', { class: 'btn main', type: 'button', onclick: () => go(para) }, '記事に戻る'));
  }

  /* ---------- 一覧・設定 ---------- */
  function dialog(title, ...body) {
    closePop();
    const d = $('dlg');
    d.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, title), h('button', { type: 'button', onclick: () => d.close() }, '閉じる')), h('div', { class: 'db' }, ...body));
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });
  function articleDialog() {
    dialog('記事を選ぶ', ...articles.map(a => h('button', { class: 'row' + (a === art ? ' cur' : ''), type: 'button', onclick: () => { $('dlg').close(); art = a; go(0); } },
      h('span', { class: 't' }, h('strong', { lang: 'fr' }, a.title), h('small', {}, [a.source, a.date && jaDate(a.date), `${a.paras.length}段落`].filter(Boolean).join('・'))))),
      h('div', { class: 'act' }, h('button', { class: 'btn wide', type: 'button', onclick: () => { $('dlg').close(); load(true); } }, '最新の記事を取り直す')));
  }
  function cardsDialog() {
    const list = [...cards].sort((a, b) => b.added - a.added);
    dialog(`単語帳（${cards.length}語）`, ...(list.length ? list.map(c => h('div', { class: 'row' },
      h('div', { class: 't' }, h('strong', { lang: 'fr' }, c.fr), h('small', {}, `${c.pos}・次の復習 ${c.due <= Date.now() ? 'いま' : jaDate(c.due)}`), two(c.en, c.ja, c.mt)),
      h('button', { class: 'del', type: 'button', 'aria-label': `${c.fr} を削除`, onclick: () => { cards = cards.filter(x => x !== c); saveCards(); markSaved(); cardsDialog(); } }, '削除')))
      : [h('p', { class: 'note' }, 'まだ単語がありません。記事の単語をタップすると、ここに保存されます。')]));
  }
  function settingsDialog() {
    const opt = (id, name, about) => h('label', { class: 'row' }, h('input', { type: 'radio', name: 'src', value: id, checked: settings.src === id, onchange: () => { settings.src = id; store.set('settings', settings); $('dlg').close(); load(); } }), h('span', { class: 't' }, h('strong', {}, name), h('br'), h('small', {}, about)));
    dialog('設定', h('p', { class: 'note', style: 'margin:8px 0 0' }, 'ニュースの配信元'),
      opt('mix', 'おまかせ', 'TV5MONDE Info と、日替わりの2つ'), ...SOURCES.map(s => opt(s.id, s.name, s.about)),
      h('p', { class: 'note' }, '単語の訳は内蔵辞書から出します。載っていない語だけ、フランス語版ウィクショナリー（CC BY-SA）と MyMemory の機械翻訳に問い合わせます。単語帳はこのブラウザの中だけに保存されます。'));
  }

  $('home').addEventListener('click', () => { if (art) go(para); });
  $('open-review').addEventListener('click', startReview);
  $('open-cards').addEventListener('click', cardsDialog);
  $('open-settings').addEventListener('click', settingsDialog);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  header(); load();
})();
