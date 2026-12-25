// node test/check.js [記事テキスト] — 辞書引き・単語分割・判定の確認。テキストを渡すと網羅率も出す
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const Lang = require('../lang.js'), { DICT_SRC } = require('../dict.js');
DICT_SRC.trim().split('\n').forEach((l, i) => { const n = l.split(';').length; assert(n === 4 || n === 5, `辞書 ${i + 1} 行目の形式: ${l}`); });
Lang.build(DICT_SRC);
const first = w => { const h = Lang.lookup(w)[0]; return h ? h.lemma : null; };
const cases = {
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
const s = 'M. Milei a dit : « Non. » Le 3.5 est là. Il part demain matin.';
assert.equal(Lang.tokenize(s).map(t => t.s).join(''), s);
assert.equal(Lang.sentences(s).join(''), s);
for (const t of Lang.tokenize(s)) assert.equal(s.slice(t.at, t.at + t.s.length), t.s);
assert.equal(Lang.grade('Café ', 'café'), 'exact'); assert.equal(Lang.grade('cafe', 'café'), 'accent'); assert.equal(Lang.grade('la guerre', 'guerre'), 'exact');
assert.equal(Lang.grade('oeuvre', 'œuvre'), 'accent'); assert.equal(Lang.grade('', 'le'), 'wrong'); assert.equal(Lang.grade('le', 'le'), 'exact'); assert.equal(Lang.grade('guere', 'guerre'), 'wrong');
console.log('見出し語', Lang.size(), '/ 語形の確認', Object.keys(cases).length - bad, '/', Object.keys(cases).length);
console.log(Lang.lookup('aideraient')[0].note, '|', Lang.lookup('donne')[0].note, '|', Lang.lookup('nationales')[0].note);
if (process.argv[2]) {
  const ws = words(fs.readFileSync(path.resolve(process.argv[2]), 'utf8')), miss = {};
  let hit = 0, hitLow = 0, low = 0;
  for (const w of ws) { const ok = Lang.lookup(w).length > 0, l = w === w.toLowerCase(); hit += ok; if (l) { low++; hitLow += ok; if (!ok) miss[w] = (miss[w] || 0) + 1; } }
  console.log(`網羅率: 全体 ${(hit / ws.length * 100).toFixed(1)}% / 小文字の語 ${(hitLow / low * 100).toFixed(1)}%`);
  console.log(Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 260).map(x => x.join(':')).join(' '));
}
process.exit(bad ? 1 : 0);
