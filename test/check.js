// node test/check.js [記事テキスト] — 辞書引き・単語分割・判定の確認。テキストを渡すと網羅率も出す
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const Lang = require('../lang.js'), { DICT_SRC } = require('../dict.js');
DICT_SRC.trim().split('\n').forEach((l, i) => { const f = l.split(';'), n = f.length; assert((n === 4 || n === 5) && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(f[4] || ''), `辞書 ${i + 1} 行目の形式: ${l}`); });   // 訳の中に ; を書くと欄がずれる
Lang.build(DICT_SRC);
const first = w => { const h = Lang.lookup(w)[0]; return h ? h.lemma : null; };
const cases = {
  pic: 'pic', pics: 'pic', moules: 'moule', loue: 'louer', voiles: 'voile', poêle: 'poêle', mouillettes: 'mouillette', cornées: 'cornée', cornés: 'corné', issus: 'issu', maternels: 'maternel', serrent: 'serrer', pondent: 'pondre', pondu: 'pondre', imposante: 'imposant', Flocons: 'flocon', blanche: 'blanc', rapières: 'rapière', xiphos: 'xiphos', valables: 'valable', coquilles: 'coquille',
  eût: 'avoir', fût: 'être', fis: 'faire', fus: 'être', vînt: 'venir', allât: 'aller', allai: 'aller', vîmes: 'voir', aperçut: 'apercevoir', aperçus: 'apercevoir', cria: 'crier', saisit: 'saisir', enfuit: 'enfuir', interrompit: 'interrompre', souriait: 'sourire', sous: 'sous', chevaux: 'cheval', folle: 'fou', bijoux: 'bijou', malins: 'malin', copine: 'copine', assise: 'assis', finis: 'finir', vis: 'vivre', suis: 'être', dis: 'dire',
  aideraient: 'aider', affaibli: 'affaiblir', est: 'être', a: 'avoir', suis: 'être', été: 'être', fait: 'faire', prendraient: 'prendre',
  appelle: 'appeler', rejette: 'rejeter', achètent: 'acheter', mènera: 'mener', espère: 'espérer', protègent: 'protéger', célébrée: 'célébrer',
  menaçait: 'menacer', annonça: 'annoncer', engageons: 'engager', envoie: 'envoyer', enverra: 'envoyer', paie: 'payer', reçu: 'recevoir',
  craignent: 'craindre', rejoint: 'rejoindre', construite: 'construire', détruits: 'détruire', découvertes: 'découverte', matériaux: 'matériau', couverte: 'couvrir', offert: 'offrir',
  reconnaissons: 'reconnaître', apparu: 'apparaître', maintient: 'maintenir', intervenu: 'intervenir', soumise: 'soumettre', permettra: 'permettre',
  défendu: 'défendre', élu: 'élire', écrit: 'écrire', interdit: 'interdire', convaincu: 'convaincre', poursuivi: 'poursuivre', survécu: 'survivre',
  puisse: 'pouvoir', veuille: 'vouloir', sache: 'savoir', faudrait: 'falloir', fut: 'être', ayant: 'avoir', soient: 'être', prévoit: 'prévoir', accru: 'accroître',
  yeux: 'œil', travaux: 'travail', journaux: 'journal', nationales: 'national', nouvelles: 'nouveau', belles: 'beau', actrices: 'acteur',
  premières: 'premier', européenne: 'européen', religieuses: 'religieux', 'États-Unis': 'États-Unis', Paris: 'Paris', Conseil: 'conseil', "l'": 'le', 'D’': 'de', dues: 'devoir',
  conclu: 'conclure', incluse: 'inclure', résolvent: 'résoudre', extraite: 'extraire', cuits: 'cuire', suggèrent: 'suggérer', conçue: 'concevoir', oiseaux: 'oiseau', œufs: 'œuf', douces: 'doux', consommatrices: 'consommateur',
};
let bad = 0;
for (const [w, l] of Object.entries(cases)) if (first(w) !== l) { bad++; console.log('NG', w, '→', first(w), '期待', l); }
const words = s => Lang.tokenize(s).filter(t => t.word).map(t => t.s);
assert.deepEqual(words('Aujourd’hui, l’homme a-t-il parlé ? Peut-être.'), ['Aujourd’hui', 'l’', 'homme', 'a', 'il', 'parlé', 'Peut-être']);
assert.deepEqual(words('Quelqu’un dit qu’elle s’est rendue aux États-Unis, celui-ci.'), ['Quelqu’un', 'dit', 'qu’', 'elle', 's’', 'est', 'rendue', 'aux', 'États-Unis', 'celui']);
// 続いた語: 文の中の形から、辞書の言い回しにたどり着くこと
const idiom = s => Lang.phrase(words(s)).find(f => Lang.lookup(f).some(e => e.lemma === f)) || '';
const idioms = {
  'a eu lieu': 'avoir lieu', 'n’a pas eu lieu': 'avoir lieu', 's’est rendu compte': 'se rendre compte', 'nous nous sommes rendu compte': 'se rendre compte', 'En raison du': 'en raison de', 'grâce aux': 'grâce à',
  'font également partie des': 'faire partie de', 'a besoin': 'avoir besoin de', 'ont été mis en place': 'mettre en place', 's’en vont': "s'en aller", 'se souvient de': 'se souvenir de', 'il y avait': 'il y a', 'il s’agissait d’': "il s'agit de", 'il a fallu': 'il faut',
  'armes blanches': 'arme blanche', 'coups d’État': "coup d'État", 'n’importe quelle': "n'importe quel", 'c’est-à-dire': "c'est-à-dire", 'est parti': '', 'de la neige': '',
};
for (const [t, l] of Object.entries(idioms)) if (idiom(t) !== l) { bad++; console.log('NG', t, '→', idiom(t), '期待', l); }
const xs = DICT_SRC.trim().split('\n').map(l => l.split(';')).filter(f => f[1] === 'x').map(f => f[0]);
for (const x of xs) if (idiom(x) !== x) { bad++; console.log('NG 言い回しがそのままの形で引けない', x, '→', idiom(x)); }
console.log('言い回し', xs.length, '/ 続いた語の確認', Object.keys(idioms).length);
const s = 'M. Milei a dit : « Non. » Le 3.5 est là. Il part demain matin.';
assert.equal(Lang.tokenize(s).map(t => t.s).join(''), s);
assert.equal(Lang.sentences(s).join(''), s);
for (const t of Lang.tokenize(s)) assert.equal(s.slice(t.at, t.at + t.s.length), t.s);
assert.equal(Lang.grade('Café ', 'café'), 'exact'); assert.equal(Lang.grade('cafe', 'café'), 'accent'); assert.equal(Lang.grade('la guerre', 'guerre'), 'exact');
assert.equal(Lang.grade('oeuvre', 'œuvre'), 'accent'); assert.equal(Lang.grade('', 'le'), 'wrong'); assert.equal(Lang.grade('le', 'le'), 'exact'); assert.equal(Lang.grade('guere', 'guerre'), 'wrong');
console.log('見出し語', Lang.size(), '/ 語形の確認', Object.keys(cases).length - bad, '/', Object.keys(cases).length);
// 英語の画面: 文法の説明に日本語が残らないこと、app.js に訳を付け忘れた文言がないこと
const JP = /[\u3040-\u30ff\u4e00-\u9fff（）、・：]/, app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const forms = DICT_SRC.trim().split('\n').flatMap(l => { const [w, p, , , x] = l.split(';'); return [w, ...(p === 'v' ? Lang.conjugate(w).map(f => f[0]) : [w + 's', w + 'e', w + 'es', ...(x ? x.split(' ') : [])])]; });
const notes = new Set([...Object.values(Lang.POS), ...Object.values(eval('(' + app.match(/const WPOS = (\{.*?\});/)[1] + ')')), "l'", '変化形', '過去分詞', ...forms.concat("l'").flatMap(f => Lang.lookup(f).map(h => h.note))]);
for (const n of notes) assert(!JP.test(Lang.gramEn(n)), `英語にならない説明: ${n} → ${Lang.gramEn(n)}`);
const KEEP = new Set(['表現', '名詞', '形容詞', '自分で追加', '内蔵の読み物', '動詞', '変化形', '過去分詞', '単語', '段落', '要望・不具合', '機械翻訳', '内蔵辞書', 'ウィクショナリー', '英語の訳', '日本語の訳', '品詞・もとの形', '日本語', '、', ' ／ ', 'Language / 表示の言語', '${x.lemma}（${x.pos}）', '${about.art.title}（${about.art.source}）']);   // 保存や報告に使う値と、言語名
const left = app.split('\n').filter(l => !/^\s*(\/\/|\/\*|\*)/.test(l) && !/const WPOS/.test(l)).flatMap(l => [...l.replace(/\/\/ .*$|\/\*.*?\*\//g, '').matchAll(/(.{0,2})(['`])((?:(?!\2).)*)\2/g)].filter(m => JP.test(m[3]) && m[1] !== 'T(' && !KEEP.has(m[3])).map(m => m[3]));
assert.deepEqual(left, [], '英語を付け忘れた文言');
require('../topics.js').TOPICS.forEach(t => assert(t.en && !JP.test(t.en), `分野の英語名: ${t.id}`));
// 短編の一覧: 形式と重複（本文が最後まで取れるかはここでは見ない）
const { CONTES } = require('../contes.js');
for (const x of CONTES) assert(x.page && x.author && / — ./.test(x.title) && !/undefined|[=']/.test(x.title), `短編の行: ${x.page} ${x.title}`);
assert.equal(new Set(CONTES.map(x => x.page)).size, CONTES.length, '短編の重複');
assert(CONTES.length % 7, '短編の数が7の倍数だと、日替わりで同じ作品ばかりになる（app.js の contes()）');
console.log('短編', CONTES.length, '編');
console.log('英語の説明', notes.size, '種類 OK:', Lang.gramEn(Lang.lookup('donne')[0].note));
console.log(Lang.lookup('aideraient')[0].note, '|', Lang.lookup('donne')[0].note, '|', Lang.lookup('nationales')[0].note);
if (process.argv[2]) {
  const ws = words(fs.readFileSync(path.resolve(process.argv[2]), 'utf8')), miss = {};
  let hit = 0, hitLow = 0, low = 0;
  for (const w of ws) { const ok = Lang.lookup(w).length > 0, l = w === w.toLowerCase(); hit += ok; if (l) { low++; hitLow += ok; if (!ok) miss[w] = (miss[w] || 0) + 1; } }
  console.log(`網羅率: 全体 ${(hit / ws.length * 100).toFixed(1)}% / 小文字の語 ${(hitLow / low * 100).toFixed(1)}%`);
  console.log(Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 260).map(x => x.join(':')).join(' '));
}
process.exit(bad ? 1 : 0);
