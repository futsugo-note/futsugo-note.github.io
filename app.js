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
  let cards = store.get('cards', []);
  let settings = { topic: 'mix', off: [], ...store.get('settings', {}) };   // off = 「いろいろ」に入れない分野
  let progress = store.get('progress', {});           // { id, para }
  let readIds = store.get('read', []);
  let streak = store.get('streak', { n: 0, last: '' });
  let wordCache = store.get('words', {}), paraCache = store.get('paras', {});
  let articles = [], art = null, para = 0, notice = '';
  const LOCAL = LOCAL_ARTICLES.map(a => ({ id: a.id, local: true, title: a.title, source: a.source, paras: a.paragraphs.map(p => p.fr), tr: a.paragraphs }));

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

  /* 記事の HTML → 段落の配列。見出しは除き、短い段落はまとめ、長い段落は文の切れ目で分ける */
  const SKIP = /browser doesn.t support|^(?:à )?(?:lire|voir|écouter|regarder)(?: aussi| également| la suite)?\s*[:>»]|^lire la suite|^par .{0,70}(?:agences?|afp|reuters)\s*$|^l.essentiel$|^cet article (?:est|a été) (?:re)?publié|^the post .+ appeared first|est apparu en premier sur|abonnez-vous|inscrivez-vous|newsletter/i;
  // 句読点の前は U+202F（狭い空白）。U+00A0 は Charter で2倍の幅になる
  const tidy = s => s.replace(/&(?:nbsp|#160);/g, ' ').replace(/<*https?:\/\/\S+/g, '').replace(/\(\s*[;,]?\s*\)/g, '').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1')
    .replace(/ ([:;?!»%€])/g, '\u202f$1').replace(/« /g, '«\u202f').trim();
  function shape(blocks) {
    const out = [], seen = new Set();
    let cur = '';
    const flush = () => { if (cur.trim().length >= 25) out.push(cur.trim()); cur = ''; };
    for (const p of blocks) {
      if (p.length < 25 || SKIP.test(p) || seen.has(p)) continue;
      seen.add(p);
      if (cur && (cur.length >= 160 || cur.length + p.length > 480)) flush();
      if (p.length <= 520) { cur += (cur ? '\n' : '') + p; continue; }
      flush();
      for (const s of Lang.sentences(p)) { if (cur && cur.length + s.length > 420) flush(); cur += s; }
      flush();
    }
    flush();
    return out;
  }
  function paragraphs(html) {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.querySelectorAll('script,style,figure,iframe,video,audio,noscript,table,h1,h2,h3,h4,.fine-print').forEach(x => x.remove());
    doc.querySelectorAll('br').forEach(x => x.replaceWith(' '));
    const block = 'p,div,li,blockquote', clean = s => tidy(/&(?:[a-z]+|#\d+);/i.test(s) ? plain(s) : s);
    let ps = [...doc.body.querySelectorAll(block)].filter(x => !x.querySelector(block)).map(x => clean(x.textContent));
    if (!ps.some(p => p.length >= 40)) ps = [clean(doc.body.textContent)];
    return shape(ps);
  }
  const plain = s => new DOMParser().parseFromString(s || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  /* 変換サービス（rss2json）。続けざまに頼むと 429 で断られるので、1つずつ間をあけて頼む。
     待っている間に別の分野へ移ったら（alive が false）、頼まずにやめる */
  let turn = Promise.resolve();
  function viaConverter(url, alive) {
    const u = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url);
    const job = turn.then(async () => {
      for (let i = 0; ; i++) {
        if (!alive()) throw new Error('stale');
        try { return await get(u); } catch (e) { if (i === 2 || !/429/.test(e.message)) throw e; await sleep(2500 * (i + 1)); }
      }
    });
    turn = job.catch(() => {}).then(() => sleep(900));
    return job.then(d => {
      if (d.status !== 'ok') throw new Error(d.message || 'rss2json');
      return d.items.map(i => ({ title: i.title, link: i.link, date: Date.parse(String(i.pubDate).replace(' ', 'T') + 'Z'), html: (i.content || '').length > (i.description || '').length ? i.content : i.description }));
    });
  }
  /* RSS と Atom の両方を読む */
  async function direct(url) {
    const doc = new DOMParser().parseFromString(await get(url, 'text', 14000), 'text/xml');
    const tx = (n, ...ts) => ts.map(t => n.getElementsByTagName(t)[0]?.textContent.trim()).find(Boolean) || '';
    const nodes = [...doc.querySelectorAll('item, entry')].slice(0, 12);
    if (!nodes.length) throw new Error('no items');
    return nodes.map(n => ({ title: tx(n, 'title'), link: tx(n, 'link') || n.querySelector('link[rel=alternate], link')?.getAttribute('href') || '', date: Date.parse(tx(n, 'pubDate', 'published', 'updated', 'dc:date')), html: tx(n, 'content:encoded', 'content', 'description', 'summary') }));
  }
  /* 手元の server.py があればそれに頼み、なければ変換サービスを使う（新しい配信元を続けて頼むと断られる） */
  const LOCAL_HOST = ['localhost', '127.0.0.1'].includes(location.hostname);
  async function fetchItems(f, alive) {
    if (f.cors) return direct(f.url);
    if (LOCAL_HOST) try { return await direct('feed?url=' + encodeURIComponent(f.url)); } catch { /* 変換サービスへ */ }
    return viaConverter(f.url, alive);
  }
  /* 1日1回だけ取りに行き、失敗したら前に取れたものを使う */
  async function daily(key, force, load) {
    const old = store.get(key);
    if (!force && old?.day === dayKey()) return old.items;
    try { const items = await load(); if (!items.length) throw new Error('empty'); store.set(key, { day: dayKey(), items }); return items; }
    catch (e) { if (old) return old.items; throw e; }
  }
  const fetchFeed = (f, topic, force, alive) => daily('f3.' + f.id, force, async () => (await fetchItems(f, alive))
    .map(i => ({ id: f.id + ':' + i.link, topic: topic.id, title: tidy(plain(i.title)), source: f.name, date: i.date || null, url: /^https?:\/\//.test(i.link) ? i.link : '', paras: paragraphs(i.html) }))
    .filter(a => a.title && a.paras.length).sort((a, b) => (b.paras.length > 2) - (a.paras.length > 2)));

  /* やさしい百科（Vikidia）。1記事ずつ取り、末尾の参考資料は除く */
  const wikiItem = (title, topic) => daily('w3.' + title, false, async () => {
    const d = await get('https://fr.vikidia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&formatversion=2&origin=*&titles=' + encodeURIComponent(title));
    const p = d.query?.pages?.[0], lines = [];
    for (const l of (p?.extract || '').split('\n')) {
      if (/^==+\s*(?:voir aussi|sources?|références?|notes|liens? externes?|articles? connexes?|pour (?:compléter|aller)|bibliographie|galerie|annexes?)/i.test(l)) break;
      if (!/^==/.test(l)) lines.push(tidy(l));
    }
    const paras = shape(lines).slice(0, 20);
    return paras.length ? [{ id: 'w:' + p.title, topic: topic.id, title: p.title, source: 'やさしい百科', date: null, url: 'https://fr.vikidia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')), paras }] : [];
  });
  const dayNo = () => Math.round((Date.parse(dayKey()) || 0) / DAY);
  const wikiPick = (t, n) => Array.from({ length: Math.min(n, t.wiki.length) }, (_, i) => t.wiki[(dayNo() * n + i) % t.wiki.length]);

  /* その分野で出す記事の束（それぞれ別々に届く）と、全部そろったときの並べ方 */
  function gather(id, force, fail, alive) {
    const grab = async (f, t, n) => { try { return (await fetchFeed(f, t, force, alive)).slice(0, n); } catch { fail.push(f.name); return []; } };
    const wiki = async (t, n) => (await Promise.all(wikiPick(t, n).map(w => wikiItem(w, t).catch(() => [])))).flat();
    if (id !== 'mix') {
      const t = TOPICS.find(x => x.id === id);
      const order = gs => { const all = gs.flat(), full = a => a.paras.length > 2, easy = a => a.id.startsWith('w:'); return [...all.filter(a => full(a) && !easy(a)), ...all.filter(easy), ...all.filter(a => !full(a) && !easy(a))]; };
      return { parts: [...t.feeds.map(f => grab(f, t, f.full ? 10 : 6)), wiki(t, 3)], order };
    }
    // いろいろ: ニュース1つ＋日替わりの3分野＋百科2本を、分野が続かないように並べる
    const on = TOPICS.filter(t => !settings.off.includes(t.id)), pool = on.length ? on : TOPICS;
    const news = pool.find(t => t.id === 'news'), rest = pool.filter(t => t !== news), n = dayNo() * 3;
    const at = k => rest[(n + k) % rest.length];
    const three = [...new Set([0, 1, 2].filter(() => rest.length).map(at))], easy = [...new Set([3, 4].filter(() => rest.length).map(at))];
    const parts = [...three.map(t => grab(t.feeds[0], t, 3)), ...easy.map(t => wiki(t, 1)), ...(news ? [grab(news.feeds[0], news, 3)] : [])];
    return { parts, order: gs => [0, 1, 2].flatMap(i => gs.map(g => g[i]).filter(Boolean)) };
  }
  /* 届いたものから出す。先に出した記事の位置は動かさず、あとから届いた分は下に足す */
  let loadSeq = 0, loading = false;
  async function load(force, resume) {
    const seq = ++loadSeq, alive = () => seq === loadSeq, fail = [];
    notice = ''; art = null; articles = []; loading = true;
    listView();
    const { parts, order } = gather(settings.topic, force, fail, alive);
    const got = [], shown = new Set();
    let started = false;
    const flush = () => {
      if (!alive()) return;
      const fresh = order(got.filter(Boolean)).filter(a => !shown.has(a.id));
      fresh.forEach(a => shown.add(a.id)); articles.push(...fresh);
      if (listing && (fresh.length || !loading)) listView();
    };
    const all = Promise.all(parts.map((p, i) => p.then(g => { got[i] = g; if (started) flush(); })));
    await Promise.race([all, sleep(1500)]);
    if (!alive()) return;
    started = true; flush();
    const a = resume && articles.find(x => x.id === progress.id);
    if (a && listing && progress.para > 0 && progress.para < a.paras.length) open(a, progress.para);
    await all;
    if (!alive()) return;
    loading = false;
    if (!articles.length) { articles = LOCAL; notice = '記事を取得できませんでした。内蔵の読み物を表示しています。'; }
    else if (fail.length) notice = `${[...new Set(fail)].join('、')} の記事は取得できませんでした。`;
    if (listing) listView();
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
    const cs = chunks(text.replace(/[\u202f\n]/g, ' '));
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
  /* ---------- 記事の一覧 ---------- */
  let listing = false;
  const topicName = id => TOPICS.find(t => t.id === id)?.name || '';
  function listView() {
    closePop(); art = null; listing = true;
    const chip = (id, name) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(settings.topic === id), onclick: () => { settings.topic = id; store.set('settings', settings); load(); } }, name);
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': '分野' }, chip('mix', 'いろいろ'), TOPICS.map(t => chip(t.id, t.name)));
    const mix = settings.topic === 'mix';
    const row = a => h('button', { class: 'row', type: 'button', onclick: () => { art = a; go(0); } },
      h('span', { class: 't' }, mix && a.topic && h('small', { class: 'topic' }, topicName(a.topic)), h('strong', { lang: 'fr' }, a.title),
        h('small', {}, [a.source, a.date && jaDate(a.date), a.paras.length > 2 ? `${a.paras.length}段落` : '要約のみ', readIds.includes(a.id) && '読了'].filter(Boolean).join('・'))));
    const warn = notice && h('p', { class: 'warn', role: 'status' }, notice), local = articles === LOCAL;
    $('view').replaceChildren(...[chips, local && warn,
      articles.length > 0 && h('div', { class: 'list' }, articles.map(row)),
      loading ? h('p', { class: 'note', role: 'status' }, articles.length ? '続きを読み込んでいます…' : '記事を読み込んでいます…') : !local && warn,
      !loading && h('button', { class: 'btn', type: 'button', onclick: () => load(true) }, '最新の記事を取り直す')].filter(Boolean));
    const on = chips.querySelector('[aria-pressed=true]');       // スマホでは横に流れるので、選んだ分野が見える位置へ
    if (on) chips.scrollLeft = on.offsetLeft - chips.offsetLeft - 60;
  }
  function open(a, p = 0) {
    art = a; para = Math.min(Math.max(p | 0, 0), a.paras.length);
    reader();
  }
  function go(p) { para = p; reader(); window.scrollTo(0, 0); $('view').focus({ preventScroll: true }); }

  function reader() {
    closePop(); listing = false;
    progress = { id: art.id, para }; store.set('progress', progress);
    const n = art.paras.length, end = para >= n;
    const pick = h('button', { class: 'pick', type: 'button', onclick: () => { listView(); window.scrollTo(0, 0); } },
      h('span', { class: 'go' }, '← 記事の一覧'), h('span', {}, [art.source, art.date && jaDate(art.date)].filter(Boolean).join('・')));
    const kids = [pick, notice && h('p', { class: 'warn', role: 'status' }, notice),
      h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(para + 1, n) / n * 100}%` })),
      h('div', { class: 'pos' }, h('span', {}, end ? '読み終わりました' : `${para + 1} / ${n} 段落`), h('span', { id: 'today' }, todayText())),
      frText(art.title, 'h1', '')];
    if (end) {
      markDone();
      if (!readIds.includes(art.id)) { readIds = [...readIds, art.id].slice(-300); store.set('read', readIds); }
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
          box.replaceChildren(two(t.en, t.ja), t.mt ? h('span', { class: 'mt' }, '機械翻訳（MyMemory）です。不自然な訳や誤訳が混じることがあります。') : '',
            h('div', { class: 'reprow' }, reportButton(() => ({ kind: '段落', art: a, fr: a.paras[i], items: [{ en: t.en, ja: t.ja, source: t.mt ? '機械翻訳' : '内蔵の読み物' }] }))));
          box.dataset.ok = '1';
        } catch (e) {
          const g = l => h('a', { href: `https://translate.google.com/?sl=fr&tl=${l}&op=translate&text=${encodeURIComponent(a.paras[i])}`, target: '_blank', rel: 'noopener noreferrer' }, l === 'en' ? '英語' : '日本語');
          box.replaceChildren(h('span', { class: 'note' }, e instanceof QuotaError ? 'きょうの無料翻訳の上限に達しました。' : '翻訳を取得できませんでした。', 'Google 翻訳で開く: ', g('en'), ' ／ ', g('ja')));
        }
      } }, 'この段落の訳を見る');
      kids.push(!cards.length && h('p', { class: 'note', style: 'margin:0 0 12px' }, '単語をタップすると、英語と日本語の訳が出ます。'),
        h('div', { class: 'para' }, frText(art.paras[para], 'p', 'fr'),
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
      pop.replaceChildren(...list.map(block), h('div', { class: 'reprow' }, reportButton(() => ({ kind: '単語', art, fr: t.s, ctx: sentenceAt(text, t.at),
        items: list.map(e => ({ lemma: e.lemma, pos: posName(e), en: enText(e), ja: e.ja, mt: e.mt, source: sourceOf(e) })) }))), x);
      placePop();
    };
    draw();
  }
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest?.('.w')) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) closePop(true); });
  window.addEventListener('resize', placePop);

  /* ---------- 復習 ---------- */
  const STEPS = [0, 1, 3, 7, 14, 30];
  const back = () => { if (art) go(para); else { listView(); window.scrollTo(0, 0); } };
  let queue = [], total = 0, firstOk = 0, missed = new Set();
  function startReview() {
    closePop(); listing = false; if ($('dlg').open) $('dlg').close();
    queue = dueCards().sort((a, b) => a.due - b.due); total = queue.length; firstOk = 0; missed = new Set();
    if (total) return quiz();
    const next = cards.length ? Math.min(...cards.map(c => c.due)) : 0;
    $('view').replaceChildren(h('h1', {}, 'いま復習する単語はありません'),
      h('p', {}, next ? `次の復習は ${jaDate(next)} です。` : '記事の単語をタップすると、ここで復習できるようになります。'),
      h('button', { class: 'btn main', type: 'button', onclick: back }, '記事に戻る'));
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
        h('div', { class: 'act' }, next), h('div', { class: 'reprow' }, reportButton(() => cardAbout(c)))));
      next.focus();
    }
    $('view').replaceChildren(h('div', { class: 'bar' }, h('i', { style: `width:${(total - left) / total * 100}%` })),
      h('div', { class: 'pos' }, h('span', {}, `残り ${left} 語`), h('button', { type: 'button', onclick: back }, '中断して記事に戻る')), form);
    window.scrollTo(0, 0); input.focus();
  }
  function reviewDone() {
    markDone();
    $('view').replaceChildren(h('h1', {}, '復習が終わりました'), h('p', {}, `${total} 語のうち、1回目で正解したのは ${firstOk} 語です。間違えた語は明日もう一度出ます。`),
      h('button', { class: 'btn main', type: 'button', onclick: back }, '記事に戻る'));
  }

  /* ---------- 一覧・設定 ---------- */
  function dialog(title, ...body) {
    closePop();
    const d = $('dlg');
    d.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, title), h('button', { type: 'button', onclick: () => d.close() }, '閉じる')), h('div', { class: 'db' }, ...body));
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  // 書きかけの報告があるときは、枠の外に触れただけでは閉じない
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg') && !$('dlg').querySelector('textarea')?.value.trim()) $('dlg').close(); });

  /* ---------- 報告（Google Apps Script 経由で作成者のシートに届く） ---------- */
  const REPORT_URL = 'https://script.google.com/macros/s/AKfycbwHLUmyVky7w7B1bf5nNncYPvEPhvHF1A0SAqXZe4jMFHg49JtU3C4FIuuVWUPo2amc/exec';
  const sourceOf = e => e.mt?.en || e.mt?.ja ? '機械翻訳' : e.posName === undefined || Lang.lookup(e.lemma).some(x => x.lemma === e.lemma && posName(x) === e.posName) ? '内蔵辞書' : 'ウィクショナリー';
  const sentenceAt = (text, at) => { let from = 0; for (const s of Lang.sentences(text)) { if (at < from + s.length) return s.trim(); from += s.length; } return text; };
  async function sendReport(data) {
    const c = new AbortController(), timer = setTimeout(() => c.abort(), 25000);
    try {
      // text/plain なら事前確認の通信が要らず、Apps Script でも受け取れる
      const res = await fetch(REPORT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), signal: c.signal });
      const d = await res.json();
      if (!d.ok) throw new Error(d.error || 'failed');
    } finally { clearTimeout(timer); }
  }
  /* about: {kind, fr, items:[{lemma, pos, en, ja, mt, source}], ctx}。art は単語帳・復習からの報告では付けない（いま開いている記事とは限らないため） */
  function reportDialog(about, done) {
    const isTr = about.kind !== '要望・不具合', id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    const points = isTr ? ['英語の訳', '日本語の訳', ...(about.kind === '単語' ? ['品詞・もとの形'] : [])] : [];
    const boxes = points.map(p => h('input', { type: 'checkbox', value: p }));
    const text = h('textarea', { id: 'rep-text', rows: '4', maxlength: '1000', placeholder: isTr ? '例: ここでは「〜」という意味だと思います' : '例: この分野の記事も読みたいです' });
    const msg = h('p', { class: 'note', role: 'status' }), send = h('button', { class: 'btn main wide', type: 'submit' }, '送信');
    const form = h('form', { class: 'report', onsubmit: async e => {
      e.preventDefault();
      const picked = boxes.filter(b => b.checked).map(b => b.value), comment = text.value.trim();
      if (!picked.length && !comment) { msg.textContent = isTr ? 'おかしい所を選ぶか、気づいた点を書いてください。' : '内容を書いてください。'; return; }
      send.disabled = true; msg.textContent = '送信しています…';
      const join = f => about.items.map(f).filter(Boolean).join(' ／ ');
      try {
        await sendReport({ id, kind: about.kind, fr: about.fr, en: join(x => x.en), ja: join(x => x.ja), source: [...new Set(about.items.map(x => x.source))].join('、'),
          lemma: join(x => x.lemma && `${x.lemma}（${x.pos}）`), points: picked.join('、'), comment, ctx: about.ctx || '', article: about.art ? `${about.art.title}（${about.art.source}）` : '', url: about.art?.url || '' });
        if (!form.isConnected) return;
        form.replaceChildren(h('p', { role: 'status' }, '送りました。ありがとうございます。'), h('button', { class: 'btn main', type: 'button', onclick: done || (() => $('dlg').close()) }, done ? '単語帳に戻る' : '閉じる'));
        form.querySelector('button').focus();
      } catch { send.disabled = false; msg.textContent = '送信できませんでした。通信状況を確認して、もう一度送ってください。'; }
    } },
      isTr && h('div', { class: 'about' }, h('p', { lang: 'fr', class: about.kind === '単語' ? 'lemma' : 'ctx' }, about.fr), ...about.items.map(x => h('div', {}, about.items.length > 1 && h('p', { class: 'note' }, h('span', { lang: 'fr' }, x.lemma), ` ${x.pos}`), two(x.en, x.ja, x.mt)))),
      isTr && h('fieldset', {}, h('legend', {}, 'おかしい所'), points.map((p, i) => h('label', {}, boxes[i], p))),
      h('label', { for: 'rep-text' }, isTr ? '気づいた点や、正しいと思う訳（書かなくても送れます）' : 'こうなってほしい、うまく動かない、など'), text,
      h('p', { class: 'note' }, isTr ? '上の内容と、元の文、記事の題名と URL が、このアプリの作成者に届きます。名前は送りません。' : '書いた内容と、開いている記事があればその題名と URL が、このアプリの作成者に届きます。名前や単語帳の中身は送りません。'), send, msg);
    dialog(isTr ? '訳の誤りを報告' : '要望や不具合を送る', form);
  }
  const reportButton = (about, label = '訳の誤りを報告', done) => h('button', { class: 'rep', type: 'button', onclick: () => reportDialog(about(), done) }, label);
  const cardAbout = c => ({ kind: '単語', fr: c.fr, ctx: c.ctx, items: [{ lemma: c.fr, pos: c.pos, en: c.en, ja: c.ja, mt: c.mt, source: sourceOf({ lemma: c.fr, posName: c.pos, mt: c.mt }) }] });
  function cardsDialog() {
    const list = [...cards].sort((a, b) => b.added - a.added);
    dialog(`単語帳（${cards.length}語）`, ...(list.length ? list.map(c => h('div', { class: 'row' },
      h('div', { class: 't' }, h('strong', { lang: 'fr' }, c.fr), h('small', {}, `${c.pos}・次の復習 ${c.due <= Date.now() ? 'いま' : jaDate(c.due)}`), two(c.en, c.ja, c.mt)),
      h('div', { class: 'side' }, h('button', { class: 'del', type: 'button', 'aria-label': `${c.fr} を削除`, onclick: () => { cards = cards.filter(x => x !== c); saveCards(); markSaved(); cardsDialog(); } }, '削除'),
        reportButton(() => cardAbout(c), '報告', cardsDialog))))
      : [h('p', { class: 'note' }, 'まだ単語がありません。記事の単語をタップすると、ここに保存されます。')]));
  }
  function settingsDialog() {
    const box = t => h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !settings.off.includes(t.id), onchange: e => {
      settings.off = e.target.checked ? settings.off.filter(x => x !== t.id) : [...settings.off, t.id];
      store.set('settings', settings); changed = true;
    } }), h('span', { class: 't' }, h('strong', {}, t.name), h('br'), h('small', {}, [...new Set(t.feeds.map(f => f.name + (f.full ? '（全文）' : '')))].concat(t.wiki.length ? 'やさしい百科（全文）' : []).join('、'))));
    let changed = false;
    dialog('設定', h('p', { class: 'note', style: 'margin:8px 0 0' }, '「いろいろ」に入れる分野。毎日3分野ずつ入れ替わります。'), ...TOPICS.map(box),
      h('p', { class: 'note' }, '「やさしい百科」は、子ども向けの百科事典 Vikidia（CC BY-SA）の記事です。'),
      h('p', { class: 'note' }, '単語の訳は内蔵辞書から出します。載っていない語だけ、フランス語版ウィクショナリー（CC BY-SA）と MyMemory の機械翻訳に問い合わせます。単語帳はこのブラウザの中だけに保存されます。'),
      reportButton(() => ({ kind: '要望・不具合', art, fr: '', items: [] }), '要望や不具合を送る'));
    $('dlg').addEventListener('close', () => { if (changed && settings.topic === 'mix' && !art) load(); }, { once: true });
  }

  $('home').addEventListener('click', () => { listView(); window.scrollTo(0, 0); });
  $('open-review').addEventListener('click', startReview);
  $('open-cards').addEventListener('click', cardsDialog);
  $('open-settings').addEventListener('click', settingsDialog);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  // 古い形式の控えと、3日より前の控えを消す
  for (const k of Object.keys(localStorage)) if (/^fnews\.(?:feed|[fw]\d)\./.test(k)) {
    const d = store.get(k.slice(6))?.day;
    if (!/^fnews\.[fw]3\./.test(k) || !d || Date.parse(d) < Date.now() - 3 * DAY) localStorage.removeItem(k);
  }
  header(); load(false, true);
})();
