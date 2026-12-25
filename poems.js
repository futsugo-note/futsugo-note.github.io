/* 著作権の切れた詩。本文は Wikisource（校正済みの版）から。つづりは2語だけ今の形に直した（Poëte → Poète、syrène → sirène） */
const POEMS = [
 {
  "title": "Le Pont Mirabeau",
  "author": "Guillaume Apollinaire",
  "url": "https://fr.wikisource.org/wiki/Alcools/Le_Pont_Mirabeau",
  "paras": [
   "Sous le pont Mirabeau coule la Seine\nEt nos amours\nFaut-il qu’il m’en souvienne\nLa joie venait toujours après la peine",
   "Vienne la nuit sonne l’heure\nLes jours s’en vont je demeure",
   "Les mains dans les mains restons face à face\nTandis que sous\nLe pont de nos bras passe\nDes éternels regards l’onde si lasse",
   "Vienne la nuit sonne l’heure\nLes jours s’en vont je demeure",
   "L’amour s’en va comme cette eau courante\nL’amour s’en va\nComme la vie est lente\nEt comme l’Espérance est violente",
   "Vienne la nuit sonne l’heure\nLes jours s’en vont je demeure",
   "Passent les jours et passent les semaines\nNi temps passé\nNi les amours reviennent\nSous le pont Mirabeau coule la Seine",
   "Vienne la nuit sonne l’heure\nLes jours s’en vont je demeure"
  ]
 },
 {
  "title": "Chanson d’automne",
  "author": "Paul Verlaine",
  "url": "https://fr.wikisource.org/wiki/Po%C3%A8mes_saturniens_(1866)/Chanson_d%E2%80%99automne",
  "paras": [
   "Les sanglots longs\nDes violons\nDe l’automne\nBlessent mon cœur\nD’une langueur\nMonotone.",
   "Tout suffocant\nEt blême, quand\nSonne l’heure,\nJe me souviens\nDes jours anciens\nEt je pleure ;",
   "Et je m’en vais\nAu vent mauvais\nQui m’emporte\nDeçà, delà,\nPareil à la\nFeuille morte."
  ]
 },
 {
  "title": "Demain, dès l’aube…",
  "author": "Victor Hugo",
  "url": "https://fr.wikisource.org/wiki/Les_Contemplations/%C2%AB_Demain,_d%C3%A8s_l%E2%80%99aube,_%C3%A0_l%E2%80%99heure_o%C3%B9_blanchit_la_campagne_%C2%BB",
  "paras": [
   "Demain, dès l’aube, à l’heure où blanchit la campagne,\nJe partirai. Vois-tu, je sais que tu m’attends.\nJ’irai par la forêt, j’irai par la montagne.\nJe ne puis demeurer loin de toi plus longtemps.",
   "Je marcherai les yeux fixés sur mes pensées,\nSans rien voir au dehors, sans entendre aucun bruit,\nSeul, inconnu, le dos courbé, les mains croisées,\nTriste, et le jour pour moi sera comme la nuit.",
   "Je ne regarderai ni l’or du soir qui tombe,\nNi les voiles au loin descendant vers Harfleur,\nEt quand j’arriverai, je mettrai sur ta tombe\nUn bouquet de houx vert et de bruyère en fleur."
  ]
 },
 {
  "title": "L’Albatros",
  "author": "Charles Baudelaire",
  "url": "https://fr.wikisource.org/wiki/Les_Fleurs_du_mal_(1861)/L%E2%80%99Albatros",
  "paras": [
   "Souvent, pour s’amuser, les hommes d’équipage\nPrennent des albatros, vastes oiseaux des mers,\nQui suivent, indolents compagnons de voyage,\nLe navire glissant sur les gouffres amers.",
   "À peine les ont-ils déposés sur les planches,\nQue ces rois de l’azur, maladroits et honteux,\nLaissent piteusement leurs grandes ailes blanches\nComme des avirons traîner à côté d’eux.",
   "Ce voyageur ailé, comme il est gauche et veule !\nLui, naguère si beau, qu’il est comique et laid !\nL’un agace son bec avec un brûle-gueule,\nL’autre mime, en boitant, l’infirme qui volait !",
   "Le Poète est semblable au prince des nuées\nQui hante la tempête et se rit de l’archer ;\nExilé sur le sol au milieu des huées,\nSes ailes de géant l’empêchent de marcher."
  ]
 },
 {
  "title": "Il pleure dans mon cœur",
  "author": "Paul Verlaine",
  "url": "https://fr.wikisource.org/wiki/Romances_sans_paroles_(1891)/Il_pleure_dans_mon_c%C5%93ur",
  "paras": [
   "Il pleure dans mon cœur\nComme il pleut sur la ville,\nQuelle est cette langueur\nQui pénètre mon cœur ?",
   "Ô bruit doux de la pluie\nPar terre et sur les toits !\nPour un cœur qui s’ennuie\nÔ le chant de la pluie !",
   "Il pleure sans raison\nDans ce cœur qui s’écœure.\nQuoi ! nulle trahison ?\nCe deuil est sans raison.",
   "C’est bien la pire peine\nDe ne savoir pourquoi,\nSans amour et sans haine,\nMon cœur a tant de peine !"
  ]
 },
 {
  "title": "Automne",
  "author": "Guillaume Apollinaire",
  "url": "https://fr.wikisource.org/wiki/Alcools/Automne",
  "paras": [
   "Dans le brouillard s’en vont un paysan cagneux\nEt son bœuf lentement dans le brouillard d’automne\nQui cache les hameaux pauvres et vergogneux",
   "Et s’en allant là-bas le paysan chantonne\nUne chanson d’amour et d’infidélité\nQui parle d’une bague et d’un cœur que l’on brise",
   "Oh ! l’automne l’automne a fait mourir l’été\nDans le brouillard s’en vont deux silhouettes grises"
  ]
 },
 {
  "title": "El Desdichado",
  "author": "Gérard de Nerval",
  "url": "https://fr.wikisource.org/wiki/Les_Chim%C3%A8res/El_Desdichado",
  "paras": [
   "Je suis le ténébreux, — le veuf, — l’inconsolé,\nLe prince d’Aquitaine à la tour abolie :\nMa seule étoile est morte, — et mon luth constellé\nPorte le Soleil noir de la Mélancolie.",
   "Dans la nuit du tombeau, toi qui m’as consolé,\nRends-moi le Pausilippe et la mer d’Italie,\nLa fleur qui plaisait tant à mon cœur désolé,\nEt la treille où le pampre à la rose s’allie.",
   "Suis-je Amour ou Phébus ?… Lusignan ou Biron ?\nMon front est rouge encor du baiser de la reine ;\nJ’ai rêvé dans la grotte où nage la sirène…",
   "Et j’ai deux fois vainqueur traversé l’Achéron :\nModulant tour à tour sur la lyre d’Orphée\nLes soupirs de la sainte et les cris de la fée."
  ]
 },
 {
  "title": "Mon rêve familier",
  "author": "Paul Verlaine",
  "url": "https://fr.wikisource.org/wiki/Po%C3%A8mes_saturniens_(1866)/Mon_r%C3%AAve_familier",
  "paras": [
   "Je fais souvent ce rêve étrange et pénétrant\nD’une femme inconnue, et que j’aime, et qui m’aime,\nEt qui n’est, chaque fois, ni tout à fait la même\nNi tout à fait une autre, et m’aime et me comprend.",
   "Car elle me comprend, et mon cœur, transparent\nPour elle seule, hélas ! cesse d’être un problème\nPour elle seule, et les moiteurs de mon front blême,\nElle seule les sait rafraîchir, en pleurant.",
   "Est-elle brune, blonde ou rousse ? — Je l’ignore.\nSon nom ? Je me souviens qu’il est doux et sonore\nComme ceux des aimés que la Vie exila.",
   "Son regard est pareil au regard des statues,\nEt, pour sa voix, lointaine, et calme, et grave, elle a\nL’inflexion des voix chères qui se sont tues."
  ]
 },
 {
  "title": "L’Invitation au voyage",
  "author": "Charles Baudelaire",
  "url": "https://fr.wikisource.org/wiki/Les_Fleurs_du_mal_(1861)/L%E2%80%99Invitation_au_voyage",
  "paras": [
   "Mon enfant, ma sœur,\nSonge à la douceur\nD’aller là-bas vivre ensemble !\nAimer à loisir,\nAimer et mourir\nAu pays qui te ressemble !\nLes soleils mouillés\nDe ces ciels brouillés\nPour mon esprit ont les charmes\nSi mystérieux\nDe tes traîtres yeux,\nBrillant à travers leurs larmes.",
   "Là, tout n’est qu’ordre et beauté,\nLuxe, calme et volupté.",
   "Des meubles luisants,\nPolis par les ans,\nDécoreraient notre chambre ;\nLes plus rares fleurs\nMêlant leurs odeurs\nAux vagues senteurs de l’ambre,\nLes riches plafonds,\nLes miroirs profonds,\nLa splendeur orientale,\nTout y parlerait\nÀ l’âme en secret\nSa douce langue natale.",
   "Là, tout n’est qu’ordre et beauté,\nLuxe, calme et volupté.",
   "Vois sur ces canaux\nDormir ces vaisseaux\nDont l’humeur est vagabonde ;\nC’est pour assouvir\nTon moindre désir\nQu’ils viennent du bout du monde.\n— Les soleils couchants\nRevêtent les champs,\nLes canaux, la ville entière,\nD’hyacinthe et d’or ;\nLe monde s’endort\nDans une chaude lumière.",
   "Là, tout n’est qu’ordre et beauté,\nLuxe, calme et volupté."
  ]
 },
 {
  "title": "Saltimbanques",
  "author": "Guillaume Apollinaire",
  "url": "https://fr.wikisource.org/wiki/Alcools/Saltimbanques",
  "paras": [
   "Dans la plaine les baladins\nS’éloignent au long des jardins\nDevant l’huis des auberges grises\nPar les villages sans églises",
   "Et les enfants s’en vont devant\nLes autres suivent en rêvant\nChaque arbre fruitier se résigne\nQuand de très loin ils lui font signe",
   "Ils ont des poids ronds ou carrés\nDes tambours des cerceaux dorés\nL’ours et le singe animaux sages\nQuêtent des sous sur leur passage"
  ]
 },
 {
  "title": "Clair de lune",
  "author": "Paul Verlaine",
  "url": "https://fr.wikisource.org/wiki/F%C3%AAtes_galantes_(1902)/Clair_de_lune",
  "paras": [
   "Votre âme est un paysage choisi\nQue vont charmant masques et bergamasques,\nJouant du luth et dansant et quasi\nTristes sous leurs déguisements fantasques.",
   "Tout en chantant sur le mode mineur\nL’amour vainqueur et la vie opportune,\nIls n’ont pas l’air de croire à leur bonheur\nEt leur chanson se mêle au clair de lune,",
   "Au calme clair de lune triste et beau,\nQui fait rêver les oiseaux dans les arbres\nEt sangloter d’extase les jets d’eau,\nLes grands jets d’eau sveltes parmi les marbres."
  ]
 },
 {
  "title": "Correspondances",
  "author": "Charles Baudelaire",
  "url": "https://fr.wikisource.org/wiki/Les_Fleurs_du_mal_(1861)/Correspondances",
  "paras": [
   "La Nature est un temple où de vivants piliers\nLaissent parfois sortir de confuses paroles ;\nL’homme y passe à travers des forêts de symboles\nQui l’observent avec des regards familiers.",
   "Comme de longs échos qui de loin se confondent\nDans une ténébreuse et profonde unité,\nVaste comme la nuit et comme la clarté,\nLes parfums, les couleurs et les sons se répondent.",
   "Il est des parfums frais comme des chairs d’enfants,\nDoux comme les hautbois, verts comme les prairies,\n— Et d’autres, corrompus, riches et triomphants,",
   "Ayant l’expansion des choses infinies,\nComme l’ambre, le musc, le benjoin et l’encens,\nQui chantent les transports de l’esprit et des sens."
  ]
 },
 {
  "title": "Marie",
  "author": "Guillaume Apollinaire",
  "url": "https://fr.wikisource.org/wiki/Alcools/Marie",
  "paras": [
   "Vous y dansiez petite fille\nY danserez-vous mère-grand\nC’est la maclotte qui sautille\nToutes les cloches sonneront\nQuand donc reviendrez-vous Marie",
   "Des masques sont silencieux\nEt la musique est si lointaine\nQu’elle semble venir des cieux\nOui je veux vous aimer mais vous aimer à peine\nEt mon mal est délicieux",
   "Les brebis s’en vont dans la neige\nFlocons de laine et ceux d’argent\nDes soldats passent et que n’ai-je\nUn cœur à moi ce cœur changeant\nChangeant et puis encor que sais-je",
   "Sais-je où s’en iront tes cheveux\nCrépus comme mer qui moutonne\nSais-je où s’en iront tes cheveux\nEt tes mains feuilles de l’automne\nQue jonchent aussi nos aveux",
   "Je passais au bord de la Seine\nUn livre ancien sous le bras\nLe fleuve est pareil à ma peine\nIl s’écoule et ne tarit pas\nQuand donc finira la semaine"
  ]
 },
 {
  "title": "Green",
  "author": "Paul Verlaine",
  "url": "https://fr.wikisource.org/wiki/Romances_sans_paroles_(1902)/Green",
  "paras": [
   "Voici des fruits, des fleurs, des feuilles et des branches,\nEt puis voici mon cœur, qui ne bat que pour vous.\nNe le déchirez pas avec vos deux mains blanches\nEt qu’à vos yeux si beaux l’humble présent soit doux.",
   "J’arrive tout couvert encore de rosée\nQue le vent du matin vient glacer à mon front.\nSouffrez que ma fatigue, à vos pieds reposée,\nRêve des chers instants qui la délasseront.",
   "Sur votre jeune sein laissez rouler ma tête\nToute sonore encore de vos derniers baisers ;\nLaissez-la s’apaiser de la bonne tempête,\nEt que je dorme un peu puisque vous reposez."
  ]
 }
];
if (typeof module !== 'undefined') module.exports = { POEMS };
