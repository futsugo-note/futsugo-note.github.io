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
  /* 画面の言葉。T(日本語, 英語) をその場に並べて書く。保存や報告に使う値（品詞名・種類など）は日本語のまま持ち、表示するときに gram() などで直す */
  const T = (ja, en) => settings.lang === 'en' ? en : ja;
  const gram = s => T(s, Lang.gramEn(s));
  const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const dots = a => a.filter(Boolean).join(T('・', ' · '));
  const srcName = s => ({ 'Le Gorafi': T('Le Gorafi（嘘ニュース）', 'Le Gorafi (satire)'), 名詩: T('名詩', 'Classic poems'), 内蔵の読み物: T('内蔵の読み物', 'Built-in story') }[s] || s);
  const mdDate = t => { const d = new Date(t); return isNaN(d) ? '' : T(`${d.getMonth() + 1}月${d.getDate()}日`, d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })); };

  /* ---------- 状態 ---------- */
  let cards = store.get('cards', []);
  // off = 「いろいろ」に入れない分野。lang は、前から使っている人は日本語のまま、初めての人はブラウザの言語に合わせる
  let settings = { topic: 'mix', off: [], lang: store.get('progress', null) || /^ja\b/i.test(navigator.language || '') ? 'ja' : 'en', ...store.get('settings', {}) };
  store.set('settings', settings);
  let progress = store.get('progress', {});           // { id, para }
  let readIds = store.get('read', []);
  let streak = store.get('streak', { n: 0, last: '' });
  // 語 → 候補の配列。候補の選び方を変えたら番号を上げる（前の控えは起動時に消す）
  let wordCache = store.get('words2', {}), paraCache = store.get('paras', {});
  let articles = [], art = null, para = 0, notice = '';
  const LOCAL = LOCAL_ARTICLES.map(a => ({ id: a.id, local: true, title: a.title, source: a.source, paras: a.paragraphs.map(p => p.fr), tr: a.paragraphs }));

  const saveCards = () => { if (!store.set('cards', cards)) alert(T('ブラウザの保存領域がいっぱいで、単語を保存できませんでした。', 'The word could not be saved because this browser is out of storage space.')); header(); };
  const dueCards = () => cards.filter(c => c.due <= Date.now());
  const keepLast = (o, n) => Object.fromEntries(Object.entries(o).slice(-n));

  /* ---------- 通信 ---------- */
  async function get(url, type = 'json', ms = 9000, headers) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try {
      const r = await fetch(url, { signal: ac.signal, headers });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r[type]();
    } finally { clearTimeout(t); }
  }

  /* 記事の HTML → 段落の配列。見出しは除き、短い段落はまとめ、長い段落は文の切れ目で分ける */
  const SKIP = /browser doesn.t support|^(?:[àa] )?(?:lire|voir|écouter|regarder)(?: aussi| également| la suite)?\s*[:>»]|^lire la suite|^par .{0,70}(?:agences?|afp|reuters)\s*$|^l.essentiel$|^cet article (?:est|a été) (?:re)?publié|^the post .+ appeared first|est apparu en premier sur|abonnez-vous|inscrivez-vous|newsletter|^(?:photo|image) (?:à la une|de couverture)|a été bloqué afin de respecter|choix (?:de )?cookies|^vos données (?:sont|personnelles)|règlement européen n|politique de confidentialité|^share on |^partager (?:sur|cet article)|pic\.twitter\.com|^propos recueillis par .{0,40}$|^article réservé|^il vous reste .{1,8} de cet article/i;
  // 句読点の前は U+202F（狭い空白）。U+00A0 は Charter で2倍の幅になる
  const tidy = s => s.replace(/&(?:nbsp|#160);/g, ' ').replace(/<*https?:\/\/\S+/g, '').replace(/\(\s*[;,]?\s*\)/g, '').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1')
    .replace(/ ([:;?!»%€])/g, '\u202f$1').replace(/« /g, '«\u202f').trim();
  function shape(blocks, keep) {       // keep = 小説。短いせりふや繰り返しも、そのまま残す
    const out = [], seen = new Set();
    let cur = '';
    const flush = () => { if (cur.trim().length >= (keep ? 1 : 25)) out.push(cur.trim()); cur = ''; };
    for (const p of blocks) {
      if (!p || (!keep && (p.length < 25 || SKIP.test(p) || seen.has(p)))) continue;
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
  function paragraphs(html, heads) {   // heads = 見出しも本文として読む（「〜のトップ10」のように、見出しが中身のページ）
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.querySelectorAll('script,style,figure,iframe,video,audio,noscript,table,.fine-print' + (heads ? ',h1' : ',h1,h2,h3,h4')).forEach(x => x.remove());
    doc.querySelectorAll('br').forEach(x => x.replaceWith(' '));
    const block = 'p,div,li,blockquote' + (heads ? ',h2,h3,h4' : ''), clean = s => tidy(/&(?:[a-z]+|#\d+);/i.test(s) ? plain(s) : s);
    let ps = [...doc.body.querySelectorAll(block)].filter(x => !x.querySelector(block)).map(x => clean(x.textContent));
    if (!ps.some(p => p.length >= 40)) ps = [clean(doc.body.textContent)];
    return heads ? shape(ps.filter(p => p.length > 2 && !SKIP.test(p)), true) : shape(ps);
  }
  const words = s => { const t = plain(s); return /&(?:[a-z]+|#\d+);/i.test(t) ? plain(t) : t; };   // 記号が二重に変換されている配信元がある（qu&amp;#8217;on）
  const plain = s => new DOMParser().parseFromString(s || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  /* 変換サービス（rss2json）。続けざまに頼むと 429 で断られるので、1つずつ間をあけて頼む。
     待っている間に別の分野へ移ったら（alive が false）、頼まずにやめる */
  let turn = Promise.resolve();
  let busyUntil = 0;   // 断られたら10分間は頼まず、待たずに中継サービスへ切り替える
  function viaConverter(url, alive) {
    const u = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url);
    const job = turn.then(async () => {
      if (!alive()) throw new Error('stale');
      if (Date.now() < busyUntil) throw new Error('busy');
      try { return await get(u); } catch (e) { if (/429/.test(e.message)) busyUntil = Date.now() + 600000; throw e; }
    });
    turn = job.then(() => sleep(900), e => /^(stale|busy)$/.test(e.message) ? null : sleep(900));
    return job.then(d => {
      if (d.status !== 'ok') throw new Error(d.message || 'rss2json');
      return d.items.map(i => ({ title: i.title, link: i.link, date: Date.parse(String(i.pubDate).replace(' ', 'T') + 'Z'), html: (i.content || '').length > (i.description || '').length ? i.content : i.description }));
    });
  }
  /* RSS と Atom の両方を読む */
  const direct = async (url, n) => parseFeed(await get(url, 'text', 14000), n);
  function parseFeed(text, n) {
    const doc = new DOMParser().parseFromString(text.trim(), 'text/xml');
    const tx = (n, ...ts) => ts.map(t => n.getElementsByTagName(t)[0]?.textContent.trim()).find(Boolean) || '';
    const nodes = [...doc.querySelectorAll('item, entry')].slice(0, n);
    if (!nodes.length) throw new Error('no items');
    return nodes.map(n => ({ title: tx(n, 'title'), link: tx(n, 'link') || n.querySelector('link[rel=alternate], link')?.getAttribute('href') || '', date: Date.parse(tx(n, 'pubDate', 'published', 'updated', 'dc:date')), html: tx(n, 'content:encoded', 'content', 'description', 'summary') }));
  }
  /* 中継サービス（Jina Reader）。ブラウザからは直接読めないページの HTML や RSS を、代わりに取ってきてくれる。
     1分に20回まで。リンクから追加したサイトと、変換サービスが断られたときの控えに使う */
  async function relay(url, ms = 30000) {
    for (let i = 0; ; i++) try { return await get('https://r.jina.ai/' + url, 'text', ms, { 'X-Return-Format': 'html' }); } catch (e) { if (i || !/429/.test(e.message)) throw e; await sleep(12000); }
  }
  /* 手元の server.py があればそれに頼み、なければ変換サービスを使う（新しい配信元を続けて頼むと断られる） */
  const LOCAL_HOST = ['localhost', '127.0.0.1'].includes(location.hostname);
  async function fetchItems(f, alive) {
    const n = f.full && !f.bundle ? 12 : 40;
    if (f.mine) return siteItems(f);
    if (f.cors) return direct(f.url, n);
    if (LOCAL_HOST) try { return await direct('feed?url=' + encodeURIComponent(f.url), n); } catch { /* 変換サービスへ */ }
    try { return await viaConverter(f.url, alive); }
    catch (e) { if (e.message === 'stale' || !alive()) throw e; return parseFeed(await relay(f.url), n); }
  }
  /* 1日1回だけ取りに行き、失敗したら前に取れたものを使う */
  async function daily(key, force, load) {
    const old = store.get(key);
    if (!force && old?.day === dayKey()) return old.items;
    try { const items = await load(); if (!items.length) throw new Error('empty'); store.set(key, { day: dayKey(), items }); return items; }
    catch (e) { if (old) return old.items; throw e; }
  }
  const webUrl = u => /^https?:\/\//.test(u) ? u : '';
  const readFeed = async (f, topic, alive) => {
    const items = await fetchItems(f, alive);
    if (f.bundle) return bundles(f, topic, items);
    return items.map(i => ({ id: f.id + ':' + i.link, topic: topic.id, title: tidy(words(i.title)), source: f.name, date: i.date || null, url: webUrl(i.link), paras: paragraphs(i.html) }))
      .map(a => f.mine && a.paras.length <= 2 && a.url ? { ...a, lazy: true } : a)
      .filter(a => a.title && (a.paras.length || a.lazy)).sort((a, b) => (b.paras.length > 2) - (a.paras.length > 2));
  };
  /* 1〜3文の短い投稿を f.bundle 本ずつまとめる。題名は最初の投稿の出だし。「元の記事」は段落ごとにその投稿を開く */
  function bundles(f, topic, items) {
    const posts = items.map(i => ({ text: tidy(plain(i.html)), url: webUrl(i.link), date: i.date || null })).filter(x => x.text.length >= 25 && x.url), out = [];
    for (let i = 0; i < posts.length; i += f.bundle) {
      const g = posts.slice(i, i + f.bundle), lead = g[0].text.replace(/^aujourd['’]hui,?\s*/i, '').replace(/^(.{20,60})\s.*$/s, '$1').replace(/[\s,;:.]+$/, '').replace(/^./u, c => c.toUpperCase());
      if (g.length > 2) out.push({ id: f.id + ':' + g[0].url, topic: topic.id, title: `${f.label} : « ${lead}… »`.replace(/ ([:»])/g, '\u202f$1').replace('« ', '«\u202f'), source: f.name, date: g[0].date, url: g[0].url, urls: g.map(x => x.url), paras: g.map(x => x.text) });
    }
    return out;
  }
  /* 2ページ目以降（f.paged のある配信元だけ）は開いている間だけ覚えておく。localStorage に入れると、単語帳の保存領域がなくなりかねない */
  const older = new Map();
  async function fetchFeed(f, topic, force, alive, page = 1) {
    if (f.poems) return POEMS.map((_, i) => POEMS[(dayNo() * 5 + i) % POEMS.length]).map(p => ({ id: 'p:' + p.title, topic: topic.id, title: p.title, source: p.author, date: null, url: p.url, paras: p.paras }));
    if (f.links) return mine.arts;
    if (f.contes) return contes(topic, page);
    if (page === 1) return daily('f3.' + f.id, force, () => readFeed(f, topic, alive));
    const key = f.id + '#' + page;
    if (!older.has(key)) older.set(key, await readFeed({ ...f, url: f.url + (f.url.includes('?') ? '&' : '?') + f.paged + '=' + page }, topic, alive));
    return older.get(key);
  }

  /* 短編小説（Wikisource）。1編ずつ全文を取る。「… a paru dans le Gaulois du …」のような書誌の1行は外す */
  const CPER = 5;                     // 1ページに出す本数。日替わりで順番に進む
  function conteParas(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html'), body = doc.querySelector('.prp-pages-output') || doc.querySelector('.mw-parser-output') || doc.body;
    body.querySelectorAll('style,script,table,sup.reference,.references,.reference,.pagenum,.ws-noexport,h1,h2,h3,h4,figure').forEach(x => x.remove());
    body.querySelectorAll('br').forEach(x => x.replaceWith(' '));
    const block = 'p,div,dd,li,center,blockquote', ps = [...body.querySelectorAll(block)].filter(x => !x.querySelector(block)).map(x => tidy(x.textContent)).filter(p => /\p{L}/u.test(p) && !/^.{0,60}\b(?:a|ont) paru dans (?:le|la|les)\b.{0,120}$/i.test(p));
    while (ps.length > 3 && (/^(?:[àa] .{3,50}|\(?(?:monologue|conte|air) .{0,30})$/i.test(ps[0]) || /^(?!CHAPITRE)[^a-zà-ÿ]{1,60}$/.test(ps[0]))) ps.shift();   // 献辞や、くり返しの題名
    return shape(ps.map(p => p.replace(/(?:\. ){4,}\.?/g, '').trim()), true);
  }
  const conte = ({ page, author, title }, topic) => daily('w5.' + page, false, async () => {
    const d = await get('https://fr.wikisource.org/w/api.php?action=parse&prop=text&redirects=1&format=json&formatversion=2&origin=*&page=' + encodeURIComponent(page), 'json', 15000);
    const paras = conteParas(d.parse?.text || '');
    return paras.length > 2 ? [{ id: 'ws:' + page, topic: topic.id, title, source: author, date: null, url: 'https://fr.wikisource.org/wiki/' + encodeURIComponent(page.replace(/ /g, '_')), paras }] : [];
  });
  async function contes(topic, page) {
    if ((page - 1) * CPER >= CONTES.length) return [];
    const from = dayNo() * CPER + (page - 1) * CPER, n = Math.min(CPER, CONTES.length - (page - 1) * CPER);
    const got = await Promise.all(Array.from({ length: n }, (_, i) => conte(CONTES[(from + i) * 7 % CONTES.length], topic).catch(() => [])));   // 7本おきに拾い、同じ作者が続かないようにする
    if (!got.some(x => x.length)) throw new Error('contes');
    return got.flat();
  }
  /* ---------- 自分で追加したサイトと記事 ----------
     リンクを貼ると、記事のページなら本文を、サイトなら新しい記事の一覧を取る。サイトの一覧は RSS から、RSS がなければページの中のリンクから作る。
     要約しか配信しないサイトの記事（lazy）は、開いたときに記事のページから全文を取る。保存先はこのブラウザの中（fnews.mine） */
  let mine = { sites: [], arts: [], ...store.get('mine', {}) };
  const MAX_SITES = 15, MAX_ARTS = 40;
  const MINE = { id: 'mine', name: '自分で追加', en: 'Added by you', always: true, get feeds() { return [...(mine.arts.length ? [{ id: 'links', name: T('リンクの記事', 'Saved links'), full: true, links: true }] : []), ...mine.sites]; } };
  const topics = () => MINE.feeds.length ? [MINE, ...TOPICS] : [...TOPICS];
  const toDoc = html => new DOMParser().parseFromString(html, 'text/html');
  const fault = code => Object.assign(new Error(code), { code });

  /* 貼られた文字からリンクを取り出す。「題名 https://…」のような共有の文章でもよい。計測用の引数は外す */
  function cleanUrl(text) {
    const s = text.trim(), raw = s.match(/https?:\/\/\S+/i)?.[0] || (/^[^\s/]+\.[^\s]+$/.test(s) ? 'https://' + s : '');
    let u;
    try { u = new URL(raw); } catch { return null; }
    if (!/^[^.].*\.[a-z][a-z0-9-]+$/i.test(u.hostname) || /\.(?:local|localhost|internal|test)$/i.test(u.hostname) || u.username) return null;
    u.hash = '';
    for (const k of [...u.searchParams.keys()]) if (/^(?:utm_|at_|xtor|fbclid|gclid|igsh|mc_)/i.test(k)) u.searchParams.delete(k);
    return u.href;
  }
  /* よく出る短い語の割合で見分ける（フランス語は2割前後、英語やスペイン語はほぼ0） */
  function isFrench(s) {
    const w = s.toLowerCase().match(/\p{L}+/gu) || [];
    return w.length > 0 && w.filter(x => /^(?:le|les|des|du|et|est|une|dans|qui|pour|sur|au|aux|pas|il|avec|ce|cette|ne|sont|plus)$/.test(x)).length / w.length > .06;
  }
  /* RSS の中身。中継サービスが、ブラウザの XML 表示ごと返すことがある */
  const feedText = t => /^\s*(?:<\?[^>]*>\s*|<!--[\s\S]*?-->\s*)*<(?:rss|feed|rdf:RDF)[\s>]/i.test(t) ? t : /webkit-xml-viewer/.test(t) ? t.match(/<(rss|feed|rdf:RDF)\b[\s\S]*<\/\1>/i)?.[0] : null;
  function readFeedText(t) {
    const x = feedText(t);
    if (!x) throw fault('none');
    return { items: parseFeed(x, 12), name: plain(new DOMParser().parseFromString(x.trim(), 'text/xml').querySelector('channel > title, feed > title')?.textContent) };
  }
  /* 記事のページから本文を取り出す。長い文章が集まっている箱を探し、本文が複数の箱に分かれていれば外側へ広げる */
  const JUNK = /(?:^|[\s_-])(?:comments?|commentaires?|related|shar(?:e|ing)|social|newsletter|cookies?|consent|promo|sidebar|breadcrumbs?|recommend\w*|outbrain|taboola|advert\w*|ads?|tags?|bio)(?:$|[\s_-])/i;
  function bodyParas(html) {
    const doc = toDoc(html), size = el => el.textContent.replace(/\s+/g, ' ').length;
    doc.querySelectorAll('script,style,noscript,template,nav,aside,form,button,iframe,svg,figure,footer,dialog,[role=dialog],[role=navigation]').forEach(x => x.remove());
    const all = size(doc.body);
    for (const x of doc.body.querySelectorAll('[class],[id],[hidden],[aria-hidden=true]')) if ((x.hidden || x.getAttribute('aria-hidden') === 'true' || JUNK.test(x.getAttribute('class') || '') || JUNK.test(x.id)) && size(x) < all * .3) x.remove();
    const block = 'p,div,section,blockquote,li', sum = new Map(), near = new Map();
    for (const x of doc.body.querySelectorAll(block)) {
      if (x.tagName === 'LI' || x.querySelector(block)) continue;
      const n = size(x), link = [...x.querySelectorAll('a')].reduce((t, a) => t + size(a), 0);
      if (n < 60 || link > n * .5) continue;
      for (let p = x.parentElement, k = 0; p && p !== doc.documentElement; p = p.parentElement, k++) { sum.set(p, (sum.get(p) || 0) + n); if (k < 2) near.set(p, (near.get(p) || 0) + n / (k + 1)); }
    }
    let best = [...near].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!best) return [];
    for (let p = best.parentElement, k = 0; p && p !== doc.body && k < 4; p = p.parentElement, k++) if (sum.get(p) > sum.get(best) * 1.15 && sum.get(p) > size(p) * .7) best = p;
    const few = paragraphs(best.outerHTML), heads = best.querySelectorAll('h2,h3').length;
    return (heads >= 5 && heads >= few.length * .8 ? paragraphs(best.outerHTML, true) : few).slice(0, 80);
  }
  const metaOf = (doc, ...names) => names.map(n => doc.querySelector(`meta[property="${n}"],meta[name="${n}"]`)?.content.trim()).find(Boolean) || '';
  function pageInfo(doc, url) {
    const host = new URL(url).hostname.replace(/^www\./, ''), site = plain(metaOf(doc, 'og:site_name')) || host;
    let title = plain(metaOf(doc, 'og:title') || doc.querySelector('h1')?.textContent || doc.title);
    const h1 = plain(doc.querySelector('h1')?.textContent);
    if (h1.length >= 12 && title.startsWith(h1)) title = h1;
    const cut = title.match(/^(.{3,}?)\s+[|–—-]\s+([^|–—]{2,40})$/);      // 「題名 | サイト名」の後ろを外す
    if (cut && (title.includes(' | ') || [site, host.split('.')[0]].some(x => x.toLowerCase().replace(/\W/g, '').includes(cut[2].toLowerCase().replace(/\W/g, '')) || cut[2].toLowerCase().includes(x.toLowerCase())))) title = cut[1];
    return { site: site.slice(0, 40), title: tidy(title).slice(0, 200), date: Date.parse(metaOf(doc, 'article:published_time') || doc.querySelector('time[datetime]')?.getAttribute('datetime')) || null };
  }
  const slugOf = u => u.pathname.replace(/\/$/, '').split('/').pop(), isSlug = s => (s.match(/[-_]/g) || []).length >= 3 || /\d{5,}/.test(s), short = s => s.split(/\s+[-|–—:]\s+/)[0];
  /* RSS のないページから、記事らしいリンクを拾う */
  function linksOf(html, base) {
    const host = new URL(base).hostname.replace(/^www\./, ''), out = new Map();
    const doc = toDoc(html);
    doc.querySelectorAll('nav,footer,aside,body > header,[role=navigation]').forEach(x => x.remove());
    for (const a of doc.querySelectorAll('a[href]')) {
      let u;
      try { u = new URL(a.getAttribute('href'), base); } catch { continue; }
      u.hash = ''; u.search = '';
      const title = tidy((a.querySelector('h1,h2,h3,h4') || a).textContent).replace(/^à la une\s+/i, '');
      if (!/^https?:$/.test(u.protocol) || !u.hostname.endsWith(host) || !isSlug(slugOf(u)) || u.href === base || /mentions-legales|confidentialite|conditions-|cookies|newsletter|abonnement|qui-sommes|\/(?:dossiers?|categor(?:y|ie)s?|tags?|themes?|thematiques?\w*|rubriques?|epoques?|auteurs?|authors?|services|jeux)\//i.test(u.pathname)) continue;
      if (title.length >= 20 && title.length <= 200 && !out.has(u.href)) out.set(u.href, { title, link: u.href, date: null, html: '' });
    }
    return [...out.values()];
  }
  async function siteItems(f) {
    if (f.page) { const items = linksOf(await relay(f.url), f.url).slice(0, 12); if (!items.length) throw new Error('no items'); return items; }
    try { return readFeedText(await relay(f.url)).items; } catch { return viaConverter(f.url, () => true); }
  }
  /* 要約だけの記事の全文。取れなければ要約のまま short を付けて返す（a を書き換える） */
  async function fullText(a) {
    let paras = [];
    try { const html = await relay(a.url); if (!refused(html)) { paras = bodyParas(html); if (PAID.test(toDoc(html).body.textContent)) a.paid = true; } } catch { /* 要約のまま */ }
    delete a.lazy;
    if (paras.join('').length > a.paras.join('').length + 80) a.paras = paras; else a.short = true;
    return a;
  }
  /* 「人間ですか」の確認が返ってきたら、そのサイトは自動の読み込みを断っているので、あきらめる */
  const refused = html => /_cf_chl_opt|cf-challenge|captcha-delivery|px-captcha/.test(html) && html.length < 60000 && !/<article/i.test(html);
  const PAID = /(?:article|contenu|suite)[^.]{0,40} réservée? (?:aux|à nos) abonn|abonnez-vous pour lire|il vous reste .{1,8} de cet article/i;   // 有料の記事は、公開されている途中まで
  const keepMine = next => { const old = mine; mine = next; if (store.set('mine', mine)) return; mine = old; throw fault('full'); };
  function addSite(site, items) {
    if (!isFrench(items.map(i => i.title + ' ' + plain(i.html)).join(' '))) throw fault('lang');
    if (mine.sites.some(x => x.url === site.url)) throw fault('dup');
    if (mine.sites.length >= MAX_SITES) throw fault('many');
    keepMine({ ...mine, sites: [{ id: 'my-' + site.url, full: true, mine: true, ...site, name: tidy(site.name || new URL(site.url).hostname).slice(0, 40).trim() }, ...mine.sites] });
    return { site: mine.sites[0] };
  }
  async function addLink(url) {
    const html = await relay(url, 40000), u = new URL(url), root = u.pathname === '/';
    if (feedText(html)) { const r = readFeedText(html); return addSite({ url, name: r.name }, r.items); }
    if (refused(html)) throw fault('refused');
    const doc = toDoc(html), info = pageInfo(doc, url), links = linksOf(html, url);
    if (!root) {
      // 記事か、記事の並ぶページか: ページ自身の申告（og:type・JSON-LD）か、題名のような長いアドレスで見分ける
      const paras = bodyParas(html), n = paras.join('').length, isArt = metaOf(doc, 'og:type') === 'article';
      if (isArt && n < 300) throw fault('none');
      if (n >= 300 && (isArt || (isSlug(slugOf(u)) && n >= 500) || (n >= 1500 && /"@type"\s*:\s*"(?:\w*Article|BlogPosting)"/.test(html)))) {
        if (!isFrench(paras.join(' '))) throw fault('lang');
        if (mine.arts.some(x => x.url === url)) throw fault('dup');
        const art = { id: 'my:' + url, topic: 'mine', title: info.title, source: info.site, date: info.date, url, paras, ...(PAID.test(doc.body.textContent) && { paid: true }) };
        keepMine({ ...mine, arts: [art, ...mine.arts].slice(0, MAX_ARTS) });
        return { art, home: mine.sites.some(x => new URL(x.url).hostname === u.hostname) ? null : u.origin + '/' };
      }
    }
    const named = !!metaOf(doc, 'og:site_name');
    const told = [...doc.querySelectorAll('link[rel~=alternate][type*="rss"],link[rel~=alternate][type*="atom"]')].filter(x => !/comment/i.test(x.title + x.getAttribute('href'))).map(x => new URL(x.getAttribute('href'), url)).filter(x => x.hostname.endsWith(u.hostname.replace(/^www\./, ''))).map(x => x.href);   // 姉妹サイトの RSS が書いてあることがある
    const open = async f => ({ url: f, ...readFeedText(await relay(f, 20000)) });
    // サイトの中の1つの分野（/societe など）なら、その分野の RSS、なければそのページのリンクを使う。サイト全体の RSS は使わない
    if (!root) {
      const own = told.find(f => new URL(f).pathname.startsWith(u.pathname)), name = info.site + ' / ' + short(info.title), got = own && await open(own).catch(() => null);
      if (got) return addSite({ url: got.url, name }, got.items);
      if (links.length >= 4) return addSite({ url, name, page: true }, links);
    }
    const found = (told[0] && await open(told[0]).catch(() => null)) || await Promise.any(['/feed/', '/rss.xml', '/rss'].map(x => open(u.origin + x))).catch(() => null);
    if (found) return addSite({ url: found.url, name: short(named ? info.site : found.name || info.site) }, found.items);
    if (links.length >= 4) return addSite({ url, name: info.site, page: true }, links);
    throw fault('none');
  }

  const dayNo = () => Math.round((Date.parse(dayKey()) || 0) / DAY);
  const keyOf = a => a.url || a.id;   // 同じ記事が2つの配信元（法律と政治など）に載ることがあるので、URL で見分ける
  let seen = new Set(), batch = 0;   // いまの一覧で「ほかの記事を見る」までに出した記事と、押した回数
  /* まだ出していない記事を n 本。足りなければ、さかのぼれる配信元は次のページも見る */
  async function take(f, t, n, force, alive) {
    const out = [];
    for (let page = 1; out.length < n && page <= (f.paged ? 40 : 1); page++) {
      let items;
      try { items = await fetchFeed(f, t, force, alive, page); } catch (e) { if (out.length) break; throw e; }
      if (!items.length) break;
      out.push(...items.filter(a => !seen.has(keyOf(a))));
    }
    return out.slice(0, n);
  }

  /* その分野で出す記事の束（それぞれ別々に届く）と、全部そろったときの並べ方 */
  function gather(id, force, fail, alive) {
    const grab = async (f, t, n) => { try { return await take(f, t, n, force, alive); } catch { fail.push(f.name); return []; } };
    if (id !== 'mix') {
      const t = topics().find(x => x.id === id) || MINE;
      const order = gs => { const all = gs.flat(), full = a => a.paras.length > 2 || a.lazy; return [...all.filter(full), ...all.filter(a => !full(a))]; };
      return { parts: t.feeds.map(f => grab(f, t, f.links ? 40 : f.bundle ? 3 : f.poems || f.contes ? 5 : f.full ? 10 : 6)), order };
    }
    // いろいろ: 毎日入れる分野（自分で追加したもの・笑える話・短編・歴史）＋ニュース＋日替わりの3分野を、分野が続かないように並べる（「ほかの記事を見る」で次の3分野に進む）
    const on = topics().filter(t => !settings.off.includes(t.id)), pool = on.length ? on : topics();
    const always = pool.filter(t => t.always), news = pool.find(t => t.id === 'news'), rest = pool.filter(t => t !== news && !t.always), n = (dayNo() + batch) * 3;
    const some = t => t.feeds.length <= 4 ? t.feeds : [0, 1, 2, 3].map(k => t.feeds[((dayNo() + batch) * 4 + k) % t.feeds.length]);   // 追加したサイトが多いときは、日替わりで4つ
    const three = [...new Set([0, 1, 2].filter(() => rest.length).map(k => rest[(n + k) % rest.length]))];
    const parts = [...always.flatMap(t => some(t).map((f, _, a) => grab(f, t, a.length > 1 ? 1 : 2))), ...(news ? [grab(news.feeds[0], news, 3)] : []), ...three.map(t => grab(t.feeds[0], t, 2))];
    return { parts, order: gs => [0, 1, 2].flatMap(i => gs.map(g => g[i]).filter(Boolean)) };
  }
  /* 届いたものから出す。先に出した記事の位置は動かさず、あとから届いた分は下に足す */
  let loadSeq = 0, loading = false, partial = false;   // partial = 読み込みを途中でやめた一覧（戻ったときに読み直す）
  async function load(force, resume, more, first) {
    if (!more) { seen = new Set(); batch = 0; } else batch++;
    if (force) older.clear();
    partial = false;
    const seq = ++loadSeq, alive = () => seq === loadSeq, fail = [];
    notice = first || ''; art = null; articles = []; loading = true;
    listView();
    const { parts, order } = gather(settings.topic, force, fail, alive);
    const got = [], shown = new Set();
    let started = false;
    const flush = () => {
      if (!alive()) return;
      const fresh = order(got.filter(Boolean)).filter(a => !shown.has(keyOf(a)) && shown.add(keyOf(a)));
      fresh.forEach(a => seen.add(keyOf(a))); articles.push(...fresh);
      if (listing && (fresh.length || !loading)) listView();
    };
    const all = Promise.all(parts.map((p, i) => p.then(g => { got[i] = g; if (started) flush(); })));
    await Promise.race([all, sleep(1500)]);
    if (!alive()) return;
    started = true; flush();
    const a = resume && (articles.find(x => x.id === progress.id) || progress.art);
    if (a && listing && progress.para > 0 && progress.para < a.paras.length) { if (progress.random ?? progress.art) drawnId = a.id; open(a, progress.para); }
    await all;
    if (!alive()) return;
    loading = false;
    if (!articles.length && more && !fail.length) {
      const back = () => T('ほかの記事はもうないので、最初の一覧に戻りました。', 'There are no more articles to show, so this is the first list again.');
      back.top = true;
      return load(false, false, false, back);
    }
    if (settings.topic === 'mine' && !articles.length && !fail.length) { if (listing) listView(); return; }
    if (!articles.length) { articles = LOCAL; notice = () => T('記事を取得できませんでした。内蔵の読み物を表示しています。', 'Could not load any articles. Showing the built-in stories instead.'); }
    else if (fail.length) notice = () => T(`${[...new Set(fail)].join('、')} の記事は取得できませんでした。`, `Could not load articles from ${[...new Set(fail)].join(', ')}.`);
    if (listing) listView();
  }

  /* 全分野から、全文が読めてまだ読んでいない記事を1本選んで開く */
  let drawnId = null;                 // ランダムで開いた記事
  const drawn = new Set(), anyOf = a => a[Math.floor(Math.random() * a.length)];
  async function readRandom(btn) {
    const seq = ++loadSeq, from = screen, alive = () => seq === loadSeq && screen === from;   // 選んでいる間に別の操作をしたら、やめる
    partial ||= loading; loading = false;
    btn.disabled = true; btn.textContent = T('選んでいます…', 'Choosing…');
    const rest = topics();
    let a;
    for (let i = 0; i < 6 && !a; i++) {
      const t = rest.splice(Math.floor(Math.random() * rest.length), 1)[0];
      const src = anyOf(t.feeds.filter(f => f.full));
      try {
        const items = await fetchFeed(src, t, false, alive, src.contes ? 1 + Math.floor(Math.random() * Math.ceil(CONTES.length / CPER)) : src.paged ? 1 + Math.floor(Math.random() * 3) : 1);
        a = anyOf(items.filter(x => (x.paras.length > 2 || x.lazy) && !readIds.includes(x.id) && !drawn.has(x.id)));
        if (a?.lazy) a = await fullText(a);
        if (a && a.paras.length < 3) a = null;
      } catch { /* 次の分野へ */ }
      if (!alive()) return;
    }
    if (!a) { a = anyOf(LOCAL); partial = true; notice = () => T('記事を取得できませんでした。内蔵の読み物を表示しています。', 'Could not load any articles. Showing the built-in stories instead.'); }
    drawn.add(a.id); drawnId = a.id; art = a; go(0);
  }
  const randomButton = (label, main) => h('button', { class: 'btn random' + (main ? ' main' : ''), type: 'button', onclick: e => readRandom(e.currentTarget) }, label);

  /* ---------- 翻訳 ---------- */
  class QuotaError extends Error {}
  /* word=true: 利用者投稿の訳は1語だと外れやすい（administré → Medicinal Product）ので、機械翻訳の結果を優先する
     word='phrase': 続いた語。そのまま頼むと、よく似た別の文の訳が返りやすい（il est parti hier → He is gone）。かっこで包むと機械翻訳が返りやすくなる */
  async function mymemory(text, to, word, from = 'fr') {
    const phrase = word === 'phrase', letters = s => s.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim();
    const d = await get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(phrase ? `(${text})` : text)}&langpair=${from}|${to}`);
    const t = plain(d.responseData?.translatedText);
    if (d.quotaFinished || Number(d.responseStatus) === 429 || /MYMEMORY WARNING/i.test(t)) throw new QuotaError();
    if (Number(d.responseStatus) !== 200 || !t || /QUERY LENGTH LIMIT|INVALID (?:TARGET|SOURCE)/i.test(t)) throw new Error('mymemory');
    if (word) {
      const near = (d.matches || []).filter(m => m.match >= 0.8 && m.translation);
      let best = near.find(m => m['created-by'] === 'MT!');
      if (phrase) {
        best ||= near.find(m => letters(m.segment) === letters(text) && (/\d/.test(text) || !/\d/.test(m.translation)));
        return plain(best ? best.translation : t).replace(/^[\s(（「"“]+|[\s)）」"”.。]+$/g, '');
      }
      best ||= near.sort((a, b) => Number(b.quality) - Number(a.quality))[0];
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
      const pick = (sec, lang) => [...new Set([...sec.matchAll(new RegExp(`\\{\\{trad[+-]*\\|${lang}\\|([^}|]+)`, 'g'))].map(m => m[1].replace(/[[\]]/g, '').trim()).filter(Boolean))].slice(0, 3);
      // 同じつづりの別の単語（pic = キツツキ／つるはし／頂点）は節が分かれている。訳のある節を3つまで、訳が同じものは1つにする
      const senses = [];
      for (const x of secs) {
        if (/flexion/.test(x.m[2])) continue;
        const v = { pos: WPOS[x.m[1].trim()], en: pick(x.s, 'en'), ja: pick(x.s, 'ja') };
        if ((v.en.length || v.ja.length) && !senses.some(o => (o.en[0] || o.ja[0]) === (v.en[0] || v.ja[0])) && senses.length < 3) senses.push(v);
      }
      const base = flex?.s.match(/^#\s.*(?:du verbe|de|d[’'])[’' ]*\[\[([^\]|#]+)/im)?.[1];
      // cornée（角膜）は形容詞 corné の女性形でもある。名詞の陰に隠れる形容詞の、もとの形
      const adj = secs.find(x => /flexion/.test(x.m[2]) && x.m[1].trim() === 'adjectif')?.s.match(/^#\s.*\[\[([^\]|#]+)/m)?.[1];
      return { title: t, adj: adj && adj !== t ? adj : null, pos: senses[0]?.pos || WPOS[(main || flex)?.m[1].trim()] || '', en: senses[0]?.en || [], ja: senses[0]?.ja || [], senses, base: base && base !== t ? base : null };
    }
    return null;
  }

  /* 内蔵辞書にない語。ウィクショナリー → 足りない言語だけ機械翻訳。候補の配列を返し、同じつづりの別の単語があれば sense を付ける */
  const isJa = s => /[\u3040-\u30ff\u4e00-\u9fff]/.test(s);
  async function lookupOnline(raw, forms) {      // forms = 続いた語のとき、辞書に載っていそうな形（Lang.phrase）
    const w = Lang.norm(raw), lo = w.toLowerCase();
    if (wordCache[w]) return wordCache[w];
    const titles = forms ? forms.slice(0, 45).map(f => f.replace(/'/g, '’')) : [...new Set([lo, w])];   // 言い回しの見出しは ’ で書かれている
    let e = titles.length ? await wiktionnaire(titles).catch(() => null) : null;
    let note = '';
    for (let i = 0; e && !e.en.length && i < 2; i++) {
      // 活用形 → 原形。訳語欄のない「〜é」の形容詞は、もとの動詞も試す
      const guess = !forms && !e.base && /[^é]é$/.test(e.title), base = e.base || (guess ? e.title.slice(0, -1) + 'er' : null);
      if (!base) break;
      const inDict = Lang.lookup(base).filter(x => x.lemma === base);
      if (inDict.length) return (wordCache[w] = [{ ...inDict[0], note: '変化形' }]);
      const n = await wiktionnaire([base]).catch(() => null);
      if (guess && !n?.en.length) break;
      note = guess ? '過去分詞' : '変化形';
      e = n || { title: base, pos: e.pos, en: [], ja: [] };
    }
    const lemma = Lang.norm(e?.title || lo);
    let found = e?.senses?.length ? e.senses : [{ pos: e?.pos || (forms ? '表現' : ''), en: e?.en || [], ja: e?.ja || [] }];
    if (e?.adj && e.senses?.length) {
      const n = await wiktionnaire([e.adj]).catch(() => null), v = n?.senses.find(x => x.pos === '形容詞') || { pos: '形容詞', en: [], ja: [] };
      if (!v.en[0] || !found.some(o => o.en.includes(v.en[0]))) found = [...found.slice(0, 2), { ...v, lemma: e.adj, note: '変化形' }];   // 意味が同じなら足さない（intégrale）
    }
    const many = found.length > 1;
    let quota = false, failed = false;
    const mt = async (...a) => { try { return await mymemory(...a); } catch (x) { failed = true; quota ||= x instanceof QuotaError; return ''; } };
    const list = (await Promise.all(found.map(async v => {
      const en = (v.pos === '動詞' && v.en.length ? 'to ' : '') + v.en.join(', ');
      const o = { lemma: v.lemma || (e ? lemma : w), posName: v.pos, note: v.note || note, en, ja: v.ja.join('、'), mt: {}, ...(many && { sense: true }) };
      const kind = forms ? 'phrase' : true;
      if (!o.en) { o.en = many && v.ja.length ? await mt(v.ja.join('、'), 'en', true, 'ja') : await mt(o.lemma, 'en', kind); o.mt.en = !!o.en; }
      if (!o.ja) {
        // フランス語の1語だけだと意味を選べず、外れやすい（pic → PIC）。意味が複数あるときは、その意味の英語を並べて訳す
        const fr = (!many || !en) && [o.lemma, 'ja', kind], viaEn = en && [en, 'ja', true, 'en'];
        const tries = (forms ? [viaEn, fr] : [fr, viaEn]).filter(Boolean);   // 言い回しは直訳になりやすいので、英語の訳から先に頼む
        for (const a of tries) { const t = await mt(...a); if (isJa(t)) { o.ja = t; o.mt.ja = true; break; } }
      }
      return o;
    }))).filter(o => o.en || o.ja);
    if (list.length === 1) delete list[0].sense;
    if (!list.length) throw quota ? new QuotaError() : new Error('not found');
    if (!failed) { wordCache = keepLast({ ...wordCache, [w]: list }, 600); store.set('words2', wordCache); }
    return list;
  }

  /* 続いた語。言い回しとして載っていればその訳、なければ選んだ部分をそのまま機械翻訳する */
  async function lookupPhrase(raw, words) {
    const forms = Lang.phrase(words);
    for (const f of forms) { const e = Lang.lookup(f).find(x => x.lemma === f); if (e) return [e]; }
    return lookupOnline(raw, forms);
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
    h('dt', { class: 'en', 'aria-label': T('英語', 'English') }, T('英', 'EN')), h('dd', { lang: 'en' }, en || T('訳が見つかりませんでした', 'No translation found'), mt.en ? h('span', { class: 'mt', lang: settings.lang }, T(' 機械翻訳', ' machine translation')) : ''),
    h('dt', { class: 'ja', 'aria-label': T('日本語', 'Japanese') }, T('日', 'JA')), h('dd', { lang: 'ja' }, ja || T('訳が見つかりませんでした', 'No translation found'), mt.ja ? h('span', { class: 'mt', lang: settings.lang }, T(' 機械翻訳', ' machine translation')) : ''));
  const posName = e => e.posName ?? Lang.POS[e.pos] ?? '';
  const enText = e => e.pos === 'v' ? 'to ' + e.en : e.en;

  /* ---------- 上の帯 ---------- */
  const todayText = () => T('きょう保存した単語 ', 'Saved today: ') + cards.filter(c => dayKey(c.added) === dayKey()).length;
  function header() {
    if ($('today')) $('today').textContent = todayText();
    const n = dueCards().length;
    $('due').textContent = n || ''; $('count').textContent = cards.length || '';
    const alive = streak.last === dayKey() || streak.last === dayKey(midnight(-1));
    $('streak').textContent = alive && streak.n ? T(`連続 ${streak.n} 日`, `${streak.n}-day streak`) : '';
  }
  function markDone() {
    if (streak.last === dayKey()) return;
    streak = { n: streak.last === dayKey(midnight(-1)) ? streak.n + 1 : 1, last: dayKey() };
    store.set('streak', streak); header();
  }

  /* ---------- 読む画面 ---------- */
  const savedForms = () => new Set(cards.flatMap(c => [c.fr, ...(c.forms || [])]));
  const lines = new Map();            // 本文の要素 → { text, toks, els }（toks と els は同じ並び）
  const wordsOf = s => Lang.tokenize(s).filter(t => t.word).map(t => Lang.norm(t.s).toLowerCase());
  function frText(text, tag, cls) {
    const toks = Lang.tokenize(text), line = { text, toks };
    line.els = toks.map((t, i) => {
      if (!t.word) return h('span', {}, t.s);
      const el = h('span', { class: 'w', role: 'button', tabindex: '0' }, t.s), go = () => tap(line, i);
      el.addEventListener('click', go);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      return el;
    });
    const box = h(tag, { class: cls, lang: 'fr' }, line.els);
    lines.set(box, line);
    markSaved();
    return box;
  }
  /* ---------- 記事の一覧 ---------- */
  let listing = false, screen = () => {};   // screen = いまの画面を描き直す関数（言語を変えたとき用）
  const tName = t => t ? T(t.name, t.en) : '', topicName = id => tName([MINE, ...TOPICS].find(t => t.id === id));
  const langButton = () => { const to = T('en', 'ja'); return h('button', { class: 'rep', type: 'button', lang: to, onclick: () => setLang(to) }, T('English', '日本語')); };
  const showList = () => { if (partial) load(); else listView(); window.scrollTo(0, 0); };
  /* 記事を開く。全文をまだ取っていない記事は、取ってから開く。待っている間に別の操作をしたら、開かない */
  let filling = null;
  async function start(a, btn) {
    if (a.lazy) {
      if (filling === a) return;
      const from = screen;
      filling = a;
      if (btn) { btn.disabled = true; btn.textContent = T('全文を読み込んでいます…', 'Loading the full text…'); } else listView();
      await fullText(a);
      const ok = filling === a && screen === from && articles.includes(a) && !$('dlg').open;
      if (filling === a) filling = null;
      if (!ok || !a.paras.length) { if (listing) listView(); return; }
    }
    filling = null; drawnId = null; art = a; go(0);
  }
  /* リンクを貼る欄。一覧を描き直しても書きかけが消えないよう、同じ要素を使い回す */
  const ADD_ERRORS = () => ({
    bad: T('リンクを読み取れませんでした。https:// から始まるリンクを貼ってください。', 'That does not look like a link. Please paste one that starts with https://.'),
    lang: T('フランス語のページではないようなので、追加しませんでした。', 'This page does not seem to be in French, so it was not added.'),
    dup: T('このリンクは、もう追加してあります。', 'You have already added this link.'),
    many: T(`追加できるサイトは ${MAX_SITES} 件までです。「整理する」から減らしてください。`, `You can add up to ${MAX_SITES} sites. Please remove some under “Manage”.`),
    full: T('ブラウザの保存領域がいっぱいで、追加できませんでした。', 'It could not be added because this browser is out of storage space.'),
    none: T('このリンクからは記事を見つけられませんでした。サイトの場合は、読みたい記事のリンクを直接貼ると読めることがあります。', 'No articles were found at this link. If it is a site, try pasting the link of the article itself.'),
    refused: T('このサイトは自動での読み込みを断っているため、追加できませんでした。', 'This site does not allow automated loading, so it could not be added.'),
    net: T('リンク先を開けませんでした。少し時間をおいて、もう一度試してください。', 'The link could not be opened. Please wait a moment and try again.') });
  let adder = null;
  function addForm() {
    if (adder?.lang === settings.lang) return adder.el;
    const input = h('input', { id: 'add-url', type: 'text', inputmode: 'url', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', placeholder: 'https://', enterkeyhint: 'go' });
    const btn = h('button', { class: 'btn main', type: 'submit' }, T('追加', 'Add')), msg = h('div', { class: 'said', role: 'status' });
    const say = (...x) => msg.replaceChildren(...x.filter(Boolean));
    async function run(url) {
      btn.disabled = true; say(T('リンク先を調べています。30秒ほどかかることがあります…', 'Checking the link. This can take about 30 seconds…'));
      try {
        const r = await addLink(url);
        input.value = '';
        say(h('p', {}, r.art ? T('記事を追加しました: ', 'Article added: ') : T('サイトを追加しました: ', 'Site added: '), h('span', { lang: 'fr' }, r.art ? r.art.title : r.site.name)),
          r.home && h('button', { class: 'rep', type: 'button', onclick: () => run(r.home) }, T('このサイトの新しい記事も読めるようにする', 'Also add new articles from this site')));
        if (settings.topic === 'mine' && listing) load();
      } catch (e) { const all = ADD_ERRORS(); say(h('p', {}, all[e.code] || all.net)); }
      btn.disabled = false;
    }
    const el = h('form', { class: 'adder', onsubmit: e => { e.preventDefault(); if (btn.disabled) return; const url = cleanUrl(input.value); if (url) run(url); else say(h('p', {}, ADD_ERRORS().bad)); } },
      h('label', { for: 'add-url' }, T('面白いサイトや記事のリンクを貼る', 'Paste a link to a site or an article')), h('div', { class: 'line' }, input, btn), msg,
      h('p', { class: 'note' }, T('サイトのリンクなら新しい記事が毎日届き、記事のリンクならその記事が読めます。このブラウザの中だけに保存されます。', 'A site link brings you its new articles every day; an article link saves that one article. Everything is stored only in this browser.')));
    adder = { lang: settings.lang, el };
    return el;
  }
  function mineDialog() {
    const row = (x, name, note, list) => h('div', { class: 'row' }, h('div', { class: 't' }, h('strong', { lang: 'fr' }, name), h('small', {}, note)),
      h('button', { class: 'del', type: 'button', 'aria-label': T(`${name} を削除`, `Delete ${name}`), onclick: () => { keepMine({ ...mine, [list]: mine[list].filter(y => y !== x) }); changed = true; mineDialog(); } }, T('削除', 'Delete')));
    dialog(T('追加したサイトと記事', 'Your sites and articles'), ...mine.sites.map(x => row(x, x.name, T('サイト', 'Site') + T('・', ' · ') + new URL(x.url).hostname, 'sites')), ...mine.arts.map(x => row(x, x.title, T('記事', 'Article') + T('・', ' · ') + x.source, 'arts')),
      !MINE.feeds.length && h('p', { class: 'note' }, T('追加したものはありません。', 'Nothing added yet.')));
  }
  let changed = false;                // 追加したものを消したので、閉じたら一覧を作り直す
  $('dlg').addEventListener('close', () => { if (changed) { changed = false; if (listing) load(); } });
  function listView() {
    closePop(); $('view').style.paddingBottom = ''; art = null; listing = true; screen = listView;
    const chip = (id, name) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(settings.topic === id), onclick: () => { settings.topic = id; store.set('settings', settings); load(); } }, name);
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': T('分野', 'Topics') }, chip('mix', T('いろいろ', 'Mix')), [MINE, ...TOPICS].map(t => chip(t.id, tName(t))));
    const mix = settings.topic === 'mix', own = settings.topic === 'mine', typing = document.activeElement?.id === 'add-url';
    const row = a => h('button', { class: 'row', type: 'button', onclick: () => start(a) },
      h('span', { class: 't' }, mix && a.topic && h('small', { class: 'topic' }, topicName(a.topic)), h('strong', { lang: 'fr' }, a.title),
        h('small', {}, dots([srcName(a.source), a.date && mdDate(a.date), filling === a ? T('全文を読み込んでいます…', 'loading the full text…') : a.lazy ? T('開くと全文を読み込みます', 'full text loads when opened') : a.paras.length > 2 ? T(`${a.paras.length}段落`, pl(a.paras.length, 'paragraph')) : a.paras.length ? T('要約のみ', 'summary only') : T('読み込めませんでした', 'could not be loaded'), readIds.includes(a.id) && T('読了', 'finished')]))));
    const warn = notice && h('p', { class: 'warn', role: 'status' }, notice()), local = articles === LOCAL;
    $('view').replaceChildren(...[chips, own ? addForm() : randomButton(T('全分野からランダムに1本読む', 'Random article from all topics')), (local || notice.top) && warn,
      articles.length > 0 && h('div', { class: 'list' }, articles.map(row)),
      own && !loading && MINE.feeds.length > 0 && h('div', { class: 'reprow' }, h('button', { class: 'rep', type: 'button', onclick: mineDialog }, T('追加したサイトと記事を整理する', 'Manage your sites and articles'))),
      loading ? h('p', { class: 'note', role: 'status' }, articles.length ? T('続きを読み込んでいます…', 'Loading more…') : T('記事を読み込んでいます…', 'Loading articles…')) : !local && !notice.top && warn,
      !loading && !local && !own && h('button', { class: 'btn main more', type: 'button', onclick: () => { load(false, false, true); window.scrollTo(0, 0); } }, T('ほかの記事を見る', 'Show other articles')),
      !loading && (!own || MINE.feeds.length > 0) && h('div', { class: 'reprow foot2' }, h('button', { class: 'rep', type: 'button', onclick: () => { load(true); window.scrollTo(0, 0); } }, T('最新の記事を取り直す', 'Check for new articles')), langButton())].filter(Boolean));
    const on = chips.querySelector('[aria-pressed=true]');       // スマホでは横に流れるので、選んだ分野が見える位置へ
    if (on) chips.scrollLeft = on.offsetLeft - chips.offsetLeft - 60;
    if (typing && own) $('add-url').focus({ preventScroll: true });
  }
  function open(a, p = 0) {
    art = a; para = Math.min(Math.max(p | 0, 0), a.paras.length);
    reader();
  }
  function go(p) { para = p; reader(); window.scrollTo(0, 0); $('view').focus({ preventScroll: true }); }

  function reader() {
    closePop(); lines.clear(); $('view').style.paddingBottom = ''; listing = false; screen = reader;
    const random = art.id === drawnId;
    progress = { id: art.id, para, ...((random || art.topic === 'mine') && !art.local && { art, random }) }; store.set('progress', progress);
    const n = art.paras.length, end = para >= n;
    const pick = h('button', { class: 'pick', type: 'button', onclick: showList },
      h('span', { class: 'go' }, T('← 記事の一覧', '← All articles')), h('span', {}, dots([srcName(art.source), art.date && mdDate(art.date)])));
    const kids = [pick, notice && !notice.top && h('p', { class: 'warn', role: 'status' }, notice()),
      h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(para + 1, n) / n * 100}%` })),
      h('div', { class: 'pos' }, h('span', {}, end ? T('読み終わりました', 'Finished') : T(`${para + 1} / ${n} 段落`, `Paragraph ${para + 1} of ${n}`)), h('span', { id: 'today' }, todayText())),
      random && art.topic && h('p', { class: 'topic' }, topicName(art.topic)), frText(art.title, 'h1', '')];
    if (end) {
      markDone();
      if (!readIds.includes(art.id)) { readIds = [...readIds, art.id].slice(-300); store.set('read', readIds); }
      const due = dueCards().length, next = articles[(articles.indexOf(art) + 1) % articles.length];
      kids.push(h('div', { class: 'para' },
        h('p', { style: 'margin-top:0' }, due ? T(`復習する単語が ${due} 語あります。`, `You have ${pl(due, 'word')} to review.`) : T('いま復習する単語はありません。', 'You have no words to review right now.')),
        h('div', { class: 'act', style: 'flex-wrap:wrap;margin-bottom:12px' },
          due > 0 && h('button', { class: 'btn main', type: 'button', onclick: startReview }, T('復習する', 'Review')),
          !random && h('button', { class: 'btn' + (due ? '' : ' main'), type: 'button', onclick: e => start(next, e.currentTarget) }, T('次の記事を読む', 'Next article')),
          randomButton(random ? T('ランダムにもう1本読む', 'Another random article') : T('ランダムに1本読む', 'Random article'), random && !due))));
    } else {
      const box = h('div', { class: 'ptr', 'aria-live': 'polite', hidden: true });
      const i = para, a = art;
      const btn = h('button', { type: 'button', 'aria-expanded': 'false', onclick: async () => {
        if (!box.hidden) { box.hidden = true; btn.textContent = T('この段落の訳を見る', 'Show translation'); btn.setAttribute('aria-expanded', 'false'); return; }
        box.hidden = false; btn.textContent = T('訳を閉じる', 'Hide translation'); btn.setAttribute('aria-expanded', 'true');
        if (box.dataset.ok) return;
        box.replaceChildren(h('span', { class: 'note' }, T('翻訳しています…', 'Translating…')));
        try {
          const t = await translatePara(a, i);
          box.replaceChildren(two(t.en, t.ja), t.mt ? h('span', { class: 'mt' }, T('機械翻訳（MyMemory）です。不自然な訳や誤訳が混じることがあります。', 'Machine translation (MyMemory). It may contain mistakes or unnatural wording.')) : '',
            h('div', { class: 'reprow' }, reportButton(() => ({ kind: '段落', art: a, fr: a.paras[i], items: [{ en: t.en, ja: t.ja, source: t.mt ? '機械翻訳' : '内蔵の読み物' }] }))));
          box.dataset.ok = '1';
        } catch (e) {
          const g = l => h('a', { href: `https://translate.google.com/?sl=fr&tl=${l}&op=translate&text=${encodeURIComponent(a.paras[i])}`, target: '_blank', rel: 'noopener noreferrer' }, l === 'en' ? T('英語', 'English') : T('日本語', 'Japanese'));
          box.replaceChildren(h('span', { class: 'note' }, e instanceof QuotaError ? T('きょうの無料翻訳の上限に達しました。', "Today's free translation limit has been reached. ") : T('翻訳を取得できませんでした。', 'Could not get a translation. '), T('Google 翻訳で開く: ', 'Open in Google Translate: '), g('en'), T(' ／ ', ' / '), g('ja')));
        }
      } }, T('この段落の訳を見る', 'Show translation'));
      kids.push(art.paid ? h('p', { class: 'note', style: 'margin:0 0 12px' }, T('有料の記事なので、公開されている途中までを表示しています。', 'This is a subscriber article, so only the free part is shown.')) : art.short && h('p', { class: 'note', style: 'margin:0 0 12px' }, T('全文を取れなかったので、要約だけを表示しています。', 'The full text could not be loaded, so only the summary is shown.')), !cards.length && h('p', { class: 'note', style: 'margin:0 0 12px' }, T('単語をタップすると、英語と日本語の訳が出ます。続いた単語は、なぞって選ぶか「つなげて訳す」を使うと、まとめて訳せます。', 'Tap a word to see its meaning in English and Japanese. To translate several words together, select them or use “Add a word”.')),
        h('div', { class: 'para' }, frText(art.paras[para], 'p', 'fr'),
        h('div', { class: 'foot' }, btn, art.url && h('a', { href: art.urls?.[para] || art.url, target: '_blank', rel: 'noopener noreferrer' }, T('元の記事', 'Original article'))), box));
    }
    kids.push(h('div', { class: 'nav' }, h('div', {},
      h('button', { class: 'btn', type: 'button', disabled: para === 0, onclick: () => go(para - 1) }, T('前へ', 'Previous')),
      !end && h('button', { class: 'btn main wide', type: 'button', onclick: () => go(para + 1) }, para === n - 1 ? T('読み終える', 'Finish') : T('次の段落', 'Next paragraph')))));
    $('view').replaceChildren(...kids.filter(Boolean));
  }

  /* ---------- 単語の訳 ---------- */
  const pop = $('pop');
  let popSel = null, popSeq = 0;      // popSel = 訳を出している範囲 { line, a, b }（a〜b は line.toks の番号）
  function closePop(refocus) {
    if (pop.hidden) return;
    pop.hidden = true; popSeq++;
    const s = popSel; popSel = null;
    s?.line.els.forEach(el => el.classList.remove('on'));
    if (refocus) s?.line.els[s.a].focus({ preventScroll: true });
  }
  function placePop() {
    if (!popSel) return;
    const p = popSel.line.els[popSel.a].getBoundingClientRect(), q = popSel.line.els[popSel.b].getBoundingClientRect(), W = pop.offsetWidth, H = pop.offsetHeight;
    if (window.innerWidth <= 560) {      // スマホでは下から出る。選んだ語が隠れるときは、本文を上へ送る
      const over = Math.min(q.bottom + 14 - (window.innerHeight - H), p.top - 8);
      if (over > 0) { $('view').style.paddingBottom = H + 60 + 'px'; window.scrollBy(0, over); }
      return;
    }
    const r = p.top === q.top ? { left: p.left, width: q.right - p.left, top: p.top, bottom: q.bottom } : { left: q.left, width: q.width, top: p.top, bottom: q.bottom };
    const below = r.bottom + 8 + H <= window.innerHeight - 80 || r.top - 8 - H < 0;
    pop.style.left = Math.max(12, Math.min(r.left + r.width / 2 - W / 2, document.documentElement.clientWidth - W - 12)) + window.scrollX + 'px';
    pop.style.top = (below ? r.bottom + 8 : r.top - 8 - H) + window.scrollY + 'px';
  }
  const cardOf = e => cards.find(c => c.fr === e.lemma && c.pos === posName(e) && (!e.sense || c.en === enText(e)));
  const flat = s => Lang.norm(s).replace(/\s+/g, ' ');
  function addCard(e, t, text) {
    const surface = flat(t.s).toLowerCase();
    let from = 0, ctx = text;
    for (const s of Lang.sentences(text)) { if (t.at < from + s.length) { ctx = s; break; } from += s.length; }
    const lead = ctx.length - ctx.trimStart().length;
    const card = { fr: e.lemma, pos: posName(e), en: enText(e), ja: e.ja, mt: e.mt || {}, forms: surface === e.lemma ? [] : [surface], ctx: ctx.trim(), at: t.at - from - lead, len: t.s.length, step: 0, due: Date.now(), added: Date.now(), ...(e.sense && { sense: true }) };
    cards.push(card); saveCards();
    return card;
  }
  /* 保存した単語と言い回しに下線を引く */
  function markSaved() {
    const saved = savedForms(), phrases = [...saved].filter(f => /[ ']/.test(f)).map(wordsOf).filter(p => p.length > 1);
    for (const { toks, els } of lines.values()) {
      const at = toks.flatMap((t, i) => t.word ? [i] : []), ws = at.map(i => Lang.norm(toks[i].s).toLowerCase());
      const on = new Set(at.filter((i, k) => saved.has(Lang.lookup(toks[i].s)[0]?.lemma ?? ws[k])));
      for (const p of phrases) ws.forEach((_, k) => { if (p.every((w, n) => ws[k + n] === w)) for (let i = at[k]; i <= at[k + p.length - 1]; i++) on.add(i); });
      els.forEach((el, i) => el.classList.toggle('saved', on.has(i)));
    }
  }
  const MAX_WORDS = 12;
  /* 訳を出す。a〜b が2語以上なら、まとめて訳す。from は「前後の語とつなげる」で広げた向き（-1 / 1） */
  async function tap(line, a, b = a, from) {
    if (popSel?.line === line && popSel.a === a && popSel.b === b) return closePop(true);
    closePop();
    const seq = ++popSeq, { text, toks, els } = line, many = b > a;
    const t = { at: toks[a].at, s: text.slice(toks[a].at, toks[b].at + toks[b].s.length) }, words = toks.slice(a, b + 1).filter(x => x.word).map(x => x.s);
    popSel = { line, a, b }; els.slice(a, b + 1).forEach(el => el.classList.add('on')); pop.hidden = false;
    const x = h('button', { class: 'x', type: 'button', 'aria-label': T('閉じる', 'Close'), onclick: () => closePop(true) }, '×');
    let auto = null;                  // タップで自動的に保存した単語
    /* となりの語。文の切れ目は越えない */
    const beside = (i, d) => { let gap = ''; for (i += d; toks[i]; i += d) { if (toks[i].word) return /[.!?…;:\n]/.test(gap) ? -1 : i; gap += toks[i].s; } return -1; };
    const widen = () => {
      const button = (i, d) => i >= 0 && words.length < MAX_WORDS && h('button', { type: 'button', 'data-d': d, 'aria-label': d < 0 ? T(`前の ${toks[i].s} をつなげる`, `Add ${toks[i].s} before`) : T(`次の ${toks[i].s} をつなげる`, `Add ${toks[i].s} after`), onclick: () => {
        // 1語目は選ぶためにタップしただけなので、自動の保存は取り消す
        if (auto && cards.includes(auto)) { cards = cards.filter(c => c !== auto); saveCards(); markSaved(); }
        getSelection().removeAllRanges();
        if (d < 0) tap(line, i, b, d); else tap(line, a, i, d);
      } }, d < 0 && '← ', h('span', { lang: 'fr' }, toks[i].s), d > 0 && ' →');
      const bs = [button(beside(a, -1), -1), button(beside(b, 1), 1)].filter(Boolean);
      return bs.length > 0 && h('div', { class: 'widen' }, h('span', {}, T('つなげて訳す', 'Add a word')), bs);
    };
    const show = (...kids) => {
      const d = from || (pop.contains(document.activeElement) && document.activeElement.dataset.d);
      pop.replaceChildren(...kids.filter(Boolean), x);
      if (d) (pop.querySelector(`[data-d="${d}"]`) || pop.querySelector('[data-d]') || x).focus({ preventScroll: true });
      from = 0; placePop();
    };
    const head = () => h('div', { class: 'head' }, h('span', { class: 'lemma', lang: 'fr' }, t.s));
    if (words.length > MAX_WORDS) return show(head(), h('p', { class: 'form' }, T(`一度に訳せるのは ${MAX_WORDS} 語までです。長い部分は「この段落の訳を見る」を使ってください。`, `You can translate up to ${MAX_WORDS} words at a time. For longer parts, use “Show translation” below the paragraph.`)));
    let list = many ? [] : Lang.lookup(t.s);
    if (!list.length) {
      show(head(), h('p', { class: 'form' }, T('調べています…', 'Looking it up…')), widen());
      if (many) { await sleep(500); if (seq !== popSeq) return; }     // 続けて広げている間は頼まない
      try { list = many ? await lookupPhrase(phraseText(t.s), words) : await lookupOnline(t.s); }
      catch (e) {
        if (seq !== popSeq) return;
        return show(head(), h('p', { class: 'form' }, e instanceof QuotaError ? T('きょうの無料翻訳の上限に達したため、訳を取得できませんでした。', "No translation available: today's free limit has been reached.") : T('訳を取得できませんでした。通信状況を確認してください。', 'Could not get a translation. Please check your connection.')), widen());
      }
      if (seq !== popSeq) return;
    }
    let isNew = false;
    // 同じつづりの別の単語が並ぶときは、どれが文に合うか分からないので自動では保存しない。続いた語も、選び直すことが多いので自動では保存しない
    if (!many && !list.some(cardOf) && !list[0].sense) { auto = addCard(list[0], t, text); isNew = true; markSaved(); }
    const draw = () => {
      const block = (e, i) => {
        const has = cardOf(e);
        return h('div', { class: i ? 'alt' : '' },
          h('div', { class: 'head' }, h('span', { class: 'lemma', lang: 'fr' }, e.lemma), h('span', { class: 'pos-tag' }, gram(posName(e)))),
          (e.note || flat(t.s).toLowerCase() !== e.lemma.toLowerCase()) && h('p', { class: 'form' }, h('i', { lang: 'fr' }, t.s), e.note ? T('：', ': ') + gram(e.note) : ''),
          two(enText(e), e.ja, e.mt),
          h('div', { class: 'save' }, h('span', { role: 'status' }, has ? (isNew ? T('単語帳に保存しました', 'Saved to your words') : T('単語帳にあります', 'In your words')) : ''),
            has ? h('button', { type: 'button', onclick: () => { cards = cards.filter(c => c !== has); saveCards(); markSaved(); draw(); } }, isNew ? T('取り消す', 'Undo') : T('単語帳から外す', 'Remove'))
              : h('button', { type: 'button', onclick: () => { addCard(e, t, text); isNew = true; markSaved(); draw(); } }, list.length > 1 ? T('この意味を保存', 'Save this meaning') : T('保存する', 'Save'))));
      };
      const choose = list[0].sense && !list.some(cardOf) && h('p', { class: 'note choose' }, T('同じつづりの別の単語があります。文に合う意味を選んで保存してください。', 'Several words share this spelling. Save the meaning that fits the sentence.'));
      show(choose, ...list.map(block), widen(), h('div', { class: 'reprow' }, reportButton(() => ({ kind: '単語', art, fr: flat(t.s), ctx: sentenceAt(text, t.at),
        items: list.map(e => ({ lemma: e.lemma, pos: posName(e), en: enText(e), ja: e.ja, mt: e.mt, source: sourceOf(e) })) }))));
    };
    draw();
  }
  /* 文頭の大文字は、辞書にある語なら小文字にする（固有名詞は残す） */
  function phraseText(s) {
    const one = flat(s), first = Lang.tokenize(one).find(t => t.word)?.s || '';
    return first && !Lang.lookup(first).some(e => e.pos === 'N') && Lang.lookup(first.toLowerCase()).length ? one[0].toLowerCase() + one.slice(1) : one;
  }
  /* 本文をなぞって2語以上選んだら、まとめて訳す（パソコンはドラッグ、スマホは長押ししてから範囲を広げる） */
  let held = false, pressed = null, picked = '', pickTimer = 0;
  function pickSelected() {
    const s = getSelection();
    if (held || !s.rangeCount || s.isCollapsed) return;
    const r = s.getRangeAt(0), node = r.startContainer, box = (node.nodeType === 1 ? node : node.parentElement).closest('#view [lang=fr]'), line = lines.get(box);
    if (!line) return;
    const before = document.createRange();
    before.selectNodeContents(box); before.setEnd(r.startContainer, r.startOffset);
    const from = before.toString().length, to = box.contains(r.endContainer) ? from + r.toString().length : line.text.length;
    const hit = line.toks.flatMap((t, i) => t.word && t.at < to && t.at + t.s.length > from ? [i] : []), a = hit[0], b = hit[hit.length - 1];
    if (hit.length < 2 || picked === a + '-' + b) return;
    picked = a + '-' + b;                                             // 閉じたあと、同じ範囲でまた開かないように覚えておく
    if (!(popSel?.line === line && popSel.a === a && popSel.b === b)) tap(line, a, b);
  }
  // Chrome では tabindex の付いた語からドラッグを始めると選択できないので、押している間だけ外す
  document.addEventListener('mousedown', e => { if (e.button || e.ctrlKey) return; held = true; pressed = e.target.closest?.('.w'); pressed?.removeAttribute('tabindex'); });
  document.addEventListener('mouseup', () => { held = false; pressed?.setAttribute('tabindex', '0'); pressed = null; clearTimeout(pickTimer); pickTimer = setTimeout(pickSelected, 0); });
  document.addEventListener('selectionchange', () => { if (getSelection().isCollapsed) picked = ''; clearTimeout(pickTimer); pickTimer = setTimeout(pickSelected, 450); });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest?.('.w')) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) closePop(true); });
  window.addEventListener('resize', placePop);

  /* ---------- 復習 ---------- */
  const STEPS = [0, 1, 3, 7, 14, 30];
  const back = () => { if (art) go(para); else showList(); };
  let queue = [], total = 0, firstOk = 0, missed = new Set();
  function startReview() {
    closePop(); $('view').style.paddingBottom = ''; listing = false; screen = startReview; if ($('dlg').open) $('dlg').close();
    queue = dueCards().sort((a, b) => a.due - b.due); total = queue.length; firstOk = 0; missed = new Set();
    if (total) return quiz();
    const next = cards.length ? Math.min(...cards.map(c => c.due)) : 0;
    $('view').replaceChildren(h('h1', {}, T('いま復習する単語はありません', 'No words to review right now')),
      h('p', {}, next ? T(`次の復習は ${mdDate(next)} です。`, `Your next review is on ${mdDate(next)}.`) : T('記事の単語をタップすると、ここで復習できるようになります。', 'Tap words in an article and you can review them here.')),
      h('button', { class: 'btn main', type: 'button', onclick: back }, T('記事に戻る', 'Back to the articles')));
  }
  function context(c, reveal) {
    if (!c.ctx) return null;
    const w = c.ctx.slice(c.at, c.at + c.len);
    return h('p', { class: 'ctx', lang: 'fr' }, c.ctx.slice(0, c.at), reveal ? h('b', {}, w) : h('b', { 'aria-label': T('空欄', 'blank') }, '＿'.repeat(Math.max(2, Math.ceil(w.length / 2)))), c.ctx.slice(c.at + c.len));
  }
  function quiz() {
    if (!queue.length) return reviewDone();
    screen = quiz;
    const c = queue[0], left = queue.length;
    const input = h('input', { type: 'text', lang: 'fr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': T('フランス語（辞書に載っている形）', 'French (dictionary form)'), placeholder: T('フランス語で（辞書に載っている形）', 'In French (dictionary form)') });
    const acc = h('div', { class: 'acc' }, [...'éèêëàâçîïôùûœ'].map(ch => h('button', { type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => { input.setRangeText(ch, input.selectionStart, input.selectionEnd, 'end'); input.focus(); } }, ch)));
    const out = h('div', { 'aria-live': 'polite' });
    const act = h('div', { class: 'act' }, h('button', { class: 'btn main wide', type: 'submit' }, T('答え合わせ', 'Check')), h('button', { class: 'btn', type: 'button', onclick: () => check('') }, T('わからない', "I don't know")));
    const form = h('form', { class: 'quiz', onsubmit: e => { e.preventDefault(); check(input.value.trim()); }, onkeydown: e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); } }, two(c.en, c.ja, c.mt), context(c, false), input, acc, act, out);
    function check(ans) {
      const g = Lang.grade(ans, c.fr);
      queue.shift();
      if (g === 'wrong') { c.step = 0; c.due = Date.now(); missed.add(c); queue.push(c); }
      else { if (!missed.has(c)) firstOk++; c.step = missed.has(c) ? 1 : Math.min(c.step + 1, STEPS.length - 1); c.due = midnight(STEPS[c.step]); }
      saveCards();
      input.disabled = true; acc.hidden = true; act.hidden = true;
      form.querySelector('.ctx')?.replaceWith(context(c, true));
      const next = h('button', { class: 'btn main wide', type: 'button', onclick: quiz }, queue.length ? T('次へ', 'Next') : T('結果を見る', 'See results'));
      out.replaceChildren(h('div', { class: 'res' },
        h('p', { class: g === 'wrong' ? 'bad' : 'good' }, { exact: T('正解です', 'Correct'), accent: T('正解です（アクセント記号に注意）', 'Correct (watch the accents)'), wrong: ans ? T('不正解です。あとでもう一度出ます', 'Not quite. This word will come up again') : T('あとでもう一度出ます', 'This word will come up again') }[g]),
        h('p', {}, h('span', { class: 'lemma', lang: 'fr' }, c.fr), ' ', h('span', { class: 'pos-tag' }, gram(c.pos))),
        h('div', { class: 'act' }, next), h('div', { class: 'reprow' }, reportButton(() => cardAbout(c)))));
      next.focus();
    }
    $('view').replaceChildren(h('div', { class: 'bar' }, h('i', { style: `width:${(total - left) / total * 100}%` })),
      h('div', { class: 'pos' }, h('span', {}, T(`残り ${left} 語`, `${pl(left, 'word')} left`)), h('button', { type: 'button', onclick: back }, T('中断して記事に戻る', 'Stop and go back'))), form);
    window.scrollTo(0, 0); input.focus();
  }
  function reviewDone() {
    markDone(); screen = reviewDone;
    $('view').replaceChildren(h('h1', {}, T('復習が終わりました', 'Review finished')), h('p', {}, T(`${total} 語のうち、1回目で正解したのは ${firstOk} 語です。間違えた語は明日もう一度出ます。`, `You got ${firstOk} of ${pl(total, 'word')} right on the first try. Any words you missed will come up again tomorrow.`)),
      h('button', { class: 'btn main', type: 'button', onclick: back }, T('記事に戻る', 'Back to the articles')));
  }

  /* ---------- 一覧・設定 ---------- */
  function dialog(title, ...body) {
    closePop();
    const d = $('dlg');
    d.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, title), h('button', { type: 'button', onclick: () => d.close() }, T('閉じる', 'Close'))), h('div', { class: 'db' }, ...body.filter(Boolean)));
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
    const text = h('textarea', { id: 'rep-text', rows: '4', maxlength: '1000', placeholder: isTr ? T('例: ここでは「〜」という意味だと思います', 'e.g. I think it means “…” here') : T('例: この分野の記事も読みたいです', 'e.g. I would like articles on this topic too') });
    const msg = h('p', { class: 'note', role: 'status' }), send = h('button', { class: 'btn main wide', type: 'submit' }, T('送信', 'Send'));
    const form = h('form', { class: 'report', onsubmit: async e => {
      e.preventDefault();
      const picked = boxes.filter(b => b.checked).map(b => b.value), comment = text.value.trim();
      if (!picked.length && !comment) { msg.textContent = isTr ? T('おかしい所を選ぶか、気づいた点を書いてください。', 'Please choose what is wrong or write a comment.') : T('内容を書いてください。', 'Please write something first.'); return; }
      send.disabled = true; msg.textContent = T('送信しています…', 'Sending…');
      const join = f => about.items.map(f).filter(Boolean).join(' ／ ');
      try {
        await sendReport({ id, kind: about.kind, fr: about.fr, en: join(x => x.en), ja: join(x => x.ja), source: [...new Set(about.items.map(x => x.source))].join('、'),
          lemma: join(x => x.lemma && `${x.lemma}（${x.pos}）`), points: picked.join('、'), comment, ctx: about.ctx || '', article: about.art ? `${about.art.title}（${about.art.source}）` : '', url: about.art?.url || '' });
        if (!form.isConnected) return;
        form.replaceChildren(h('p', { role: 'status' }, T('送りました。ありがとうございます。', 'Sent. Thank you!')), h('button', { class: 'btn main', type: 'button', onclick: done || (() => $('dlg').close()) }, done ? T('単語帳に戻る', 'Back to your words') : T('閉じる', 'Close')));
        form.querySelector('button').focus();
      } catch { send.disabled = false; msg.textContent = T('送信できませんでした。通信状況を確認して、もう一度送ってください。', 'Could not send it. Please check your connection and try again.'); }
    } },
      isTr && h('div', { class: 'about' }, h('p', { lang: 'fr', class: about.kind === '単語' ? 'lemma' : 'ctx' }, about.fr), ...about.items.map(x => h('div', {}, about.items.length > 1 && h('p', { class: 'note' }, h('span', { lang: 'fr' }, x.lemma), ` ${gram(x.pos)}`), two(x.en, x.ja, x.mt)))),
      isTr && h('fieldset', {}, h('legend', {}, T('おかしい所', 'What is wrong?')), points.map((p, i) => h('label', {}, boxes[i], T(p, { 英語の訳: 'English translation', 日本語の訳: 'Japanese translation', '品詞・もとの形': 'Part of speech or base form' }[p])))),
      h('label', { for: 'rep-text' }, isTr ? T('気づいた点や、正しいと思う訳（書かなくても送れます）', 'Comment or a better translation (optional)') : T('こうなってほしい、うまく動かない、など', 'What would you like to see, or what is not working?')), text,
      h('p', { class: 'note' }, isTr ? T('上の内容と、元の文、記事の題名と URL が、このアプリの作成者に届きます。名前は送りません。', 'The details above, the original sentence, and the article title and URL will be sent to the maker of this app. Your name is not sent.') : T('書いた内容と、開いている記事があればその題名と URL が、このアプリの作成者に届きます。名前や単語帳の中身は送りません。', 'Your message, plus the title and URL of any article you have open, will be sent to the maker of this app. Your name and saved words are not sent.')), send, msg);
    dialog(isTr ? T('訳の誤りを報告', 'Report a wrong translation') : T('要望や不具合を送る', 'Send feedback or report a problem'), form);
  }
  const reportButton = (about, label = T('訳の誤りを報告', 'Report a wrong translation'), done) => h('button', { class: 'rep', type: 'button', onclick: () => reportDialog(about(), done) }, label);
  const cardAbout = c => ({ kind: '単語', fr: c.fr, ctx: c.ctx, items: [{ lemma: c.fr, pos: c.pos, en: c.en, ja: c.ja, mt: c.mt, source: sourceOf({ lemma: c.fr, posName: c.pos, mt: c.mt }) }] });
  function cardsDialog(removed = []) {              // removed = いままとめて消した単語（元に戻せるように）
    const list = [...cards].sort((a, b) => b.added - a.added), known = new Set();
    const bulk = h('button', { class: 'btn main wide', type: 'button', onclick: () => { cards = cards.filter(c => !known.has(c)); saveCards(); markSaved(); cardsDialog([...known]); } });
    const bar = h('div', { class: 'bulk', hidden: true }, bulk);
    const check = c => h('input', { type: 'checkbox', 'aria-label': T(`${c.fr} を選ぶ`, `Select ${c.fr}`), onchange: e => {
      if (e.target.checked) known.add(c); else known.delete(c);
      bar.hidden = !known.size; bulk.textContent = T(`${known.size} 語を消す`, `Remove ${pl(known.size, 'word')}`);
    } });
    const undo = removed.length > 0 && h('p', { class: 'undone', role: 'status' }, T(`${removed.length} 語を消しました。`, `Removed ${pl(removed.length, 'word')}.`), h('button', { type: 'button', onclick: () => { cards = [...cards, ...removed]; saveCards(); markSaved(); cardsDialog(); } }, T('元に戻す', 'Undo')));
    dialog(T(`単語帳（${cards.length}語）`, `Your words (${cards.length})`), undo, list.length > 0 && h('p', { class: 'note', style: 'margin:8px 0 0' }, T('チェックを入れると、まとめて消せます。', 'Check words to remove them together.')), ...(list.length ? list.map(c => h('div', { class: 'row' },
      h('label', { class: 'known' }, check(c)),
      h('div', { class: 't' }, h('strong', { lang: 'fr' }, c.fr), h('small', {}, dots([gram(c.pos), T('次の復習 ', 'next review: ') + (c.due <= Date.now() ? T('いま', 'now') : mdDate(c.due))])), two(c.en, c.ja, c.mt)),
      h('div', { class: 'side' }, h('button', { class: 'del', type: 'button', 'aria-label': T(`${c.fr} を削除`, `Delete ${c.fr}`), onclick: () => { cards = cards.filter(x => x !== c); saveCards(); markSaved(); cardsDialog(); } }, T('削除', 'Delete')),
        reportButton(() => cardAbout(c), T('報告', 'Report'), () => cardsDialog())))).concat(bar)
      : [h('p', { class: 'note' }, T('まだ単語がありません。記事の単語をタップすると、ここに保存されます。', 'No words yet. Tap a word in an article and it will be saved here.'))]));
  }
  function settingsDialog() {
    const box = t => h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !settings.off.includes(t.id), onchange: e => {
      settings.off = e.target.checked ? settings.off.filter(x => x !== t.id) : [...settings.off, t.id];
      store.set('settings', settings); changed = true;
    } }), h('span', { class: 't' }, h('strong', {}, tName(t)), h('small', {}, [...new Set(t.feeds.map(f => srcName(f.name) + (f.full && !f.mine && !f.links ? T('（全文）', ' (full text)') : '')))].join(T('、', ', ')))));
    let changed = false;
    const langs = h('fieldset', { class: 'langs' }, h('legend', {}, T('表示の言語 / Language', 'Language / 表示の言語')),
      [['ja', '日本語'], ['en', 'English']].map(([id, name]) => h('button', { type: 'button', class: 'chip', lang: id, 'aria-pressed': String(settings.lang === id), onclick: () => { setLang(id); settingsDialog(); } }, name)),
      h('p', { class: 'note' }, T('訳は、どちらを選んでも英語と日本語の両方が出ます。', 'Translations are always shown in both English and Japanese.')));
    dialog(T('設定', 'Settings'), langs, h('p', { class: 'note', style: 'margin:8px 0 0' }, T('「いろいろ」に入れる分野。ニュース・笑える話・短編小説・歴史の実話と自分で追加したものは毎日、ほかは日替わりで3分野ずつ入ります。', 'Topics to include in Mix. News, funny stories, short stories, true stories from history and your own links appear every day; three of the other topics are picked each day.')), ...topics().map(box),
      h('p', { class: 'note' }, T('短編小説は、著作権の切れた作品を Wikisource から読み込みます。題名に添えた一言はこのアプリで付けたものです。Le Gorafi は嘘のニュースを書くサイトなので、内容は事実ではありません。', 'The short stories are out of copyright and come from Wikisource; the line after each title was written for this app. Le Gorafi is a satirical site, so its news is not real.')),
      h('p', { class: 'note' }, T('自分で追加したリンクは、ページを読み込むために中継サービスの Jina Reader に送られます。ログインが必要なページや、人に見せたくないリンクは貼らないでください。', 'Links you add are sent to Jina Reader, a service that fetches the page. Please do not paste private links or pages that require a login.')),
      h('p', { class: 'note' }, T('単語の訳は内蔵辞書から出します。載っていない語だけ、フランス語版ウィクショナリー（CC BY-SA）と MyMemory の機械翻訳に問い合わせます。単語帳はこのブラウザの中だけに保存されます。', 'Word meanings come from the built-in dictionary. Words it does not have are looked up in the French Wiktionary (CC BY-SA) and with MyMemory machine translation. Your words are saved only in this browser.')),
      reportButton(() => ({ kind: '要望・不具合', art, fr: '', items: [] }), T('要望や不具合を送る', 'Send feedback or report a problem')));
    $('dlg').addEventListener('close', () => { if (changed && settings.topic === 'mix' && !art) load(); }, { once: true });
  }

  /* ---------- 画面の言語 ---------- */
  function applyLang() {
    document.documentElement.lang = settings.lang;
    document.title = T('仏語ニュース帳', 'French News Notebook');
    $('home').textContent = T('仏語ニュース帳', 'French News');
    $('open-review').firstChild.data = T('復習', 'Review'); $('open-cards').firstChild.data = T('単語帳', 'Words'); $('open-settings').textContent = T('設定', 'Settings');
    pop.setAttribute('aria-label', T('単語の訳', 'Word meaning'));
    document.querySelector('link[rel=manifest]').href = T('manifest.webmanifest', 'manifest.en.webmanifest');   // ホーム画面に置いたときの名前
    document.querySelector('meta[name=apple-mobile-web-app-title]').content = T('仏語ニュース', 'French News');
    header();
  }
  function setLang(id) { settings.lang = id; store.set('settings', settings); applyLang(); screen(); }

  $('home').addEventListener('click', showList);
  $('open-review').addEventListener('click', startReview);
  $('open-cards').addEventListener('click', () => cardsDialog());
  $('open-settings').addEventListener('click', settingsDialog);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  // 古い形式の控えと、3日より前の控えを消す
  for (const k of Object.keys(localStorage)) if (/^fnews\.(?:words$|(?:feed|[fw]\d)\.)/.test(k)) {
    const d = store.get(k.slice(6))?.day;
    if (!/^fnews\.(?:f3|w5)\./.test(k) || !d || Date.parse(d) < Date.now() - 3 * DAY) localStorage.removeItem(k);
  }
  /* 保存済みの単語の訳を、いまの辞書に合わせる（誤訳を直したとき、保存した人の単語帳にも届くように）。復習の進み具合は変えない */
  function syncCards() {
    const fits = (c, e) => !c.pos || posName(e) === c.pos || (c.pos === '名詞' && ['m', 'f'].includes(e.pos));   // 辞書にない語は「名詞」とだけ保存されている
    const words = s => new Set(s.toLowerCase().match(/\b(?!(?:the|and|also|for|with)\b)[a-z]{3,}/g));
    const near = (c, e) => { const a = words(c.en); return [...words(enText(e))].some(x => a.has(x)); };
    let changed = false;
    for (const c of [...cards]) {
      const hits = Lang.lookup(c.fr).filter(e => e.lemma === c.fr && fits(c, e));
      // 同じつづりの別の単語（manche = 袖／柄）を取り違えないよう、意味が重なるものを優先する。選んで保存した意味は、重なるものがなければそのまま残す
      const e = (!c.sense && hits.find(e => posName(e) === c.pos)) || hits.find(e => near(c, e)) || (!c.sense && hits.length === 1 && hits[0]);
      if (!e || (c.pos === posName(e) && c.en === enText(e) && c.ja === e.ja)) continue;
      if (cards.some(x => x !== c && x.fr === c.fr && x.pos === posName(e))) cards = cards.filter(x => x !== c);   // 直った訳でもう保存し直してある
      else Object.assign(c, { pos: posName(e), en: enText(e), ja: e.ja, mt: {}, sense: undefined });
      changed = true;
    }
    if (changed) store.set('cards', cards);
  }

  syncCards(); applyLang(); load(false, true);
})();
