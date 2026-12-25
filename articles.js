/* 通信できないときに出す読み物（自作・自由に使える文章） */
const LOCAL_ARTICLES = [
  {
    id: 'local-marche', title: 'Un samedi matin au marché', source: '内蔵の読み物', paragraphs: [
      { fr: 'Chaque samedi, la petite place devant l’église change de visage. Dès sept heures, les marchands installent leurs tables, et l’odeur du pain chaud attire déjà les premiers clients.', en: 'Every Saturday, the little square in front of the church is transformed. From seven o’clock, the traders set up their tables, and the smell of warm bread is already drawing the first customers.', ja: '毎週土曜日、教会の前の小さな広場は様子が変わる。7時にはもう商人たちが台を並べ、焼きたてのパンの匂いが最初の客を引き寄せている。' },
      { fr: 'Madame Morel vend des fromages depuis trente ans. Elle connaît le prénom de presque tous ses voisins et leur demande toujours des nouvelles de leurs enfants.', en: 'Madame Morel has been selling cheese for thirty years. She knows the first names of almost all her neighbours and always asks after their children.', ja: 'モレルさんは30年前からチーズを売っている。近所のほとんどの人の名前を知っていて、いつも子どもたちの近況を尋ねる。' },
      { fr: 'Les prix ont augmenté cette année, et certains habitants achètent moins qu’avant. Pourtant, personne ne veut renoncer à cette habitude : on vient aussi pour parler.', en: 'Prices have gone up this year, and some residents buy less than before. Yet no one wants to give up the habit: people also come to talk.', ja: '今年は値段が上がり、以前より買う量を減らした住民もいる。それでも、この習慣をやめたい人はいない。話をするために来る人もいるのだ。' },
      { fr: 'Vers midi, les tables disparaissent peu à peu. Il ne reste que quelques feuilles de salade sur le sol, et la place retrouve son calme jusqu’à la semaine suivante.', en: 'Around noon, the tables gradually disappear. Only a few lettuce leaves remain on the ground, and the square is quiet again until the following week.', ja: '正午ごろ、台は少しずつ姿を消す。地面にはサラダ菜の葉が数枚残るだけで、広場は翌週まで静けさを取り戻す。' },
    ],
  },
  {
    id: 'local-train', title: 'Le retour des trains de nuit', source: '内蔵の読み物', paragraphs: [
      { fr: 'On les croyait condamnés, mais les trains de nuit attirent de nouveau les voyageurs. Partir le soir et se réveiller dans une autre ville semble plus agréable que d’attendre dans un aéroport.', en: 'They were thought to be doomed, but night trains are attracting travellers again. Leaving in the evening and waking up in another city seems more pleasant than waiting in an airport.', ja: 'もう終わりだと思われていた夜行列車が、再び旅行者を引きつけている。夕方に出発して別の町で目覚めるほうが、空港で待つより快適に思えるのだ。' },
      { fr: 'Pour beaucoup de jeunes, le choix est aussi une question de climat. Un trajet en train produit beaucoup moins de gaz à effet de serre qu’un vol de même distance.', en: 'For many young people, the choice is also a matter of climate. A train journey produces far less greenhouse gas than a flight of the same distance.', ja: '多くの若者にとって、この選択は気候の問題でもある。同じ距離なら、列車の移動は飛行機よりも温室効果ガスの排出がはるかに少ない。' },
      { fr: 'Il reste cependant des difficultés. Les voitures sont souvent anciennes, les places coûtent cher et il faut parfois réserver plusieurs mois à l’avance.', en: 'Difficulties remain, however. The carriages are often old, berths are expensive, and you sometimes have to book several months ahead.', ja: 'しかし、難しい点も残っている。車両は古いことが多く、席は高く、数か月前に予約しなければならないこともある。' },
    ],
  },
  {
    id: 'local-biblio', title: 'La bibliothèque qui prête des outils', source: '内蔵の読み物', paragraphs: [
      { fr: 'Dans ce quartier, on peut emprunter un roman, mais aussi une perceuse ou une machine à coudre. L’idée est simple : pourquoi acheter un objet que l’on utilise une fois par an ?', en: 'In this neighbourhood you can borrow a novel, but also a drill or a sewing machine. The idea is simple: why buy something you use once a year?', ja: 'この地区では、小説だけでなく電動ドリルやミシンも借りられる。考え方は単純だ。年に一度しか使わない物を、なぜ買う必要があるのか。' },
      { fr: 'Le projet a commencé avec une dizaine de voisins qui partageaient leurs outils. Aujourd’hui, plus de quatre cents familles participent, et la mairie leur a donné un local.', en: 'The project began with about ten neighbours who shared their tools. Today more than four hundred families take part, and the town hall has given them premises.', ja: 'この計画は、道具を分け合う10人ほどの隣人から始まった。今では400を超える家族が参加し、町役場が場所を提供している。' },
      { fr: 'Le samedi, des bénévoles apprennent aux habitants à réparer eux-mêmes leurs appareils. Beaucoup repartent avec un objet qui marche, et parfois avec un nouvel ami.', en: 'On Saturdays, volunteers teach residents to repair their own appliances. Many leave with something that works, and sometimes with a new friend.', ja: '土曜日には、ボランティアが住民に、自分で機器を直す方法を教えている。多くの人が動くようになった品を持って帰り、ときには新しい友人もできる。' },
    ],
  },
];
if (typeof module !== 'undefined') module.exports = { LOCAL_ARTICLES };
