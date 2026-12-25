/* 分野と記事の取得先。feeds の先頭は「いろいろ」にも使う。
   full = 全文が読める / cors = ブラウザから直接読める（変換サービス不要）
   paged = 古い記事のページを取るときの引数名（?page=2 など）。「ほかの記事を見る」で使う。ない配信元は1ページ分だけ
   poems = poems.js の詩（通信なし）。日替わりで順番を変える
   wiki = Vikidia（子ども向けのやさしい百科、CC BY-SA）の見出し。日替わりで出す */
const CONV = 'https://theconversation.com/fr/';
const TOPICS = [
  { id: 'news', name: '世界のニュース', en: 'World news', feeds: [
    { id: 'tv5monde', name: 'TV5MONDE Info', full: true, url: 'https://information.tv5monde.com/rss.xml' },
    { id: 'france24', name: 'France 24', url: 'https://www.france24.com/fr/rss' },
    { id: 'rfi', name: 'RFI', url: 'https://www.rfi.fr/fr/rss' }], wiki: '' },
  { id: 'culture', name: '文化・映画・本', en: 'Culture, film & books', feeds: [
    { id: 'conv-arts', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'arts/articles.atom' },
    { id: 'rfi-culture', name: 'RFI Culture', url: 'https://www.rfi.fr/fr/culture/rss' },
    { id: 'beauxarts', name: 'Beaux Arts', paged: 'paged', url: 'https://www.beauxarts.com/feed/' }],
    wiki: "La Joconde|Vincent Van Gogh|Claude Monet|Impressionnisme|Musée d'Orsay|Astérix et Obélix|Les Aventures de Tintin|Le Petit Prince|Victor Hugo|Molière|Jules Verne|Cinéma|Georges Méliès|Édith Piaf|Opéra Garnier|Jazz|Piano|Bande dessinée" },
  { id: 'lettres', name: '文学・詩', en: 'Literature & poetry', feeds: [
    { id: 'conv-lettres', name: 'The Conversation', full: true, paged: 'page', url: 'https://theconversation.com/topics/litterature-20412/articles.atom' },
    { id: 'poemes', name: '名詩', full: true, poems: true }],
    wiki: "Charles Baudelaire|Arthur Rimbaud|Paul Verlaine|Jean de La Fontaine|Les Misérables|Poésie|Fable|Charles Perrault|George Sand|Émile Zola|Honoré de Balzac|Gustave Flaubert|Guillaume Apollinaire|Jacques Prévert|Albert Camus|Antoine de Saint-Exupéry|Conte|Le Petit Chaperon rouge|Pierre de Ronsard|Voltaire|Alexandre Dumas|Roman policier|Agatha Christie" },
  { id: 'science', name: '科学・技術', en: 'Science & tech', feeds: [
    { id: 'conv-techno', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'technologie/articles.atom' },
    { id: 'monde-sciences', name: 'Le Monde Sciences', url: 'https://www.lemonde.fr/sciences/rss_full.xml' },
    { id: 'futura', name: 'Futura', url: 'https://www.futura-sciences.com/rss/actualites.xml' }],
    wiki: 'Marie Curie|Louis Pasteur|Albert Einstein|Trou noir|Mars (planète)|Lune|Système solaire|Station spatiale internationale|Thomas Pesquet|Volcan|Séisme|Dinosaure|Mammouth|Robot|Intelligence artificielle|Internet|Téléphone portable' },
  { id: 'sante', name: '健康・体', en: 'Health', feeds: [
    { id: 'conv-sante', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'sante/articles.atom' },
    { id: 'sciencesavenir', name: 'Sciences et Avenir', url: 'https://www.sciencesetavenir.fr/rss.xml' }],
    wiki: 'Sommeil|Cœur|Cerveau|Vaccin|Allergie|Sucre|Rire|Mémoire|Micro-organisme|Stress|Peau' },
  { id: 'nature', name: '自然・環境', en: 'Nature', feeds: [
    { id: 'conv-envir', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'environnement/articles.atom' }],
    wiki: 'Abeille à miel|Chat|Panda géant|Baleine bleue|Hérisson|Manchot empereur|Pieuvre|Corail|Forêt|Désert|Pollution|Énergie renouvelable|Champignon|Coccinelle|Renard roux' },
  { id: 'food', name: '食べ物・料理', en: 'Food', feeds: [
    { id: 'monde-gastro', name: 'Le Monde', url: 'https://www.lemonde.fr/m-gastronomie/rss_full.xml' },
    { id: 'figaro-gastro', name: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_gastronomie.xml' }],
    wiki: 'Fromage|Chocolat|Crêpe|Café|Vin|Pain|Boulangerie|Miel|Pizza|Épice|Champagne (vin)' },
  { id: 'france', name: 'フランスの街', en: 'Places in France', feeds: [
    { id: 'sortiraparis', name: 'Sortir à Paris', cors: true, url: 'https://www.sortiraparis.com/rss/sortir' }],
    wiki: "Tour Eiffel|Musée du Louvre|Cathédrale Notre-Dame de Paris|Métro de Paris|Château de Versailles|Arc de triomphe de l'Étoile|Seine|Mont Saint-Michel|Lyon|Marseille|Strasbourg|Bordeaux|Nice|Bretagne|Alsace|Corse" },
  { id: 'japon', name: '日本の話題', en: 'Japan', feeds: [
    { id: 'nippon', name: 'nippon.com', url: 'https://www.nippon.com/fr/rss-all/' }],
    wiki: 'Japon|Kyoto|Tokyo|Mont Fuji|Manga|Studio Ghibli|Samouraï|Geisha|Shintoïsme|Origami|Judo|Sumo' },
  { id: 'droit', name: '法律・政治', en: 'Law & politics', feeds: [
    { id: 'conv-droit', name: 'The Conversation', full: true, paged: 'page', url: 'https://theconversation.com/topics/droit-21145/articles.atom' },
    { id: 'conv-politique', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'politique/articles.atom' }],
    wiki: "Révolution française|Déclaration des droits de l'homme et du citoyen de 1789|Code civil napoléonien|Constitution|Laïcité|Justice|Avocat (métier)|Peine de mort|Robert Badinter|Simone Veil|Olympe de Gouges|Droit de vote des femmes|Droits de l'enfant|Démocratie|Assemblée nationale (France)|Président de la République française" },
  { id: 'vie', name: '暮らし・教育', en: 'Life & education', feeds: [
    { id: 'conv-educ', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'education/articles.atom' },
    { id: 'slate', name: 'Slate.fr', url: 'https://www.slate.fr/rss.xml' }],
    wiki: 'École|Amitié|Mariage|Noël|Pâques|Fête nationale française|Calendrier|Jardin|Parfum|Poupée|Vélo|Train|TGV' },
  { id: 'economie', name: '経済・仕事', en: 'Economy & work', feeds: [
    { id: 'conv-econ', name: 'The Conversation', full: true, paged: 'page', url: CONV + 'economie/articles.atom' },
    { id: 'lesechos', name: 'Les Échos', url: 'https://services.lesechos.fr/rss/les-echos-economie.xml' }],
    wiki: 'Euro|Monnaie|Publicité|Marché|Banque|Impôt|Grève|Agriculture|Union européenne' },
  { id: 'sport', name: 'スポーツ', en: 'Sport', feeds: [
    { id: 'rfi-sports', name: 'RFI Sports', url: 'https://www.rfi.fr/fr/sports/rss' },
    { id: 'monde-sport', name: 'Le Monde Sport', url: 'https://www.lemonde.fr/sport/rss_full.xml' }],
    wiki: 'Tour de France|Football|Tennis|Tournoi de Roland-Garros|Jeux olympiques|Natation|Escalade|Escrime|Pétanque|Surf|Zinédine Zidane|Coupe du monde de football' },
].map(t => ({ ...t, wiki: t.wiki ? t.wiki.split('|') : [] }));
if (typeof module !== 'undefined') module.exports = { TOPICS };
