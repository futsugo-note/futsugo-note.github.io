/* 分野と記事の取得先。feeds の先頭は「いろいろ」にも使う。
   full = 全文が読める / cors = ブラウザから直接読める（変換サービス不要）
   paged = 古い記事のページを取るときの引数名（?page=2 など）。「ほかの記事を見る」で使う。ない配信元は1ページ分だけ
   always = 「いろいろ」に毎日入れる分野（ほかの分野は日替わり）
   bundle = 1本が短いので、この数ずつまとめて1つの記事にする（label は題名の頭に付ける名前）
   poems = poems.js の詩、contes = contes.js の短編（どちらも日替わりで順番を変える） */
const CONV = 'https://theconversation.com/fr/';
const TOPICS = [
  { id: 'news', name: '世界のニュース', en: 'World news', feeds: [
    { id: 'tv5monde', name: 'TV5MONDE Info', full: true, url: 'https://information.tv5monde.com/rss.xml' },
    { id: 'france24', name: 'France 24', url: 'https://www.france24.com/fr/rss' },
    { id: 'rfi', name: 'RFI', url: 'https://www.rfi.fr/fr/rss' }] },
  { id: 'rire', name: '笑える話', en: 'Funny stories', always: true, feeds: [
    { id: 'vdm', name: 'Vie de merde', full: true, paged: 'page', bundle: 10, label: 'Vie de merde', url: 'https://www.viedemerde.fr/rss' },
    { id: 'gorafi', name: 'Le Gorafi', full: true, paged: 'paged', url: 'https://www.legorafi.fr/category/france/societe/feed/' }] },
  { id: 'contes', name: '短編小説', en: 'Short stories', always: true, feeds: [
    { id: 'contes', name: 'Wikisource', full: true, paged: 'n', contes: true }] },
  { id: 'histoire', name: '歴史の実話', en: 'True stories from history', always: true, feeds: [
    { id: 'curieuses', name: 'Curieuses Histoires', full: true, paged: 'paged', url: 'https://www.curieuseshistoires.net/feed/' }] },
  { id: 'culture', name: '文化・映画・本', en: 'Culture, film & books', feeds: [
    { id: 'conv-arts', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'arts/articles.atom' },
    { id: 'rfi-culture', name: 'RFI Culture', url: 'https://www.rfi.fr/fr/culture/rss' },
    { id: 'beauxarts', name: 'Beaux Arts', paged: 'paged', url: 'https://www.beauxarts.com/feed/' }] },
  { id: 'lettres', name: '文学・詩', en: 'Literature & poetry', feeds: [
    { id: 'conv-lettres', name: 'The Conversation', full: true, paged: 'page', url: 'https://theconversation.com/topics/litterature-20412/articles.atom' },
    { id: 'poemes', name: '名詩', full: true, poems: true }] },
  { id: 'science', name: '科学・技術', en: 'Science & tech', feeds: [
    { id: 'conv-techno', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'technologie/articles.atom' },
    { id: 'monde-sciences', name: 'Le Monde Sciences', url: 'https://www.lemonde.fr/sciences/rss_full.xml' },
    { id: 'futura', name: 'Futura', url: 'https://www.futura-sciences.com/rss/actualites.xml' }] },
  { id: 'sante', name: '健康・体', en: 'Health', feeds: [
    { id: 'conv-sante', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'sante/articles.atom' },
    { id: 'sciencesavenir', name: 'Sciences et Avenir', url: 'https://www.sciencesetavenir.fr/rss.xml' }] },
  { id: 'nature', name: '自然・環境', en: 'Nature', feeds: [
    { id: 'conv-envir', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'environnement/articles.atom' }] },
  { id: 'food', name: '食べ物・料理', en: 'Food', feeds: [
    { id: 'conv-gastro', name: 'The Conversation', full: true, paged: 'page', url: 'https://theconversation.com/topics/gastronomie-32489/articles.atom' },
    { id: 'monde-gastro', name: 'Le Monde', url: 'https://www.lemonde.fr/m-gastronomie/rss_full.xml' },
    { id: 'figaro-gastro', name: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_gastronomie.xml' }] },
  { id: 'france', name: 'フランスの街', en: 'Places in France', feeds: [
    { id: 'pariszigzag', name: 'Paris ZigZag', full: true, paged: 'paged', url: 'https://www.pariszigzag.fr/insolite/histoire-insolite-paris/feed' },
    { id: 'sortiraparis', name: 'Sortir à Paris', cors: true, url: 'https://www.sortiraparis.com/rss/sortir' }] },
  { id: 'japon', name: '日本の話題', en: 'Japan', feeds: [
    { id: 'conv-japon', name: 'The Conversation', full: true, paged: 'page', url: 'https://theconversation.com/topics/japon-26824/articles.atom' },
    { id: 'nippon', name: 'nippon.com', url: 'https://www.nippon.com/fr/rss-all/' }] },
  { id: 'droit', name: '法律・政治', en: 'Law & politics', feeds: [
    { id: 'conv-droit', name: 'The Conversation', full: true, paged: 'page', url: 'https://theconversation.com/topics/droit-21145/articles.atom' },
    { id: 'conv-politique', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'politique/articles.atom' }] },
  { id: 'vie', name: '暮らし・教育', en: 'Life & education', feeds: [
    { id: 'conv-educ', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'education/articles.atom' },
    { id: 'slate', name: 'Slate.fr', url: 'https://www.slate.fr/rss.xml' }] },
  { id: 'economie', name: '経済・仕事', en: 'Economy & work', feeds: [
    { id: 'conv-econ', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'economie/articles.atom' },
    { id: 'lesechos', name: 'Les Échos', url: 'https://services.lesechos.fr/rss/les-echos-economie.xml' }] },
  { id: 'sport', name: 'スポーツ', en: 'Sport', feeds: [
    { id: 'conv-sport', name: 'The Conversation', full: true, paged: 'page', url: 'https://theconversation.com/topics/sport-20624/articles.atom' },
    { id: 'rfi-sports', name: 'RFI Sports', url: 'https://www.rfi.fr/fr/sports/rss' },
    { id: 'monde-sport', name: 'Le Monde Sport', url: 'https://www.lemonde.fr/sport/rss_full.xml' }] },
];
if (typeof module !== 'undefined') module.exports = { TOPICS };
