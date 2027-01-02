/* 内蔵辞書（自作）。1行 = 見出し語;品詞;英語;日本語[;特別な変化形]
   品詞: d限定詞 p前置詞 c接続詞 r代名詞 b副詞 a形容詞 m男性名詞 f女性名詞 M人を表す名詞(女性形も作る) v動詞 N固有名詞 x表現
   上にある行ほど優先して表示する。変化形は lang.js が自動で作る。
   2語以上の言い回し（品詞 x）は最後にまとめてある。動詞は不定形で、de・à が続くものはそれも付けて書く。 */
const DICT_SRC = `
être;v;be;〜である、いる
avoir;v;have;持っている、〜がある
de;p;of, from;〜の、〜から
le;d;the;その（定冠詞・男性単数）／それを、彼を
la;d;the;その（定冠詞・女性単数）／それを、彼女を
les;d;the;その（定冠詞・複数）／それらを、彼らを
un;d;a, an, one;ひとつの、ある（不定冠詞）;une
des;d;some, of the;いくつかの（不定冠詞）／〜の（de + les）
du;d;of the, some;〜の（de + le）／いくらかの（部分冠詞）
au;p;to the, at the;〜に、〜で（à + le）
aux;p;to the, at the;〜に、〜で（à + les）
à;p;to, at, in;〜に、〜で、〜へ
et;c;and;そして、〜と
ou;c;or;または、あるいは
où;b;where, when;どこ、〜するところの
que;c;that, than, what;〜ということ、〜より、〜するところの
qui;r;who, which;誰、〜するところの（主語）
quoi;r;what;何
dont;r;whose, of which;その〜の、それについて
lequel;r;which, which one;どれ、〜するところの;laquelle lesquels lesquelles
auquel;r;to which;それに対して〜する;auxquels auxquelles
duquel;r;of which;そのうちの、それの;desquels desquelles
ce;d;this, that, it;この、その、それ
cet;d;this, that;この、その（母音の前の男性形）
cette;d;this, that;この、その（女性形）
ces;d;these, those;これらの、それらの
cela;r;that, this;それ、そのこと
ça;r;that, it;それ、これ（話し言葉）
ceci;r;this;これ、このこと
celui;r;the one;〜のそれ、〜の人;celle ceux celles
je;r;I;私は
tu;r;you;君は
il;r;he, it;彼は、それは
elle;r;she, it, her;彼女は、それは、彼女
on;r;one, we, people;人は、私たちは
nous;r;we, us;私たち
vous;r;you;あなた、あなたたち
ils;r;they;彼らは、それらは
elles;r;they;彼女たちは、それらは
me;r;me, myself;私を、私に
te;r;you, yourself;君を、君に
se;r;oneself, each other;自分を、互いに
lui;r;him, her, to him, to her;彼に、彼女に、彼
leur;d;their, to them;彼らの、彼らに;leurs
eux;r;them;彼ら
moi;r;me;私
toi;r;you;君
soi;r;oneself;自分自身
y;r;there, to it;そこに、それに
en;p;in, of it, some;〜に、〜で／それを、そこから
mon;d;my;私の;ma mes
ton;d;your;君の;ta tes
son;d;his, her, its;彼の、彼女の、その;sa ses
notre;d;our;私たちの;nos
votre;d;your;あなたの;vos
ne;b;not;〜ない（否定。pas などと組む）
pas;b;not;〜ない（ne … pas）
ni;c;nor, neither;〜もまた〜ない
non;b;no, not;いいえ、〜でない
oui;b;yes;はい
si;c;if, so, yes;もし、それほど、いや（否定への反論）
plus;b;more, no longer;もっと、もう〜ない（ne … plus）
moins;b;less, fewer;より少なく
dans;p;in, into;〜の中に、〜後に
par;p;by, through, per;〜によって、〜を通って、〜につき
pour;p;for, in order to;〜のために、〜にとって
sur;p;on, about;〜の上に、〜について
avec;p;with;〜と一緒に、〜を使って
sans;p;without;〜なしに
sous;p;under;〜の下に
vers;p;towards, around;〜の方へ、〜頃
chez;p;at the home of, among;〜の家で、〜のところで
entre;p;between, among;〜の間に
contre;p;against;〜に反対して、〜に対して
selon;p;according to;〜によれば、〜に従って
depuis;p;since, for;〜以来、〜前から
pendant;p;during, for;〜の間
avant;p;before;〜の前に
après;p;after;〜の後に
devant;p;in front of;〜の前に
derrière;p;behind;〜の後ろに
dès;p;from, as soon as;〜からすぐに、早くも〜から
envers;p;towards;〜に対して（態度など）
parmi;p;among;〜の中で（3つ以上）
malgré;p;despite;〜にもかかわらず
hors;p;outside, except;〜の外に
outre;p;besides, in addition to;〜に加えて
durant;p;during;〜の間ずっと
concernant;p;concerning;〜に関して
jusque;p;until, up to;〜まで
voici;p;here is;ここに〜がある
voilà;p;there is, here is;そこに〜がある、ほら
comme;c;like, as;〜のように、〜なので
mais;c;but;しかし
donc;c;therefore, so;だから、したがって
or;c;now, yet;ところで、しかるに
car;c;because, for;なぜなら
quand;c;when;いつ、〜するとき
lorsque;c;when;〜するとき
puisque;c;since, as;〜なのだから
quoique;c;although;〜であるが
afin;b;in order (to);〜するために（afin de / que）
alors;b;then, so;そのとき、それなら
ainsi;b;thus, in this way;このように、それゆえ
aussi;b;also, as;〜もまた、同じくらい
autant;b;as much, as many;同じだけ
tant;b;so much, so many;それほど多く
encore;b;still, again, yet;まだ、また
toujours;b;always, still;いつも、相変わらず
jamais;b;never, ever;決して〜ない、かつて
souvent;b;often;しばしば
parfois;b;sometimes;ときどき
déjà;b;already;すでに
bientôt;b;soon;まもなく
tôt;b;early;早く
tard;b;late;遅く
très;b;very;とても
trop;b;too, too much;あまりに〜すぎる
assez;b;enough, quite;十分に、かなり
peu;b;little, few;少ししか〜ない
beaucoup;b;a lot, much, many;たくさん、大いに
presque;b;almost;ほとんど
environ;b;about, approximately;およそ、約
bien;b;well, indeed;よく、うまく、確かに
mieux;b;better;よりよく
mal;b;badly;悪く、下手に
vite;b;quickly;速く
ensemble;b;together;一緒に
ici;b;here;ここに
là;b;there;そこに
ailleurs;b;elsewhere;よそに（d’ailleurs = それに）
partout;b;everywhere;いたるところに
hier;b;yesterday;昨日
aujourd'hui;b;today;今日、現在
demain;b;tomorrow;明日
maintenant;b;now;今
désormais;b;from now on, now;これからは、今や
ensuite;b;then, next;それから、次に
puis;b;then;それから
enfin;b;finally;ついに、最後に
longtemps;b;for a long time;長い間
pourtant;b;yet, however;それでも、しかし
cependant;b;however;しかしながら
toutefois;b;however;しかしながら、ただし
néanmoins;b;nevertheless;それでもなお
notamment;b;in particular, notably;とりわけ、特に
surtout;b;above all, especially;とりわけ
également;b;also, equally;同じく、〜もまた
plutôt;b;rather;むしろ
seulement;b;only;ただ〜だけ
vraiment;b;really;本当に
peut-être;b;perhaps, maybe;おそらく、〜かもしれない
davantage;b;more;さらに多く
combien;b;how much, how many;いくら、どれだけ
comment;b;how;どのように
pourquoi;b;why;なぜ
quel;d;which, what;どの、どんな;quelle quels quelles
tout;d;all, every, everything;すべての、すべて;toute tous toutes
chaque;d;each, every;それぞれの、毎〜
chacun;r;each one;それぞれ、各自;chacune
quelque;d;some, a few;いくつかの、ある;quelques
quelqu'un;r;someone;誰か
rien;r;nothing;何も〜ない
personne;f;person, (ne…) nobody;人／誰も〜ない
plusieurs;d;several;いくつもの
certain;a;certain, some;確かな、ある
aucun;d;no, not any;どんな〜も〜ない;aucune
autre;a;other;ほかの、別の
même;a;same, even;同じ、〜さえ
tel;a;such;そのような
autour;b;around;周りに
loin;b;far;遠くに
près;b;near;近くに（près de = 約、〜の近く）
dehors;b;outside;外に
dessus;b;above, on top;上に
dessous;b;below;下に
via;p;via;〜を経由して
vis-à-vis;b;with regard to, opposite;〜に対して、向かい合って
deux;d;two;2、2つの
trois;d;three;3、3つの
quatre;d;four;4、4つの
cinq;d;five;5、5つの
six;d;six;6、6つの
sept;d;seven;7、7つの
huit;d;eight;8、8つの
neuf;d;nine, brand new;9／新品の
dix;d;ten;10、10の
onze;d;eleven;11
douze;d;twelve;12
quinze;d;fifteen;15
vingt;d;twenty;20
trente;d;thirty;30
cent;d;hundred;100;cents
mille;d;thousand;1000
aller;v;go, be going to;行く、〜しようとしている
faire;v;do, make;する、作る、〜させる
pouvoir;v;be able to, can;〜できる
vouloir;v;want;〜したい、望む
devoir;v;have to, must, owe;〜しなければならない、〜のはずだ
savoir;v;know (how to);知っている、〜できる
falloir;v;be necessary;〜しなければならない、必要である
venir;v;come;来る（venir de = 〜したばかり）
dire;v;say, tell;言う
voir;v;see;見る、会う
prendre;v;take;取る、乗る、食べる
mettre;v;put;置く、着る（se mettre à = 〜し始める）
donner;v;give;与える
parler;v;speak, talk;話す
passer;v;pass, spend (time);通る、過ごす
trouver;v;find;見つける、〜と思う
demander;v;ask (for), request;頼む、尋ねる、求める
rester;v;stay, remain;とどまる、〜のままである
tenir;v;hold, keep;持つ、保つ、開催する
porter;v;carry, wear;運ぶ、身につける
devenir;v;become;〜になる
laisser;v;let, leave;残す、〜させておく
croire;v;believe;信じる、思う
penser;v;think;考える、思う
an;m;year;年、〜歳
année;f;year;年、1年間
mois;m;month;(暦の)月
semaine;f;week;週
jour;m;day;日
journée;f;day, daytime;1日、昼間
nuit;f;night;夜
matin;m;morning;朝
soir;m;evening;晩、夕方
soirée;f;evening, party;晩、夜の集まり
veille;f;day before, eve;前日
lendemain;m;next day;翌日
heure;f;hour, time;時間、〜時
minute;f;minute;分
moment;m;moment;瞬間、時
fois;f;time, occasion;回、度、倍
temps;m;time, weather;時間、天気
siècle;m;century;世紀
printemps;m;spring;春
été;m;summer;夏
automne;m;autumn, fall;秋
hiver;m;winter;冬
lundi;m;Monday;月曜日
mardi;m;Tuesday;火曜日
mercredi;m;Wednesday;水曜日
jeudi;m;Thursday;木曜日
vendredi;m;Friday;金曜日
samedi;m;Saturday;土曜日
dimanche;m;Sunday;日曜日
janvier;m;January;1月
février;m;February;2月
mars;m;March;3月
avril;m;April;4月
mai;m;May;5月
juin;m;June;6月
juillet;m;July;7月
août;m;August;8月
septembre;m;September;9月
octobre;m;October;10月
novembre;m;November;11月
décembre;m;December;12月
pays;m;country;国
état;m;state, condition;国家、状態
gouvernement;m;government;政府
président;M;president;大統領、議長、社長
ministre;M;minister;大臣
ministère;m;ministry;省
député;M;member of parliament;下院議員、国会議員
sénateur;m;senator;上院議員;sénatrice
maire;M;mayor;市長、町長
mairie;f;town hall;市役所、町役場
roi;m;king;王
reine;f;queen;女王、王妃
dirigeant;M;leader;指導者
chef;m;head, chief, chef;長、トップ、シェフ
secrétaire;M;secretary;書記、秘書、長官
porte-parole;M;spokesperson;報道官、広報担当者
parti;m;(political) party;政党
politique;a;political, (la) politics, policy;政治の／(女性名詞で)政治、政策
élection;f;election;選挙
présidentielle;f;presidential election;大統領選挙
scrutin;m;ballot, vote;投票、選挙
candidat;M;candidate;候補者
campagne;f;campaign, countryside;選挙運動、キャンペーン、田舎
électeur;m;voter;有権者;électrice
vote;m;vote;投票、採決
voix;f;voice, vote;声、票
assemblée;f;assembly;議会、集会
sénat;m;senate;上院、元老院
parlement;m;parliament;国会、議会
loi;f;law;法律
projet;m;project, plan;計画（projet de loi = 法案）
réforme;f;reform;改革
droit;m;right, law;権利、法
droite;f;right, right wing;右、右派
gauche;f;left, left wing;左、左派
extrême;a;extreme;極端な、極度の
pouvoir;m;power;権力、力
puissance;f;power, strength;力、大国
autorité;f;authority;権威、（複数で）当局
conseil;m;council, advice;評議会、会議、助言
commission;f;commission, committee;委員会
comité;m;committee;委員会
sommet;m;summit, top;首脳会議、頂上
pic;m;peak, high point (bird: woodpecker);ピーク、頂点、山頂（鳥ならキツツキ）
mousse;f;foam, moss, mousse;泡、苔（こけ）、ムース
vase;m;vase;花瓶
vase;f;mud, silt;泥
manche;f;sleeve, round of a match (la Manche = the English Channel);袖、試合の1セット（la Manche = 英仏海峡）
manche;m;handle;柄、取っ手
moule;f;mussel;ムール貝
moule;m;mould, baking tin;型、焼き型
greffe;f;transplant, graft;移植、接ぎ木
greffe;m;court registry;裁判所の書記課
bar;m;bar, counter (fish: sea bass);バー、カウンター（魚ならスズキの仲間）
louer;v;rent, hire (also: praise);借りる、貸す（「ほめる」の意味もある）
timbre;m;stamp (of a voice: tone);切手、印（声なら音色）
palme;f;palm leaf, flipper (la Palme d'or = top prize at Cannes);ヤシの葉、足ひれ（la Palme d'or = カンヌ映画祭の最高賞）
poêle;f;frying pan;フライパン
poêle;m;stove;ストーブ
cornée;f;cornea;角膜
corné;a;horn-like, made of horn;角質の、角（つの）のように硬い
issue;f;way out, outcome;出口、結末
issu;a;coming from, born of (issu de);〜から生まれた、〜出身の（issu de）
maternelle;f;nursery school;幼稚園
maternel;a;maternal, motherly;母の、母親らしい
serre;f;greenhouse (plural also: talons);温室（複数形なら猛禽の爪も）
serrer;v;squeeze, tighten;締める、握りしめる
pondre;v;lay (eggs);（卵を）産む
souvenir;v;remember (se souvenir de);覚えている、思い出す（se souvenir de）
moquer;v;make fun of (se moquer de);からかう、ばかにする（se moquer de）
flocon;m;flake (of snow), tuft (of wool);（雪の）ひとひら、（羊毛などの）ふさ
rapière;f;rapier (long, thin sword);レイピア（細長い剣）
xiphos;m;xiphos (short sword of ancient Greece);クシポス（古代ギリシャの短い剣）
valable;a;valid (surface valable = target area in fencing);有効な、（理由などが）正当な（surface valable = フェンシングの有効面）
coquille;f;shell (of a sword: hand guard, in print: typo);殻、貝殻（剣ならつば、印刷物なら誤植）
imposant;a;imposing, huge;とても大きく目立つ、威厳のある
voile;f;sail, sailing;帆、ヨット競技
voile;m;veil, headscarf;ベール、スカーフ
accord;m;agreement;合意、協定
traité;m;treaty;条約
texte;m;text, bill;文章、法案
mesure;f;measure, step;措置、対策、寸法
décision;f;decision;決定
déclaration;f;statement, declaration;声明、宣言、発言
communiqué;m;press release, statement;公式発表、声明
annonce;f;announcement;発表、告知
discours;m;speech;演説
propos;m;remarks, words;発言、言葉
message;m;message;メッセージ
question;f;question, issue;質問、問題
réponse;f;answer, response;答え、対応
problème;m;problem;問題
solution;f;solution;解決策
crise;f;crisis;危機
budget;m;budget;予算
impôt;m;tax;税金
taxe;f;tax;税、課税
dette;f;debt;借金、債務
dépense;f;expense, spending;支出、出費
guerre;f;war;戦争
paix;f;peace;平和、和平
conflit;m;conflict;紛争、対立
trêve;f;truce;休戦
cessez-le-feu;m;ceasefire;停戦
armée;f;army, armed forces;軍、軍隊
soldat;M;soldier;兵士
militaire;a;military, (un) soldier;軍の／軍人
arme;f;weapon;武器
munition;f;ammunition;弾薬
missile;m;missile;ミサイル
drone;m;drone;ドローン、無人機
avion;m;plane;飛行機
navire;m;ship;船、艦船
bateau;m;boat;船
base;f;base, basis;基地、基礎
défense;f;defence;防衛、弁護
sécurité;f;security, safety;安全、治安
attaque;f;attack;攻撃
attentat;m;(terrorist) attack;テロ、襲撃事件
frappe;f;strike;攻撃、空爆
menace;f;threat;脅威、脅し
ennemi;M;enemy;敵
allié;M;ally;同盟国、味方
force;f;force, strength;力、（複数で）部隊
troupe;f;troop;部隊
opération;f;operation;作戦、手術、活動
intervention;f;intervention;介入、発言
invasion;f;invasion;侵攻
agression;f;aggression, assault;侵略、暴行
violence;f;violence;暴力
violation;f;violation;違反、侵害
tension;f;tension;緊張
pression;f;pressure;圧力
sanction;f;sanction, penalty;制裁、処罰
frontière;f;border;国境
territoire;m;territory;領土、地域
île;f;island;島
souveraineté;f;sovereignty;主権
indépendance;f;independence;独立
stratégie;f;strategy;戦略
renseignement;m;information, intelligence;情報、諜報
ambassade;f;embassy;大使館
ambassadeur;m;ambassador;大使;ambassadrice
otage;m;hostage;人質
réfugié;M;refugee;難民
migrant;M;migrant;移民、移住者
victime;f;victim, casualty;被害者、犠牲者
mort;f;death, (un mort) dead person;死、死者
mort;a;dead;死んだ
blessé;a;injured, wounded, (un) casualty;負傷した／負傷者
survivant;M;survivor;生存者
bilan;m;toll, assessment;死傷者数、総括
police;f;police;警察
policier;M;police officer;警察官
gendarme;m;gendarme;憲兵、警察官
pompier;m;firefighter;消防士
secours;m;help, rescue, emergency services;救助、救援隊
urgence;f;emergency, urgency;緊急、救急
incendie;m;fire;火災
feu;m;fire, traffic light;火、信号;feux
explosion;f;explosion;爆発
accident;m;accident;事故
catastrophe;f;disaster;大災害
désastre;m;disaster;大惨事
séisme;m;earthquake;地震
inondation;f;flood;洪水
tempête;f;storm;嵐
sécheresse;f;drought;干ばつ
canicule;f;heatwave;猛暑
neige;f;snow;雪
pluie;f;rain;雨
vent;m;wind;風
justice;f;justice, legal system;司法、正義
tribunal;m;court;裁判所
cour;f;court, courtyard;裁判所、中庭
juge;M;judge;裁判官
procureur;M;prosecutor;検察官
avocat;M;lawyer;弁護士
procès;m;trial, lawsuit;裁判、訴訟
enquête;f;investigation, survey;捜査、調査
plainte;f;complaint;告訴、苦情（porter plainte = 告訴する）
peine;f;penalty, sorrow, trouble;刑罰、苦労、悲しみ
prison;f;prison;刑務所
crime;m;crime;犯罪、重罪
meurtre;m;murder;殺人
homicide;m;homicide;殺人
vol;m;theft, flight;盗み、飛行便
viol;m;rape;強姦
trafic;m;trafficking, traffic;密売、交通
suspect;M;suspect;容疑者
preuve;f;proof, evidence;証拠
témoin;m;witness;証人、目撃者
arrestation;f;arrest;逮捕
économie;f;economy, saving;経済、節約
entreprise;f;company;企業
société;f;society, company;社会、会社
groupe;m;group;グループ、企業グループ
usine;f;factory;工場
industrie;f;industry;産業、工業
secteur;m;sector;部門、分野
marché;m;market;市場
commerce;m;trade, shop;商業、貿易、店
produit;m;product;製品、商品
client;M;customer, client;客、顧客
prix;m;price, prize;値段、賞
coût;m;cost;費用
hausse;f;rise, increase;上昇、増加
baisse;f;fall, decrease;低下、減少
taux;m;rate;率、金利
croissance;f;growth;成長
inflation;f;inflation;インフレ、物価上昇
argent;m;money, silver;お金、銀
banque;f;bank;銀行
milliard;m;billion;10億
million;m;million;100万
millier;m;thousand, about a thousand;約千、数千
euro;m;euro;ユーロ
salaire;m;salary, wage;給料
salarié;M;employee;従業員、給与所得者
employé;M;employee;従業員
patron;M;boss;経営者、上司
ouvrier;M;worker;労働者、工員
travailleur;m;worker;労働者;travailleuse
travail;m;work, job;仕事、労働;travaux
emploi;m;job, employment;雇用、使用
chômage;m;unemployment;失業
grève;f;strike;ストライキ
syndicat;m;trade union;労働組合
retraite;f;retirement, pension;退職、年金
manifestation;f;demonstration, event;デモ、催し
manifestant;M;protester;デモ参加者
colère;f;anger;怒り
association;f;association;団体、協会
organisation;f;organisation;組織
énergie;f;energy;エネルギー
pétrole;m;oil, petroleum;石油
gaz;m;gas;ガス
électricité;f;electricity;電気
climat;m;climate;気候
environnement;m;environment;環境
réchauffement;m;warming;温暖化
planète;f;planet;惑星、地球
nature;f;nature;自然、性質
eau;f;water;水
mer;f;sea;海
montagne;f;mountain;山
forêt;f;forest;森
terre;f;earth, land;地球、土地、土
animal;m;animal;動物
espèce;f;species, kind;種、種類
santé;f;health;健康、保健
hôpital;m;hospital;病院
médecin;M;doctor;医師
patient;M;patient;患者
maladie;f;illness, disease;病気
cancer;m;cancer;がん
virus;m;virus;ウイルス
épidémie;f;epidemic;流行、伝染病の流行
vaccin;m;vaccine;ワクチン
médicament;m;medicine, drug;薬
soin;m;care, treatment;手当て、治療、入念さ
recherche;f;research, search;研究、捜索
chercheur;m;researcher;研究者;chercheuse
scientifique;a;scientific, (un) scientist;科学の／科学者
étude;f;study;研究、勉強
science;f;science;科学
technologie;f;technology;科学技術
réseau;m;network;ネットワーク（réseaux sociaux = SNS）
intelligence;f;intelligence;知能（〜 artificielle = 人工知能）
donnée;f;data, given;データ
site;m;site, website;場所、ウェブサイト
téléphone;m;telephone;電話
écran;m;screen;画面
école;f;school;学校
élève;M;pupil, student;生徒
étudiant;M;(university) student;大学生
professeur;M;teacher, professor;先生、教授
enseignant;M;teacher;教員
université;f;university;大学
éducation;f;education;教育
examen;m;exam, examination;試験、検査
ville;f;city, town;都市、町
capitale;f;capital;首都
village;m;village;村
quartier;m;neighbourhood, district;地区、界隈
rue;f;street;通り
route;f;road, route;道路、道のり
région;f;region;地方、地域
commune;f;municipality;市町村
habitant;M;inhabitant, resident;住民
population;f;population;人口、住民
peuple;m;people, nation;国民、民衆
gens;m;people;人々
monde;m;world, people;世界、人々
homme;m;man, human;男性、人間
femme;f;woman, wife;女性、妻
enfant;M;child;子ども
fille;f;girl, daughter;女の子、娘
fils;m;son;息子
garçon;m;boy;男の子
bébé;m;baby;赤ちゃん
jeune;a;young, (un) young person;若い／若者
père;m;father;父
mère;f;mother;母
parent;M;parent, relative;親、親戚
frère;m;brother;兄弟
sœur;f;sister;姉妹
famille;f;family;家族
mari;m;husband;夫
mariage;m;marriage, wedding;結婚
ami;M;friend;友人
voisin;M;neighbour;隣人
vie;f;life;人生、生活、命
naissance;f;birth;誕生
âge;m;age;年齢
corps;m;body;体、団体
tête;f;head;頭、先頭
main;f;hand;手
œil;m;eye;目;yeux
visage;m;face;顔
cœur;m;heart;心、心臓、中心
sang;m;blood;血
esprit;m;mind, spirit;精神、心
maison;f;house, home;家
logement;m;housing, accommodation;住居、住宅
appartement;m;flat, apartment;アパート、マンション
porte;f;door;ドア、扉
place;f;place, square, seat;場所、広場、席
lieu;m;place;場所（avoir lieu = 行われる）;lieux
endroit;m;place;場所
centre;m;centre;中心、センター
côté;m;side;側、脇
côte;f;coast, hill, rib;海岸、坂、あばら骨
nord;m;north;北
sud;m;south;南
est;m;east;東
ouest;m;west;西
zone;f;zone, area;地帯、区域
espace;m;space;空間、宇宙
voiture;f;car;自動車
train;m;train;列車
vélo;m;bicycle;自転車
transport;m;transport;交通、輸送
véhicule;m;vehicle;乗り物、車両
voyage;m;trip, journey;旅行
touriste;M;tourist;観光客
tourisme;m;tourism;観光
vacance;f;(vacances) holidays;（複数で）休暇
fête;f;party, holiday, festival;祭り、祝日、パーティー
noël;m;Christmas;クリスマス
réveillon;m;Christmas Eve or New Year’s Eve dinner;クリスマスイブ・大晦日の夜の食事
repas;m;meal;食事
cuisine;f;cooking, kitchen;料理、台所
pain;m;bread;パン
vin;m;wine;ワイン
table;f;table;テーブル、食卓
culture;f;culture, cultivation;文化、栽培
art;m;art;芸術
artiste;M;artist;芸術家
musée;m;museum;美術館、博物館
œuvre;f;work (of art);作品
film;m;film;映画
cinéma;m;cinema;映画、映画館
théâtre;m;theatre;演劇、劇場
livre;m;book;本
roman;m;novel;小説
auteur;M;author, perpetrator;著者、犯人;autrice auteure
écrivain;M;writer;作家
musique;f;music;音楽
chanson;f;song;歌
histoire;f;history, story;歴史、物語
patrimoine;m;heritage;遺産、文化財
langue;f;language, tongue;言語、舌
mot;m;word;単語、言葉
lettre;f;letter;手紙、文字
journal;m;newspaper;新聞
journaliste;M;journalist;記者
presse;f;press;報道機関、新聞雑誌
média;m;media outlet;メディア
chaîne;f;channel, chain;テレビ局、チャンネル、鎖
information;f;information, news;情報、ニュース
actualité;f;current events, news;時事、ニュース
article;m;article;記事、条文
sport;m;sport;スポーツ
équipe;f;team;チーム
match;m;match, game;試合
joueur;m;player;選手;joueuse
victoire;f;victory;勝利
défaite;f;defeat;敗北
coupe;f;cup, cut;優勝杯、カット
jeu;m;game;遊び、試合、ゲーム;jeux
religion;f;religion;宗教
église;f;church;教会
pape;m;pope;教皇
chrétien;a;Christian;キリスト教の、キリスト教徒
musulman;a;Muslim;イスラム教の、イスラム教徒
juif;a;Jewish;ユダヤ人の、ユダヤ教の
fin;f;end;終わり、目的
début;m;beginning;始まり
milieu;m;middle, environment;真ん中、環境、業界
cours;m;course, class;流れ、授業（au cours de = 〜の間に）
suite;f;continuation, consequence;続き、結果
partie;f;part;部分
part;f;share, part;分け前、部分（d’une part = 一方では）
nombre;m;number;数
chiffre;m;figure, number;数字
niveau;m;level;水準、レベル
moyenne;f;average;平均
moitié;f;half;半分
quart;m;quarter;4分の1、15分
série;f;series;連続、シリーズ
genre;m;kind, gender;種類、性
type;m;type, guy;型、タイプ
sorte;f;sort, kind;種類
forme;f;form, shape;形
façon;f;way, manner;やり方
manière;f;way, manner;やり方、方法
moyen;m;means, way;手段
exemple;m;example;例
cas;m;case;場合、事例
situation;f;situation;状況
condition;f;condition;条件、状態
contexte;m;context;文脈、背景
cadre;m;framework, executive;枠組み、管理職
cause;f;cause;原因
raison;f;reason;理由（avoir raison = 正しい）
conséquence;f;consequence;結果
résultat;m;result;結果
effet;m;effect;効果（en effet = 実際）
effectif;m;workforce, numbers;人員、総数
but;m;goal, aim;目的、得点
objectif;m;objective;目標
rôle;m;role;役割
sens;m;sense, meaning, direction;意味、感覚、方向
idée;f;idea;考え、アイデア
avis;m;opinion, notice;意見、通知
opinion;f;opinion;意見、世論
position;f;position;立場、位置
point;m;point;点
sujet;m;subject, topic;話題、主題
chose;f;thing;もの、こと
fait;m;fact;事実
vérité;f;truth;真実
réalité;f;reality;現実
erreur;f;mistake;間違い
risque;m;risk;危険、リスク
danger;m;danger;危険
peur;f;fear;恐れ
espoir;m;hope;希望
confiance;f;trust, confidence;信頼
doute;m;doubt;疑い（sans doute = おそらく）
besoin;m;need;必要（avoir besoin de = 〜が必要だ）
envie;f;desire, envy;欲求（avoir envie de = 〜したい）
choix;m;choice;選択
possibilité;f;possibility;可能性
occasion;f;opportunity, occasion;機会
expérience;f;experience, experiment;経験、実験
connaissance;f;knowledge, acquaintance;知識、知り合い
mémoire;f;memory;記憶
souvenir;m;memory, souvenir;思い出、みやげ
regard;m;look, gaze;視線、まなざし
vue;f;view, sight;眺め、視力
perspective;f;prospect, perspective;見通し、観点
image;f;image, picture;画像、映像
photo;f;photo;写真
liste;f;list;リスト
document;m;document;文書
carte;f;card, map, menu;カード、地図、メニュー
rapport;m;report, relationship;報告書、関係
relation;f;relation, relationship;関係
lien;m;link, tie;つながり、リンク
soutien;m;support;支援、支え
aide;f;help, aid;援助、助け
aide;m;assistant;助手
service;m;service, department;サービス、部局
programme;m;programme;計画、番組
plan;m;plan;計画、図面
action;f;action, share (stock);行動、株式
activité;f;activity;活動
engagement;m;commitment;約束、参加、関与
effort;m;effort;努力
mission;f;mission;任務
poste;m;post, position;職、部署
bureau;m;office, desk;事務所、机
responsable;a;responsible, (un) official, person in charge;責任のある／責任者
directeur;m;director, manager;部長、所長;directrice
direction;f;direction, management;方向、経営陣
membre;m;member;メンバー、会員
expert;M;expert;専門家
spécialiste;M;specialist;専門家
acteur;m;actor, player;俳優、当事者;actrice
entretien;m;interview, talk, maintenance;面談、会談、手入れ
réunion;f;meeting;会議
rencontre;f;meeting, encounter;会談、出会い
visite;f;visit;訪問
arrivée;f;arrival;到着
départ;m;departure;出発
retour;m;return;帰還、戻ること
entrée;f;entry, entrance;入ること、入口
sortie;f;exit, release;出口、発売
ouverture;f;opening;開始、開くこと
changement;m;change;変化
évolution;f;evolution, development;進展、進化
développement;m;development;発展、開発
augmentation;f;increase;増加
réduction;f;reduction;削減、割引
création;f;creation;創設、創作
construction;f;construction;建設
exploitation;f;exploitation, operation;開発、運営、搾取
contrôle;m;control, check;管理、検査
surveillance;f;surveillance, monitoring;監視
vigilance;f;vigilance;警戒
préoccupation;f;concern;懸念、心配事
inquiétude;f;worry;不安
critique;f;criticism;批判
opposition;f;opposition;反対、野党
majorité;f;majority;多数派、過半数
minorité;f;minority;少数派
égalité;f;equality;平等
liberté;f;freedom;自由
démocratie;f;democracy;民主主義
république;f;republic;共和国
révolution;f;revolution;革命
nation;f;nation;国民、国家
citoyen;M;citizen;市民;citoyenne
étranger;a;foreign, (un) foreigner;外国の／外国人（à l’étranger = 外国で）
origine;f;origin;起源、出身
course;f;race, shopping;競走、買い物
chemin;m;path, way;道
pas;m;step;歩み
lumière;f;light;光
bruit;m;noise;騒音
son;m;sound;音
couleur;f;colour;色
air;m;air, look;空気、様子
ciel;m;sky;空
soleil;m;sun;太陽
température;f;temperature;気温、温度
degré;m;degree;度、程度
kilomètre;m;kilometre;キロメートル
mètre;m;metre;メートル
habitude;f;habit;習慣（d’habitude = ふだん）
règle;f;rule;規則
interdiction;f;ban;禁止
autorisation;f;authorisation, permission;許可
demande;f;request, demand;要求、需要
offre;f;offer, supply;提供、供給
appel;m;call, appeal;呼びかけ、電話、控訴
débat;m;debate;討論、議論
combat;m;fight, combat;戦い、戦闘
lutte;f;struggle, fight;闘い
échec;m;failure;失敗
succès;m;success;成功
avenir;m;future;将来
futur;a;future;未来の
passé;m;past;過去
tradition;f;tradition;伝統
époque;f;era, time;時代
période;f;period;期間、時期
anniversaire;m;birthday, anniversary;誕生日、記念日
tour;m;turn, tour, lap;順番、一周
tour;f;tower;塔
coup;m;blow, hit, coup;打撃、一撃（tout à coup = 突然）
piste;f;track, lead, runway;走路、手がかり、滑走路
défi;m;challenge;挑戦、課題
enjeu;m;stake, issue;争点、かかっているもの
essor;m;boom, rapid growth;飛躍、急成長
source;f;source;情報源、源
grand;a;big, great, tall;大きい、偉大な
petit;a;small;小さい
nouveau;a;new;新しい;nouvelle nouvel nouveaux nouvelles
nouvelle;f;news, short story;知らせ、短編小説
bon;a;good;よい、おいしい
mauvais;a;bad;悪い
beau;a;beautiful;美しい;belle bel beaux belles
vieux;a;old;古い、年とった;vieille vieil vieilles
ancien;a;former, old, ancient;元の、昔の、古い
premier;a;first;最初の、第一の
second;a;second;第二の
deuxième;a;second;2番目の
troisième;a;third;3番目の
dernier;a;last, latest;最後の、最新の、この前の
prochain;a;next;次の
seul;a;only, alone;ただ一つの、一人の
long;a;long;長い;longue longues
court;a;short;短い
haut;a;high;高い
bas;a;low;低い;basse basses
gros;a;big, fat;大きい、太い;grosse grosses
fort;a;strong;強い
faible;a;weak;弱い
important;a;important, significant;重要な、かなりの
principal;a;main;主な
général;a;general;一般的な、全体の（en général = 一般に）
national;a;national;国の、国民の
international;a;international;国際的な
mondial;a;world, global;世界の
local;a;local;地元の
régional;a;regional;地方の
public;a;public;公の、公共の;publique publiques
privé;a;private;私的な、民間の
social;a;social;社会の
économique;a;economic;経済の
financier;a;financial;財政の、金融の
judiciaire;a;judicial, legal;司法の
juridique;a;legal;法律の
présidentiel;a;presidential;大統領の
diplomatique;a;diplomatic;外交の
fédéral;a;federal;連邦の
municipal;a;municipal;市町村の
européen;a;European;ヨーロッパの
américain;a;American;アメリカの
français;a;French;フランスの、フランス人;française françaises
britannique;a;British;イギリスの
allemand;a;German;ドイツの
italien;a;Italian;イタリアの
espagnol;a;Spanish;スペインの
belge;a;Belgian;ベルギーの
suisse;a;Swiss;スイスの
russe;a;Russian;ロシアの
ukrainien;a;Ukrainian;ウクライナの
chinois;a;Chinese;中国の;chinoise chinoises
japonais;a;Japanese;日本の;japonaise japonaises
israélien;a;Israeli;イスラエルの
palestinien;a;Palestinian;パレスチナの
iranien;a;Iranian;イランの
arabe;a;Arab, Arabic;アラブの
africain;a;African;アフリカの
argentin;a;Argentine;アルゼンチンの
cubain;a;Cuban;キューバの
humain;a;human;人間の
vivant;a;alive, living;生きている
possible;a;possible;可能な
impossible;a;impossible;不可能な
nécessaire;a;necessary;必要な
difficile;a;difficult;難しい
facile;a;easy;簡単な
simple;a;simple;単純な、簡単な
grave;a;serious;重大な
dangereux;a;dangerous;危険な
sûr;a;sure, safe;確かな、安全な
clair;a;clear;明らかな、明るい
vrai;a;true, real;本当の
faux;a;false;偽の、間違った;fausse fausses
juste;a;fair, right, just;正しい、公平な、ちょうど
libre;a;free;自由な
égal;a;equal;等しい
différent;a;different;異なる、さまざまな
nombreux;a;numerous, many;多数の
plein;a;full;いっぱいの
entier;a;whole, entire;全体の
total;a;total;全体の、完全な
propre;a;own, clean;自分の、清潔な
proche;a;close, near;近い、親しい
récent;a;recent;最近の
actuel;a;current, present;現在の
éventuel;a;possible, potential;起こりうる、場合によっての
imminent;a;imminent;差し迫った
urgent;a;urgent;緊急の
officiel;a;official;公式の
civil;a;civil, civilian;市民の、民間人の
nucléaire;a;nuclear;核の、原子力の
criminel;a;criminal;犯罪の、犯罪者
raciste;a;racist;人種差別的な
illégal;a;illegal;違法な
légal;a;legal;合法の、法律上の
climatique;a;climate, climatic;気候の
électrique;a;electric;電気の
numérique;a;digital;デジタルの
artificiel;a;artificial;人工の
naturel;a;natural;自然の
industriel;a;industrial;産業の、工業の
technique;a;technical;技術的な
historique;a;historic, historical;歴史的な、歴史の
culturel;a;cultural;文化の
religieux;a;religious;宗教の
démocratique;a;democratic;民主的な
populaire;a;popular;人気のある、民衆の
célèbre;a;famous;有名な
étonnant;a;surprising;驚くべき
violent;a;violent;激しい、暴力的な
sanglant;a;bloody;血まみれの、流血の
spectaculaire;a;spectacular;目覚ましい、劇的な
majeur;a;major, of age;重大な、成年の
mineur;a;minor, underage;重要でない、未成年の
meilleur;a;better, best;よりよい、最良の
pire;a;worse, worst;より悪い、最悪の
tenter;v;try, attempt, tempt;試みる、誘惑する
chaud;a;hot;暑い、熱い
froid;a;cold;寒い、冷たい
blanc;a;white (arme blanche = bladed weapon);白い（arme blanche = 刀剣、刃物などの武器）;blanche blanches
noir;a;black;黒い
rouge;a;red;赤い
vert;a;green;緑の
bleu;a;blue;青い
heureux;a;happy;幸せな
triste;a;sad;悲しい
prêt;a;ready;用意ができた
capable;a;capable;〜できる
pauvre;a;poor;貧しい、かわいそうな
riche;a;rich;豊かな、金持ちの
étroit;a;narrow, close;狭い、緊密な
large;a;wide, broad;広い
profond;a;deep;深い
rapide;a;fast, quick;速い
lent;a;slow;遅い
nouvellement;b;newly;新しく
récemment;b;recently;最近
rapidement;b;quickly;急速に
actuellement;b;currently;現在
clairement;b;clearly;はっきりと
finalement;b;finally, in the end;結局
globalement;b;overall, on the whole;全体として
temporairement;b;temporarily;一時的に
véritablement;b;truly;本当に
officiellement;b;officially;公式に
particulièrement;b;particularly;特に
immédiatement;b;immediately;ただちに
probablement;b;probably;おそらく
face;f;face, side (face à = facing);面、顔（face à = 〜に直面して）
vigueur;f;force, vigour (en vigueur = in force);活力（en vigueur = 施行されて）
égard;m;respect, regard (à l’égard de = towards);配慮（à l’égard de = 〜に対して）
instar;m;(à l’instar de) like;（à l’instar de）〜と同じように
cyberattaque;f;cyberattack;サイバー攻撃
exercice;m;exercise, financial year;練習、演習、会計年度
palais;m;palace;宮殿、官邸
sabotage;m;sabotage;破壊工作
actif;a;active;活動的な、積極的な
calme;a;calm, (le) calm;静かな、落ち着いた／静けさ
code;m;code;法典、暗号、コード
survie;f;survival;生き残ること
indépendant;a;independent;独立した
accès;m;access;立ち入り、利用、アクセス
féministe;a;feminist;フェミニストの、女性の権利を求める
uni;a;united;団結した（Nations unies = 国連）
alignement;m;alignment;足並みをそろえること、整列
géopolitique;a;geopolitical, (la) geopolitics;地政学の／地政学
communiste;a;communist;共産主義の
positif;a;positive;肯定的な、前向きな
négatif;a;negative;否定的な
sécuritaire;a;security-related;治安の、安全保障の
amphibie;a;amphibious;水陸両用の
naval;a;naval;海軍の、船の;navale navales navals
maritime;a;maritime;海の、海上の
aérien;a;air, aerial;空の、航空の
pétrolier;a;oil (industry);石油の
sensible;a;sensitive, noticeable;敏感な、慎重を要する
alerte;f;alert, warning;警報、警戒
quotidien;a;daily, (un) daily newspaper;毎日の／日刊紙
drame;m;tragedy, drama;惨事、悲劇、ドラマ
envoi;m;sending, dispatch;発送、派遣（coup d’envoi = 開始）
citer;v;quote, cite;引用する、挙げる
quatrième;a;fourth;4番目の
cinquième;a;fifth;5番目の
cabinet;m;office, firm, cabinet;事務所、大臣官房
volontaire;a;voluntary, (un) volunteer;自発的な、故意の／志願者
armer;v;arm;武装させる
tentative;f;attempt;試み、未遂
fragile;a;fragile;もろい、不安定な
épisode;m;episode;出来事、(連続ものの)1回
mine;f;mine, look;鉱山、地雷、顔色
souterrain;a;underground;地下の
secourir;v;rescue, help;救助する
phénomène;m;phenomenon;現象
vague;f;wave;波
modèle;m;model;模範、型、モデル
historien;M;historian;歴史家
célébration;f;celebration;祝うこと、祝典
provisoire;a;temporary, provisional;仮の、一時的な
temporaire;a;temporary;一時的な
intérieur;a;inner, domestic, (l’) inside;内部の、国内の／内側（ministère de l’Intérieur = 内務省）
extérieur;a;outer, external, (l’) outside;外部の、対外的な／外側
intérêt;m;interest;利益、関心
système;m;system;体制、仕組み
jumeau;a;twin;双子の;jumelle jumeaux jumelles
bûche;f;log (bûche de Noël = Yule log cake);まき（bûche de Noël = 薪の形のケーキ）
faute;f;fault, mistake;過ち、誤り（faute de = 〜がないので）
spécial;a;special;特別な
spatial;a;space;宇宙の
approche;f;approach;近づくこと、取り組み方
participation;f;participation, turnout;参加、投票率
dispositif;m;system, measure, device;体制、仕組み、装置
multiple;a;multiple;多様な、数多くの
mobilisation;f;mobilisation;動員、結集
colonial;a;colonial;植民地の
fuite;f;flight, leak;逃走、漏れ
émission;f;programme, emission;番組、排出
succession;f;succession, inheritance;連続、相続、後継
ressortissant;M;national, citizen (abroad);（外国にいる）国民、出身者
boue;f;mud;泥
vœu;m;wish;願い、（複数で）新年のあいさつ;vœux
initiative;f;initiative;主導権、自発的な取り組み
liquide;a;liquid, (du) cash;液体の／現金
clé;f;key;鍵
agence;f;agency;代理店、通信社、機関
entente;f;understanding, agreement;協調、合意
direct;a;direct (en direct = live);直接の（en direct = 生中継で）
terme;m;term, end;用語、期限、終わり
attitude;f;attitude;態度
manifester;v;show, demonstrate;表す、デモをする
revendication;f;claim, demand;要求、主張
revendiquer;v;claim;要求する、犯行声明を出す
neutre;a;neutral;中立の
existence;f;existence;存在、生活
intention;f;intention;意図
similaire;a;similar;似ている
volonté;f;will;意志
souhait;m;wish;願い
administration;f;administration;行政、管理
occupation;f;occupation;占領、仕事
central;a;central;中央の、中心的な
identité;f;identity;身元、独自性
ressource;f;resource;資源、財源
tort;m;wrong, fault (avoir tort = be wrong);間違い、損害（avoir tort = 間違っている）
résidence;f;residence;住居、居住
écarter;v;rule out, move aside;退ける、遠ざける
calendrier;m;calendar, schedule;カレンダー、日程
enfer;m;hell;地獄
motif;m;reason, motive;理由、動機
humanité;f;humanity;人類、人間性
ultime;a;final, ultimate;最後の
entraînement;m;training;訓練、練習
capturer;v;capture;捕らえる
paralyser;v;paralyse;まひさせる
vital;a;vital;生命の、極めて重要な
entité;f;entity;組織、実体
démocrate;a;Democratic, (un) democrat;民主党の、民主主義の
républicain;a;republican;共和党の、共和国の
debout;b;standing;立って
invitation;f;invitation;招待
immédiat;a;immediate;即時の
résistance;f;resistance;抵抗
avertissement;m;warning;警告
absolu;a;absolute;絶対的な
hôtel;m;hotel;ホテル
communication;f;communication;伝達、広報、通信
commentaire;m;comment;論評、コメント
analyse;f;analysis;分析
incident;m;incident;出来事、トラブル
spécifique;a;specific;特有の
déploiement;m;deployment;配備、展開
contacter;v;contact;連絡をとる
partenaire;M;partner;相手、提携先
démontrer;v;demonstrate, prove;証明する
fonctionner;v;work, function;機能する、動く
heurter;v;hit, run into;ぶつかる
équipement;m;equipment;設備、装備
strict;a;strict;厳しい
baser;v;base;基礎を置く
matériel;m;equipment;用具、資材
priorité;f;priority;優先事項
protection;f;protection;保護
arrêt;m;stop, ruling;停止、停留所、判決
production;f;production;生産
provenir;v;come from;〜に由来する
bâtiment;m;building;建物
électronique;a;electronic;電子の
pointe;f;tip, peak (de pointe = cutting-edge);先端（de pointe = 最先端の）
acte;m;act, deed;行為、証書
complètement;b;completely;完全に
ordre;m;order;順序、命令、秩序
nom;m;name, noun;名前、名詞
prénom;m;first name;(姓に対する)名
inscrire;v;register, write down;登録する、書き込む
cible;f;target;標的
cibler;v;target;狙う
secouer;v;shake;揺さぶる
destiner;v;intend (destiné à = meant for);向ける（destiné à = 〜向けの）
solide;a;solid;頑丈な、固体の
concerner;v;concern;関係する
risqué;a;risky;危険な
opposant;M;opponent;反対者、反体制派
bombardement;m;bombing;爆撃
électoral;a;electoral;選挙の
parlementaire;a;parliamentary, (un) member of parliament;議会の／国会議員
gouverner;v;govern;統治する
démission;f;resignation;辞任
démissionner;v;resign;辞任する
socialiste;a;socialist;社会党の、社会主義の
écologiste;a;green, environmentalist;環境派の、環境保護の
vieillir;v;age, grow old;年をとる
difficulté;f;difficulty;困難
manque;m;lack;不足
perte;f;loss;損失、喪失
accusation;f;accusation;非難、告発
procédure;f;procedure, proceedings;手続き、訴訟手続き
garde;f;custody, guard;見張り（garde à vue = 警察での身柄拘束）
quant;b;(quant à) as for;（quant à）〜については
lors;b;(lors de) during, at the time of;（lors de）〜の際に
grâce;f;grace, pardon (grâce à = thanks to);恩恵、恩赦（grâce à = 〜のおかげで）
cycliste;M;cyclist;自転車に乗る人
marche;f;walk, march, step;歩くこと、行進、階段の段
rentrée;f;start of the school year;新学期、秋の再開
parce;c;(parce que) because;（parce que）〜だから
tandis;c;(tandis que) while, whereas;（tandis que）〜する一方で
est-à-dire;c;(c’est-à-dire) that is to say;（c’est-à-dire）すなわち
voire;b;or even;さらには〜さえ
etc;b;etc.;など
sauf;p;except;〜を除いて
au-delà;b;beyond;〜を越えて（au-delà de）
auprès;b;(auprès de) with, among;（auprès de）〜のもとで、〜に対して
travers;m;(à travers) through;（à travers）〜を通して、〜を横切って
abord;m;(d’abord) first of all;（d’abord）まず
sein;m;breast (au sein de = within);胸（au sein de = 〜の内部で）
plupart;f;most (la plupart de);大部分（la plupart de = 大半の）
lui-même;r;himself, itself;彼自身、それ自体
elle-même;r;herself, itself;彼女自身、それ自体
eux-mêmes;r;themselves;彼ら自身、それら自体
soi-même;r;oneself;自分自身
autrement;b;otherwise, differently;別のやり方で、さもなければ
autrefois;b;formerly, in the past;昔、かつて
simplement;b;simply;単に、簡単に
généralement;b;generally;一般に
principalement;b;mainly;主に
largement;b;widely, largely;広く、大いに
directement;b;directly;直接に
fortement;b;strongly;強く
nettement;b;clearly, markedly;はっきりと、かなり
progressivement;b;gradually;徐々に
précisément;b;precisely;正確に、まさに
uniquement;b;only, solely;ただ〜だけ
nécessairement;b;necessarily;必ず
suffisamment;b;sufficiently;十分に
légèrement;b;slightly;わずかに
facilement;b;easily;簡単に
extrêmement;b;extremely;極めて
totalement;b;totally;完全に
entièrement;b;entirely;すっかり
profondément;b;deeply;深く
rarement;b;rarely;めったに〜ない
relativement;b;relatively;比較的
réellement;b;really, actually;実際に
effectivement;b;indeed, actually;確かに、実際に
contrairement;b;(contrairement à) unlike;（contrairement à）〜とは反対に
forcément;b;inevitably, necessarily;必然的に、当然
régulièrement;b;regularly;定期的に
exactement;b;exactly;正確に、ちょうど
couramment;b;commonly, fluently;普通に、流暢に
tellement;b;so, so much;とても、それほど
durablement;b;lastingly;長続きする形で
cerveau;m;brain;脳
ligne;f;line (en ligne = online);線、路線（en ligne = オンラインで）
trou;m;hole;穴（trou noir = ブラックホール）
alimentaire;a;food, dietary;食べ物の、食品の
alimentation;f;diet, food, supply;食生活、食べ物、供給
aliment;m;food, foodstuff;食べ物、食品
nourriture;f;food;食べ物
nourrir;v;feed;養う、食べ物を与える
organisme;m;organism, organisation;生物、体、機関
organe;m;organ;器官、臓器
organique;a;organic;有機の、器官の
capitalisme;m;capitalism;資本主義
libéralisme;m;liberalism;自由主義
libéral;a;liberal;自由主義の
fonds;m;fund, funds;基金、資金
fond;m;bottom, background, substance;底、奥、内容
financer;v;finance, fund;資金を出す
financement;m;funding;資金調達
finance;f;finance;金融、財政
chat;m;cat;猫;chatte
chien;m;dog;犬;chienne
abeille;f;bee;ミツバチ
insecte;m;insect;昆虫
oiseau;m;bird;鳥
poisson;m;fish;魚
souris;f;mouse;ネズミ、マウス
larve;f;larva;幼虫
patte;f;paw, leg;(動物の)足
ruche;f;beehive;ミツバチの巣箱
hérisson;m;hedgehog;ハリネズミ
femelle;f;female (animal);(動物の)雌
mâle;m;male (animal);(動物の)雄
faune;f;fauna, wildlife;動物相、野生動物
sauvage;a;wild;野生の
domestique;a;domestic;家庭の、飼いならされた
profit;m;profit, benefit;利益
bénéfice;m;profit, benefit;利益、恩恵
bénéficier;v;benefit;恩恵を受ける
bénéfique;a;beneficial;有益な
consommation;f;consumption;消費
consommateur;m;consumer;消費者;consommatrice
consommer;v;consume;消費する、食べる、飲む
chocolat;m;chocolate;チョコレート
sucre;m;sugar;砂糖
sucré;a;sweet, sugary;甘い
sel;m;salt;塩
lait;m;milk;牛乳、乳
fromage;m;cheese;チーズ
beurre;m;butter;バター
café;m;coffee, café;コーヒー、カフェ
thé;m;tea;お茶、紅茶
miel;m;honey;はちみつ
œuf;m;egg;卵
viande;f;meat;肉
fruit;m;fruit;果物
légume;m;vegetable;野菜
raisin;m;grapes;ぶどう
ail;m;garlic;にんにく
orange;f;orange;オレンジ
crêpe;f;crêpe, pancake;クレープ
pâte;f;dough, batter (pâtes = pasta);生地（複数で パスタ）
farine;f;flour;小麦粉
épice;f;spice;香辛料
ingrédient;m;ingredient;材料
recette;f;recipe, revenue;作り方、レシピ、収入
plat;m;dish;料理、皿
plat;a;flat;平らな
dessert;m;dessert;デザート
goût;m;taste;味、趣味
goûter;v;taste;味わう
boisson;f;drink;飲み物
restaurant;m;restaurant;レストラン
magasin;m;shop, store;店
boulanger;M;baker;パン職人、パン屋
boulangerie;f;bakery;パン屋
cuisiner;v;cook;料理する
cuisinier;M;cook;料理人
cuire;v;cook, bake;煮る、焼く
four;m;oven;オーブン
bouche;f;mouth;口
peau;f;skin;皮膚
pied;m;foot;足（à pied = 歩いて）
bras;m;arm;腕
doigt;m;finger;指
dos;m;back;背中
oreille;f;ear;耳
nez;m;nose;鼻
muscle;m;muscle;筋肉
cellule;f;cell;細胞、独房
sommeil;m;sleep;眠り
rêve;m;dream;夢
objet;m;object, purpose;物、目的
monnaie;f;currency, change;通貨、小銭
pièce;f;room, coin, play, piece;部屋、硬貨、戯曲、部品
billet;m;ticket, banknote;切符、紙幣
achat;m;purchase;買い物、購入
vente;f;sale;販売
valeur;f;value;価値
comportement;m;behaviour;行動、ふるまい
pollution;f;pollution;汚染
publicité;f;advertising, advertisement;広告
publicitaire;a;advertising;広告の
présence;f;presence;存在、出席
absence;f;absence;不在、欠如
surface;f;surface, area;表面、面積
fonction;f;function, office;機能、職務
fonctionnement;m;functioning, operation;働き、運営
particulier;a;particular, private (en particulier = in particular);特別な、個人の（en particulier = 特に）
masse;f;mass;質量、大量
poids;m;weight;重さ
taille;f;size, waist;大きさ、身長
hauteur;f;height;高さ
longueur;f;length;長さ
largeur;f;width;幅
volume;m;volume;量、体積、巻
plante;f;plant;植物
arbre;m;tree;木
fleur;f;flower;花
feuille;f;leaf, sheet;葉、紙1枚
végétal;a;plant;植物の
graine;f;seed;種
champ;m;field;畑、分野
sable;m;sand;砂
pierre;f;stone;石
roche;f;rock;岩
fer;m;iron;鉄
or;m;gold;金
bois;m;wood;木材、森
verre;m;glass;ガラス、コップ
papier;m;paper;紙
lac;m;lake;湖
océan;m;ocean;大洋
fleuve;m;river;大河
désert;m;desert;砂漠
volcan;m;volcano;火山
sol;m;ground, soil;地面、土壌
paysage;m;landscape;風景
jardin;m;garden, park;庭、公園
titre;m;title, headline;題名、見出し、肩書
matière;f;matter, subject;物質、教科
matériau;m;material;材料、素材
substance;f;substance;物質
chimique;a;chemical;化学の
chimie;f;chemistry;化学
physique;a;physical, (la) physics;身体の、物理的な／物理学
physicien;M;physicist;物理学者
mathématicien;M;mathematician;数学者
mathématique;a;mathematical, (les) maths;数学の／数学
molécule;f;molecule;分子
particule;f;particle;粒子
atmosphère;f;atmosphere;大気、雰囲気
carbone;m;carbon;炭素
oxygène;m;oxygen;酸素
acide;a;acid, sour;酸の、すっぱい
étoile;f;star;星
satellite;m;satellite;衛星
lune;f;moon;月
univers;m;universe;宇宙、世界
galaxie;f;galaxy;銀河
gravité;f;gravity, seriousness;重力、深刻さ
vitesse;f;speed;速さ
rayon;m;ray, radius, shelf;光線、半径、売り場
signal;m;signal;信号、合図
ordinateur;m;computer;コンピューター
appareil;m;device;機器、器具
machine;f;machine;機械
outil;m;tool;道具
instrument;m;instrument;器具、楽器
robot;m;robot;ロボット
laboratoire;m;laboratory;研究所、実験室
ingénieur;M;engineer;技術者
parfum;m;perfume, flavour;香水、香り
odeur;f;smell;におい
mouillette;f;scent strip, perfume blotter (with a boiled egg: strip of bread to dip);香りを試す細長い紙、ムエット（半熟卵なら、浸して食べる細長いパン）
chaleur;f;heat, warmth;暑さ、熱
chauffage;m;heating;暖房
glace;f;ice, ice cream;氷、アイスクリーム
humide;a;damp, humid;湿った
sec;a;dry;乾いた;sèche sèches
château;m;castle;城
cathédrale;f;cathedral;大聖堂
temple;m;temple;寺院、神殿
prêtre;m;priest;司祭;prêtresse
catholique;a;Catholic;カトリックの
christianisme;m;Christianity;キリスト教
clergé;m;clergy;聖職者
foi;f;faith;信仰
croyance;f;belief;信じること、信仰
saint;a;holy, saint;聖なる、聖人;sainte saintes
sacré;a;sacred;神聖な
pratique;a;practical, (une) practice;便利な、実用的な／(女性名詞で)実践、習慣
pratiquer;v;practise;行う、実践する
usage;m;use, custom;使用、慣習
usager;m;user;利用者;usagère
utilisation;f;use;利用
utile;a;useful;役に立つ
qualité;f;quality;質、長所
quantité;f;quantity;量
date;f;date;日付
dater;v;date (from);日付をつける、（dater de）〜にさかのぼる
mouvement;m;movement;動き、運動
tiers;m;third, third party;3分の1、第三者
processus;m;process;過程
formation;f;training, formation;研修、形成
compétence;f;skill, competence;能力、権限
enseignement;m;teaching, education;教育
enseigner;v;teach;教える
apprentissage;m;learning, apprenticeship;学習、見習い
scolaire;a;school;学校の
lycée;m;high school;高校
collège;m;middle school;中学校
universitaire;a;university, academic;大学の
classe;f;class, classroom;クラス、階級、教室
leçon;f;lesson;授業、教訓
lecture;f;reading;読書
lecteur;m;reader;読者;lectrice
ouvrage;m;book, work;著作、工事
littérature;f;literature;文学
poème;m;poem;詩
poète;M;poet;詩人
page;f;page;ページ
version;f;version;版、バージョン
publication;f;publication;出版、公表
édition;f;edition, publishing;版、出版
traduire;v;translate;翻訳する
scène;f;scene, stage;場面、舞台
spectacle;m;show;公演、見せ物
spectateur;m;spectator;観客;spectatrice
vidéo;f;video;動画
peintre;M;painter;画家
peinture;f;painting, paint;絵画、ペンキ
peindre;v;paint;描く、塗る
tableau;m;painting, board, table;絵、黒板、表
dessin;m;drawing;絵、デッサン（dessin animé = アニメ）
dessiner;v;draw;描く
statue;f;statue;像
sculpture;f;sculpture;彫刻
galerie;f;gallery;画廊、回廊
exposition;f;exhibition, exposure;展覧会、さらされること
visiteur;m;visitor;訪問者、来館者;visiteuse
danse;f;dance;踊り、ダンス
danser;v;dance;踊る
style;m;style;様式、文体
moderne;a;modern;現代の、近代的な
contemporain;a;contemporary;現代の、同時代の
classique;a;classical, classic;古典の、典型的な
traditionnel;a;traditional;伝統的な
original;a;original;独創的な、元の
antique;a;ancient;古代の
humour;m;humour;ユーモア
adulte;a;adult;大人の、大人
adolescent;M;teenager;10代の若者
enfance;f;childhood;子ども時代
jeunesse;f;youth;若さ、若者たち
génération;f;generation;世代
âgé;a;old, aged;年をとった、〜歳の
individu;m;individual;個人
individuel;a;individual;個人の
personnel;a;personal, (le) staff;個人的な／職員
personnalité;f;personality, celebrity;性格、著名人
personnage;m;character;登場人物
amitié;f;friendship;友情
amour;m;love;愛
sentiment;m;feeling;感情
émotion;f;emotion;感情、感動
désir;m;desire;欲求
plaisir;m;pleasure;喜び、楽しみ
joie;f;joy;喜び
bonheur;m;happiness;幸福
tristesse;f;sadness;悲しみ
stress;m;stress;ストレス
bien-être;m;well-being;心身の健やかさ
conscience;f;consciousness, conscience;意識、良心
mental;a;mental;精神の
humeur;f;mood;機嫌
couple;m;couple;夫婦、カップル
époux;m;husband, spouse;夫、配偶者;épouse
marié;a;married;結婚した
ménage;m;household, housework;世帯、家事
foyer;m;home, household;家庭、世帯
cadeau;m;present, gift;贈り物
jouet;m;toy;おもちゃ
robe;f;dress;ワンピース、ドレス
vêtement;m;garment, (pl.) clothes;服
costume;m;suit, costume;スーツ、衣装
chaussure;f;shoe;靴
mode;f;fashion;流行、ファッション
mode;m;mode, way;方法、様式
terrain;m;ground, field, land;土地、現場、競技場
progrès;m;progress;進歩
unique;a;only, unique;唯一の、独特の
gestion;f;management;管理
influence;f;influence;影響
influencer;v;influence;影響を与える
impact;m;impact;影響、衝撃
représentation;f;representation, performance;表現、上演
représentant;M;representative;代表者
expression;f;expression;表現、表情
institution;f;institution;制度、機関
déchet;m;waste;廃棄物、ごみ
recycler;v;recycle;再利用する
écologie;f;ecology;環境保護、生態学
écologique;a;ecological;環境の、環境に優しい
environnemental;a;environmental;環境の
biodiversité;f;biodiversity;生物多様性
écosystème;m;ecosystem;生態系
durable;a;sustainable, lasting;持続可能な、長続きする
véritable;a;real, genuine;本当の
étape;f;stage, step;段階、行程
revanche;f;revenge (en revanche = on the other hand);仕返し（en revanche = それに対して）
agriculture;f;agriculture;農業
agricole;a;agricultural;農業の
agriculteur;m;farmer;農業従事者;agricultrice
ferme;f;farm;農場
élevage;m;livestock farming;畜産、飼育
élever;v;raise (s’élever à = amount to);育てる、上げる（s’élever à = 〜に達する）
élevé;a;high;高い
engrais;m;fertiliser;肥料
pesticide;m;pesticide;農薬
principe;m;principle;原則（en principe = 原則として）
caractère;m;character, nature;性格、性質、文字
caractéristique;f;characteristic, feature;特徴
recommandation;f;recommendation;勧め、推薦
recommander;v;recommend;勧める
conseiller;v;advise;助言する、勧める
conseiller;M;adviser, councillor;顧問、議員
régime;m;regime, diet;体制、食事制限
passage;m;passage;通過、一節
tendance;f;trend, tendency;傾向
attention;f;attention, care;注意
tonne;f;tonne;トン
gramme;m;gram;グラム
kilo;m;kilo;キログラム
litre;m;litre;リットル
événement;m;event;出来事、行事
référence;f;reference;参照、基準
professionnel;a;professional, vocational;職業の、プロの
profession;f;profession;職業
métier;m;trade, occupation;職業、仕事
carrière;f;career;経歴、職歴
employeur;m;employer;雇用主;employeuse
recrutement;m;recruitment;採用
collègue;M;colleague;同僚
compétition;f;competition;競争、競技会
concurrence;f;competition;競争
concours;m;competition, exam;コンクール、選抜試験
élément;m;element;要素
composant;m;component;構成要素
composer;v;compose, make up;構成する、作曲する
composition;f;composition;構成、作曲
structure;f;structure;構造
mécanisme;m;mechanism;仕組み
régulation;f;regulation;規制、調節
réglementation;f;regulations;規則、規制
norme;f;standard, norm;規範、基準
obligation;f;obligation;義務
obligatoire;a;compulsory;義務的な
restriction;f;restriction;制限
exigence;f;requirement, demand;要求
contrat;m;contract;契約
constitution;f;constitution;憲法、構成
constitutionnel;a;constitutional;憲法の
jurisprudence;f;case law;判例
cassation;f;cassation (Cour de cassation = supreme court);破棄（Cour de cassation = 破毀院、最高裁判所）
doctrine;f;doctrine, legal scholarship;学説、教義
condamnation;f;conviction, condemnation;有罪判決、非難
recours;m;recourse, appeal;手段、不服申立て
juriste;M;lawyer, legal scholar;法律家
légitime;a;legitimate;正当な
légitimité;f;legitimacy;正統性
discrimination;f;discrimination;差別
racisme;m;racism;人種差別
esclavage;m;slavery;奴隷制
privilège;m;privilege;特権
noblesse;f;nobility;貴族
noble;a;noble;貴族の、気高い
monarchie;f;monarchy;君主制
royal;a;royal;王の
empereur;m;emperor;皇帝;impératrice
empire;m;empire;帝国
règne;m;reign;治世、支配
révolte;f;revolt;反乱
bataille;f;battle;戦闘
citoyenneté;f;citizenship;市民権
constat;m;observation, report;確認、事実認定
constater;v;note, observe;気づく、確認する
observer;v;observe;観察する、守る
observation;f;observation;観察、意見
remarquer;v;notice;気づく
hypothèse;f;hypothesis;仮説
théorie;f;theory;理論
concept;m;concept;概念
notion;f;notion;概念、観念
philosophe;M;philosopher;哲学者
philosophie;f;philosophy;哲学
sociologue;M;sociologist;社会学者
économiste;M;economist;経済学者
argument;m;argument;論拠
méthode;f;method;方法
démarche;f;approach, step;取り組み方、手続き
évaluation;f;assessment;評価
évaluer;v;assess, evaluate;評価する
mesurer;v;measure;測る
calculer;v;calculate;計算する
calcul;m;calculation;計算
statistique;f;statistic;統計
proportion;f;proportion;割合
centaine;f;about a hundred;約100
dizaine;f;about ten;約10
douzaine;f;dozen;12個、約12
décennie;f;decade;10年間
ère;f;era;時代、紀元
instant;m;moment;瞬間
phase;f;phase;段階
échelle;f;scale, ladder;規模、はしご
chambre;f;bedroom, chamber;寝室、議院
salle;f;room, hall;部屋、ホール
fenêtre;f;window;窓
mur;m;wall;壁
toit;m;roof;屋根
étage;m;floor, storey;階
escalier;m;staircase;階段
lit;m;bed;ベッド
bâtir;v;build;建てる
architecture;f;architecture;建築
architecte;M;architect;建築家
façade;f;façade, front;正面、外観
monument;m;monument;記念建造物
édifice;m;building;建造物
restauration;f;restoration, catering;修復、飲食業
domicile;m;home, residence;自宅、住所
propriétaire;M;owner;所有者、大家
propriété;f;property, ownership;所有権、性質
locataire;M;tenant;借り手
urbain;a;urban;都市の
banlieue;f;suburbs;郊外
gare;f;station;駅
métro;m;underground, metro;地下鉄
station;f;station, resort;駅、観測所、保養地
bus;m;bus;バス
déplacement;m;movement, trip;移動、出張
déplacer;v;move;移動させる
circulation;f;traffic, circulation;交通、流通
accessible;a;accessible;行きやすい、利用しやすい
distance;f;distance;距離
bout;m;end, bit;端、少し（au bout de = 〜の後に）
bord;m;edge, side;縁、岸
fil;m;thread, wire;糸、電線
échange;m;exchange;交換、やりとり
échanger;v;exchange;交換する
partager;v;share;分け合う、共有する
partage;m;sharing;共有、分配
commun;a;common, shared;共通の
communauté;f;community;共同体
collectif;a;collective;集団の
club;m;club;クラブ
football;m;football, soccer;サッカー
tennis;m;tennis;テニス
olympique;a;Olympic;オリンピックの
tournoi;m;tournament;大会、トーナメント
épreuve;f;event, test, ordeal;種目、試験、試練
arbitre;M;referee;審判
adversaire;M;opponent;対戦相手、敵
vainqueur;m;winner;勝者
coureur;m;runner, racer;走者、レーサー;coureuse
champion;M;champion;チャンピオン
championnat;m;championship;選手権
médaille;f;medal;メダル
ballon;m;ball, balloon;ボール、気球
balle;f;ball, bullet;(小さい)ボール、弾丸
maillot;m;jersey, swimsuit;ユニフォーム、水着
stade;m;stadium, stage;競技場、段階
entraîneur;m;coach;監督、コーチ;entraîneuse
score;m;score;得点
saison;f;season;季節、シーズン
nager;v;swim;泳ぐ
sauter;v;jump, skip;跳ぶ、飛ばす
sportif;a;sports, athletic, (un) athlete;スポーツの／スポーツ選手
traitement;m;treatment, processing;治療、処理
symptôme;m;symptom;症状
trouble;m;disorder, trouble;障害、混乱
infection;f;infection;感染
bactérie;f;bacterium;細菌
paludisme;m;malaria;マラリア
allergie;f;allergy;アレルギー
douleur;f;pain;痛み
malade;a;ill, (un) patient;病気の／病人
sain;a;healthy;健康な、健全な
sanitaire;a;health, sanitary;衛生の、保健の
médical;a;medical;医療の
prévention;f;prevention;予防
guérir;v;cure, recover;治す、治る
dose;f;dose;量、服用量
rein;m;kidney;腎臓
cardiaque;a;cardiac, heart;心臓の
sexuel;a;sexual;性の
sexe;m;sex;性、性別
décès;m;death;死亡
déclin;m;decline;衰退
contaminer;v;contaminate, infect;汚染する、感染させる
toxique;a;toxic;有毒な
protéine;f;protein;たんぱく質
vitamine;f;vitamin;ビタミン
potentiel;a;potential;潜在的な、可能性
capacité;f;ability, capacity;能力、容量
rare;a;rare;珍しい、まれな
courant;a;common, current;普通の、現在の
fréquent;a;frequent;頻繁な
précédent;a;previous;前の
suivant;a;next, following;次の
essentiel;a;essential;本質的な、不可欠な
indispensable;a;indispensable;欠かせない
fondamental;a;fundamental;基本的な
primaire;a;primary;初等の、第一の
secondaire;a;secondary;中等の、二次的な
supplémentaire;a;additional;追加の
complémentaire;a;complementary;補足の
complexe;a;complex;複雑な
favorable;a;favourable;好意的な、有利な
efficace;a;effective;効果的な
efficacité;f;effectiveness;効率、有効性
visible;a;visible;目に見える
invisible;a;invisible;目に見えない
réel;a;real;現実の
imaginaire;a;imaginary;想像上の
géant;a;giant;巨大な、巨人
immense;a;huge;広大な、非常に大きい
vaste;a;vast;広い
massif;a;massive;大規模な、どっしりした
énorme;a;enormous;巨大な
lourd;a;heavy;重い
léger;a;light, slight;軽い、わずかな;légère légères légers
doux;a;soft, sweet, gentle, mild;やわらかい、甘い、おだやかな;douce douces
dur;a;hard;かたい、厳しい
puissant;a;powerful;強力な
brillant;a;brilliant, shiny;輝く、優れた
lumineux;a;luminous, bright;光る、明るい
jaune;a;yellow;黄色い
rose;a;pink;ピンクの
gris;a;grey;灰色の
brun;a;brown;茶色の
frais;a;fresh, cool, (les) costs;新鮮な、涼しい／費用;fraîche fraîches
vide;a;empty;空の
divers;a;various;さまざまな;diverse diverses
diversité;f;diversity;多様性
varier;v;vary;変わる、変化をつける
variété;f;variety;多様さ、品種
féminin;a;female, feminine;女性の
masculin;a;male, masculine;男性の
familial;a;family;家族の
parental;a;parental;親の
sérieux;a;serious;まじめな、深刻な
curieux;a;curious, strange;好奇心の強い、奇妙な
ordinaire;a;ordinary;普通の
inconnu;a;unknown;未知の、知られていない
fidèle;a;faithful;忠実な
gratuit;a;free (of charge);無料の
cher;a;expensive, dear;高い、親愛なる
disponible;a;available;利用できる、手が空いた
supérieur;a;higher, superior;上の、より優れた
inférieur;a;lower, inferior;下の、より劣った
occidental;a;Western;西洋の
oriental;a;Eastern;東洋の
anglais;a;English;イギリスの、英語
parisien;a;Parisian;パリの
australien;a;Australian;オーストラリアの
latin;a;Latin;ラテンの
grec;a;Greek;ギリシャの;grecque grecques
romain;a;Roman;ローマの
terrestre;a;terrestrial, land;地球の、陸上の
marin;a;marine, sea;海の
solaire;a;solar;太陽の
nocturne;a;nocturnal, night;夜の、夜行性の
rural;a;rural;農村の
technologique;a;technological;技術の
idéologique;a;ideological;思想的な
symbole;m;symbol;象徴、記号
symbolique;a;symbolic;象徴的な
signe;m;sign;しるし、合図
mythe;m;myth;神話
légende;f;legend, caption;伝説、説明文
conte;m;tale;おとぎ話
récit;m;story, account;物語、話
chronique;f;column, chronicle;コラム、年代記
titrer;v;run a headline;見出しにする
figure;f;figure, face;図、顔、人物
trait;m;line, feature;線、特徴
trace;f;trace, track;跡
détail;m;detail;細部
dimension;f;dimension;大きさ、側面
domaine;m;field, domain, estate;分野、領地
catégorie;f;category;種類、区分
discipline;f;discipline, subject;規律、学科
affaire;f;matter, case, (pl.) business;事件、事柄、（複数で）商売
logique;a;logical, (la) logic;論理的な／論理
limite;f;limit;限界
limiter;v;limit;制限する
frein;m;brake;ブレーキ、歯止め
seuil;m;threshold;敷居、基準値
écart;m;gap, difference;差、隔たり
différence;f;difference;違い
différer;v;differ, postpone;異なる、延期する
comparaison;f;comparison;比較
distinguer;v;distinguish;区別する
distinction;f;distinction;区別
contraire;a;opposite, contrary (au contraire = on the contrary);反対の（au contraire = 反対に）
inverse;a;opposite, reverse;逆の
équilibre;m;balance;均衡
mélange;m;mixture;混合
mélanger;v;mix;混ぜる
combiner;v;combine;組み合わせる
transformation;f;transformation;変化、加工
adaptation;f;adaptation;適応、脚色
adapter;v;adapt;適応させる、合わせる
innovation;f;innovation;革新
invention;f;invention;発明
inventer;v;invent;発明する、作り出す
découverte;f;discovery;発見
exploration;f;exploration;探検、探査
apparition;f;appearance;出現
disparition;f;disappearance, death;消滅、行方不明、死去
fermeture;f;closure;閉鎖、閉店
installation;f;installation, facility;設置、設備
conception;f;design, conception;設計、考え方
fabrication;f;manufacture;製造
utilisateur;m;user;利用者;utilisatrice
producteur;m;producer;生産者、プロデューサー;productrice
créateur;m;creator;作り手、創設者;créatrice
fondateur;m;founder;創設者;fondatrice
fonder;v;found, base;設立する、基づかせる
gardien;M;guard, keeper;番人、管理人、ゴールキーパー
agent;m;agent, officer;職員、代理人
héros;m;hero;英雄、主人公;héroïne
geste;m;gesture;身ぶり、行い
parole;f;word, speech;言葉、発言
langage;m;language;言葉づかい、言語
silence;m;silence;沈黙
conversation;f;conversation;会話
contact;m;contact;接触、連絡
interaction;f;interaction;相互作用
réaction;f;reaction;反応
réflexion;f;reflection, thought;熟考、考察
réfléchir;v;think, reflect;よく考える
explication;f;explanation;説明
évidence;f;obviousness;明白なこと（en évidence = 目立つように）
évident;a;obvious;明らかな
importance;f;importance;重要性
nécessité;f;necessity;必要性
avantage;m;advantage;利点
atout;m;asset, strength;強み
inconvénient;m;drawback;欠点
défaut;m;fault, flaw;欠点（à défaut de = 〜がなければ）
orientation;f;direction, orientation;方向、進路指導
proposition;f;proposal;提案
promesse;f;promise;約束
récompense;f;reward;ほうび、賞
investissement;m;investment;投資
marge;f;margin;余白、利ざや
rémunération;f;pay;報酬
dollar;m;dollar;ドル
somme;f;sum;合計、金額
montant;m;amount;金額
facture;f;bill, invoice;請求書
stock;m;stock;在庫、蓄え
stockage;m;storage;保管、貯蔵
réserve;f;reserve;蓄え、保留
réserver;v;book, reserve;予約する、取っておく
dépôt;m;deposit, depot;預け入れ、置き場
transmission;f;transmission;伝達、感染
transmettre;v;pass on, transmit;伝える、うつす
diffusion;f;broadcast, spread;放送、普及
télévision;f;television;テレビ
radio;f;radio;ラジオ
enregistrer;v;record, register;録音する、登録する
détecter;v;detect;検出する、見つける
repérer;v;spot, locate;見つける、場所を突き止める
examiner;v;examine;調べる
analyser;v;analyse;分析する
résoudre;v;solve;解決する
contribuer;v;contribute;貢献する
favoriser;v;favour, promote;促す、優遇する
encourager;v;encourage;励ます、促す
inciter;v;encourage, incite;促す、そそのかす
suggérer;v;suggest;示唆する、提案する
supposer;v;suppose, assume;推測する、前提とする
désigner;v;designate, refer to;指す、指名する
décrire;v;describe;描写する、述べる
définir;v;define;定義する
consister;v;consist;（〜から）成る
comporter;v;include (se comporter = behave);含む（se comporter = ふるまう）
inclure;v;include;含める
exclure;v;exclude;除外する
reposer;v;rest, be based;休ませる、（reposer sur）〜に基づく
appliquer;v;apply;適用する、塗る
application;f;application, app;適用、アプリ
interpréter;v;interpret, perform;解釈する、演じる
inspirer;v;inspire;着想を与える、息を吸う
susciter;v;arouse, give rise to;引き起こす、かき立てる
générer;v;generate;生み出す
conserver;v;keep, preserve;保存する、保つ
préserver;v;preserve, protect;守る、保護する
retenir;v;hold back, remember, select;引き止める、覚える、選ぶ
renoncer;v;give up;あきらめる
apprécier;v;appreciate, enjoy;高く評価する、好む
adorer;v;love, adore;大好きである
détester;v;hate;ひどく嫌う
réunir;v;bring together;集める
associer;v;associate, combine;結びつける
consacrer;v;devote, establish;充てる、確立する
compléter;v;complete;補う、完成させる
remplir;v;fill, fulfil;満たす、記入する
couvrir;v;cover;覆う
introduire;v;introduce, insert;導入する、入れる
extraire;v;extract;取り出す
importer;v;matter, import;重要である、輸入する
exporter;v;export;輸出する
circuler;v;circulate, move about;通行する、流れる
voyager;v;travel;旅行する
reculer;v;move back, decline;後退する
chuter;v;fall, drop;落ちる
chute;f;fall;落下、下落
progresser;v;progress;進歩する、増える
dérouler;v;unroll (se dérouler = take place);広げる（se dérouler = 行われる）
résider;v;reside, lie;居住する、（résider dans）〜にある
parvenir;v;reach, manage;達する、（parvenir à）〜するに至る
concevoir;v;design, conceive;設計する、考え出す
percevoir;v;perceive, collect;知覚する、受け取る
perception;f;perception;知覚、とらえ方
sensation;f;sensation;感覚
impression;f;impression, printing;印象、印刷
apparence;f;appearance;外見
aspect;m;aspect, appearance;側面、外観
facteur;m;factor, postman;要因、郵便配達員
contrainte;f;constraint;制約
excuse;f;excuse, apology;言い訳、謝罪
habitation;f;dwelling;住居
habitat;m;habitat, housing;生息地、住環境
colonie;f;colony;植民地、（動物の）群れ
colonisation;f;colonisation;植民地化
extrait;m;extract;抜粋、エキス
équivalent;a;equivalent;同等の
double;a;double;二重の、2倍の
carré;a;square;正方形の、平方
rond;a;round;丸い
cercle;m;circle;円、集まり
couche;f;layer, nappy;層、おむつ
rythme;m;rhythm, pace;リズム、速さ
horizon;m;horizon;地平線、展望
unité;f;unit, unity;単位、統一
ampleur;f;extent, scale;規模
pandémie;f;pandemic;世界的大流行
pénurie;f;shortage;不足
statut;m;status;地位、身分
rang;m;rank, row;順位、列
classement;m;ranking;順位、分類
sélection;f;selection;選抜、選択
candidature;f;application, candidacy;応募、立候補
participant;M;participant;参加者
organisateur;m;organiser;主催者;organisatrice
partisan;M;supporter;支持者
visuel;a;visual;視覚の
moral;a;moral;道徳の、精神的な
éthique;a;ethical, (l’) ethics;倫理的な／倫理
bien;m;good, property;善、財産、（複数で）商品
présent;a;present;現在の、出席している
fin;a;fine, thin;細かい、薄い、繊細な
note;f;note, mark, bill;メモ、点数、音符、勘定書
attente;f;wait, expectation;待つこと、期待
vision;f;vision, view;見方、視力
concentration;f;concentration;集中、濃度
établissement;m;establishment, institution;施設、設立
chasse;f;hunting;狩り
charge;f;load, responsibility, (pl.) expenses;負担、責任、（複数で）諸経費
collection;f;collection;収集品、コレクション
parc;m;park;公園
lunette;f;(lunettes) glasses;（複数で）めがね
proximité;f;proximity;近さ
externe;a;external;外部の
interne;a;internal;内部の
préfet;m;prefect;知事（国の任命）;préfète
gouvernance;f;governance;統治、運営
marketing;m;marketing;販売戦略
mobilité;f;mobility;移動のしやすさ
télétravail;m;remote work;在宅勤務
kilomètre-heure;m;km/h;時速
km;m;km;キロメートル
manga;m;manga;漫画
panda;m;panda;パンダ
cacao;m;cocoa;カカオ
détroit;m;strait;海峡
affiliation;f;affiliation;所属
contaminant;m;contaminant;汚染物質
cryptomonnaie;f;cryptocurrency;暗号資産
soeur;f;sister;姉妹（sœur の別表記）
oeuvre;f;work (of art);作品（œuvre の別表記）
coeur;m;heart;心、心臓（cœur の別表記）
abandonner;v;abandon, give up;捨てる、あきらめる
accélérer;v;accelerate, speed up;加速する
accentuer;v;accentuate, intensify;強める、際立たせる
accepter;v;accept;受け入れる
accompagner;v;accompany;同行する、伴う
accorder;v;grant, give;与える、認める
accroître;v;increase;増大させる
accueillir;v;welcome, host;迎える、受け入れる
accuser;v;accuse;非難する、告発する
acheter;v;buy;買う
adopter;v;adopt, pass;採用する、可決する
adresser;v;address, send;向ける、送る
affaiblir;v;weaken;弱める
afficher;v;display, post;掲示する、表示する
affirmer;v;assert, claim, state;断言する、主張する
affronter;v;face, confront;立ち向かう
agir;v;act (il s’agit de = it is about);行動する（il s’agit de = 〜の問題である）
aider;v;help;助ける
aimer;v;like, love;好きである、愛する
ajouter;v;add;付け加える
améliorer;v;improve;改善する
annoncer;v;announce;発表する
annuler;v;cancel;取り消す
apparaître;v;appear;現れる
appartenir;v;belong;属する
appeler;v;call;呼ぶ、電話する
apporter;v;bring, provide;持ってくる、もたらす
apprendre;v;learn, teach;学ぶ、知る、教える
approuver;v;approve;承認する
appuyer;v;press, support;押す、支持する
arrêter;v;stop, arrest;止める、逮捕する
arriver;v;arrive, happen;着く、起こる
assurer;v;assure, ensure, insure;保証する、確保する
attaquer;v;attack;攻撃する
atteindre;v;reach, achieve;達する、届く
attendre;v;wait for, expect;待つ、予期する
attirer;v;attract;引きつける
augmenter;v;increase;増やす、増える
autoriser;v;authorise, allow;許可する
avancer;v;advance, put forward;進む、進める、主張する
avertir;v;warn, inform;警告する、知らせる
baisser;v;lower, fall;下げる、下がる
battre;v;beat;打つ、打ち負かす（se battre = 戦う）
blesser;v;injure, hurt;傷つける
bloquer;v;block;妨げる、封鎖する
boire;v;drink;飲む
brûler;v;burn;燃やす、燃える
cacher;v;hide;隠す
casser;v;break;壊す
causer;v;cause, chat;引き起こす、おしゃべりする
célébrer;v;celebrate;祝う
cesser;v;stop, cease;やめる
changer;v;change;変える、変わる
chanter;v;sing;歌う
chercher;v;look for, seek;探す、〜しようとする
choisir;v;choose;選ぶ
combattre;v;fight, combat;戦う
commencer;v;begin;始める、始まる
commettre;v;commit;犯す
comparer;v;compare;比較する
comprendre;v;understand, include;理解する、含む
compter;v;count, intend;数える、〜するつもりである
conclure;v;conclude;結論する、締結する
condamner;v;condemn, sentence;有罪にする、非難する
conduire;v;drive, lead;運転する、導く
confirmer;v;confirm;確認する、裏づける
connaître;v;know, experience;知っている、経験する
considérer;v;consider;みなす、考慮する
constituer;v;constitute;構成する
construire;v;build;建てる
contenir;v;contain, hold back;含む、抑える
continuer;v;continue;続ける、続く
convaincre;v;convince;納得させる
courir;v;run;走る
coûter;v;cost;値段が〜である
craindre;v;fear;恐れる
créer;v;create;作り出す、創設する
critiquer;v;criticise;批判する
découvrir;v;discover;発見する
décider;v;decide;決める
déclarer;v;declare, state;宣言する、述べる
déclencher;v;trigger;引き起こす、始動させる
défendre;v;defend, forbid;守る、禁じる
demeurer;v;remain, live;〜のままである、住む
dénoncer;v;denounce;非難する、告発する
dépasser;v;exceed, overtake;超える、追い越す
dépendre;v;depend;〜次第である、依存する
dépenser;v;spend;(お金を)使う
déployer;v;deploy;展開する、配備する
descendre;v;go down, get off;降りる、下がる
détenir;v;hold, detain;保有する、拘束する
déterminer;v;determine;決定する、特定する
détruire;v;destroy;破壊する
développer;v;develop;発展させる、開発する
diffuser;v;broadcast, spread;放送する、広める
diminuer;v;decrease;減らす、減る
diriger;v;lead, direct;率いる、指揮する
discuter;v;discuss;議論する
disparaître;v;disappear;消える、亡くなる
disposer;v;have (at one’s disposal), arrange;自由に使える（disposer de）、配置する
dormir;v;sleep;眠る
durer;v;last;続く
échapper;v;escape;逃れる
écouter;v;listen to;聞く
écrire;v;write;書く
effectuer;v;carry out;実施する、行う
élire;v;elect;選出する
emmener;v;take (someone somewhere);連れて行く
empêcher;v;prevent;妨げる
employer;v;use, employ;使う、雇う
encadrer;v;supervise, regulate;監督する、規制する
engager;v;commit, hire, start;約束する、雇う、始める
enlever;v;remove, kidnap;取り除く、誘拐する
entendre;v;hear, intend;聞こえる、〜するつもりである
entraîner;v;lead to, train;引き起こす、訓練する
entrer;v;enter;入る
envahir;v;invade;侵略する
envisager;v;consider, envisage;検討する、見込む
envoyer;v;send;送る
espérer;v;hope;期待する、望む
essayer;v;try;試みる
estimer;v;estimate, consider;見積もる、〜と考える
établir;v;establish;設立する、確立する
étendre;v;extend, spread;広げる
étudier;v;study;研究する、勉強する
éviter;v;avoid;避ける
évoluer;v;evolve;進展する、変化する
évoquer;v;mention, evoke;言及する、思い起こさせる
exiger;v;demand, require;要求する
exister;v;exist;存在する
expliquer;v;explain;説明する
exploser;v;explode;爆発する
exprimer;v;express;表す、述べる
fabriquer;v;manufacture;製造する
fermer;v;close;閉める、閉まる
finir;v;finish;終える、終わる
fixer;v;fix, set;定める、固定する
former;v;form, train;形作る、養成する
fournir;v;supply, provide;供給する、提供する
frapper;v;hit, strike;打つ、襲う
fuir;v;flee, leak;逃げる、漏れる
gagner;v;win, earn;勝つ、稼ぐ
garantir;v;guarantee;保証する
garder;v;keep;保つ、守る
gérer;v;manage;管理する
grandir;v;grow (up);成長する、大きくなる
habiter;v;live (in);住む
identifier;v;identify;特定する、識別する
ignorer;v;not know, ignore;知らない、無視する
imaginer;v;imagine;想像する
imposer;v;impose;課す、強いる
indiquer;v;indicate, state;示す、述べる
informer;v;inform;知らせる
inquiéter;v;worry;心配させる
installer;v;install, settle;設置する
interdire;v;forbid, ban;禁止する
intéresser;v;interest;興味を引く
interpeller;v;question, arrest;呼び止める、拘束する
interroger;v;question, interview;質問する、尋問する
intervenir;v;intervene, speak;介入する、発言する
investir;v;invest;投資する
inviter;v;invite;招待する
jeter;v;throw (away);投げる、捨てる
joindre;v;join, reach;つなぐ、連絡をとる
jouer;v;play;遊ぶ、演じる
juger;v;judge;裁く、判断する
justifier;v;justify;正当化する
lancer;v;launch, throw;始める、投げる
lever;v;raise, lift;上げる（se lever = 起きる）
libérer;v;free, release;解放する
lier;v;link, bind;結びつける
lire;v;read;読む
lutter;v;fight, struggle;闘う
maintenir;v;maintain;維持する
manger;v;eat;食べる
manquer;v;miss, lack;足りない、逃す
marcher;v;walk, work (function);歩く、うまくいく
marquer;v;mark, score;印をつける、得点する
menacer;v;threaten;脅す、おびやかす
mener;v;lead, carry out;率いる、行う
mériter;v;deserve;〜に値する
mobiliser;v;mobilise;動員する
modifier;v;modify;変更する
monter;v;go up, climb;上がる、登る、乗る
montrer;v;show;見せる、示す
mourir;v;die;死ぬ
multiplier;v;multiply, increase;増やす、何度も行う
naître;v;be born;生まれる
négocier;v;negotiate;交渉する
nommer;v;name, appoint;名づける、任命する
obliger;v;oblige, force;義務づける
obtenir;v;obtain, get;得る
occuper;v;occupy;占める、占領する
offrir;v;offer, give;贈る、提供する
opposer;v;oppose;対立させる（s’opposer à = 反対する）
organiser;v;organise;企画する、組織する
oublier;v;forget;忘れる
ouvrir;v;open;開ける、開く
paraître;v;seem, be published;〜に見える、出版される
participer;v;take part;参加する
partir;v;leave;出発する（à partir de = 〜から）
payer;v;pay;支払う
perdre;v;lose;失う、負ける
permettre;v;allow, enable;許す、可能にする
peser;v;weigh;重さがある、重くのしかかる
placer;v;place;置く
plaire;v;please;気に入る
pleurer;v;cry;泣く
poser;v;put, ask (a question);置く、(質問を)する
posséder;v;own, possess;所有する
poursuivre;v;pursue, continue, prosecute;続ける、追う、訴追する
pousser;v;push, grow;押す、促す、育つ
préciser;v;specify, clarify;明確に述べる
préférer;v;prefer;〜の方を好む
préparer;v;prepare;準備する
présenter;v;present, introduce;紹介する、提示する
prévenir;v;warn, prevent;警告する、予防する
prévoir;v;plan, foresee;予定する、予想する
produire;v;produce;生産する、引き起こす
profiter;v;take advantage, enjoy;利用する、楽しむ
promettre;v;promise;約束する
prononcer;v;pronounce, deliver (a speech);発音する、(演説を)行う
proposer;v;propose, offer;提案する
protéger;v;protect;守る
prouver;v;prove;証明する
provoquer;v;cause, provoke;引き起こす、挑発する
publier;v;publish;発表する、出版する
qualifier;v;describe (as), qualify;〜と形容する、資格を与える
quitter;v;leave;離れる、去る
raconter;v;tell (a story);語る
rappeler;v;remind, call back;思い出させる、かけ直す
ravager;v;devastate;荒廃させる
réagir;v;react;反応する
réaliser;v;carry out, realise;実現する、行う
recevoir;v;receive;受け取る、迎える
réclamer;v;demand;要求する
reconnaître;v;recognise, admit;認める、見分ける
récupérer;v;recover, get back;取り戻す、回復する
réduire;v;reduce;減らす
refuser;v;refuse;拒む
regarder;v;look at, watch;見る
regretter;v;regret;後悔する、残念に思う
rejeter;v;reject;拒絶する
rejoindre;v;join, meet up with, get to;合流する、〜へ行く
relancer;v;revive, relaunch;再開する、活性化する
relever;v;raise, note, pick up;引き上げる、指摘する
remettre;v;put back, hand over;戻す、手渡す
remonter;v;go back up, date back;再び上がる、さかのぼる
remplacer;v;replace;取り替える、代わる
remporter;v;win;勝ち取る
rencontrer;v;meet;出会う、会う
rendre;v;give back, make (+ adj);返す、〜にする（se rendre à = 〜へ行く）
renforcer;v;strengthen;強化する
rentrer;v;go home, return;帰宅する、戻る
renverser;v;overthrow, knock over;打倒する、ひっくり返す
réparer;v;repair;修理する
répondre;v;answer;答える
représenter;v;represent;表す、代表する
reprendre;v;resume, take back;再開する、取り戻す
respecter;v;respect;尊重する、守る
ressembler;v;resemble;似ている
retirer;v;withdraw, remove;引き出す、撤回する
retourner;v;return, turn over;戻る、裏返す
retrouver;v;find again, meet;再び見つける、再会する
réussir;v;succeed;成功する
réveiller;v;wake (up);起こす
révéler;v;reveal;明らかにする
revenir;v;come back;戻ってくる
rêver;v;dream;夢を見る
rire;v;laugh;笑う
risquer;v;risk, be likely to;〜するおそれがある
sauver;v;save;救う
sembler;v;seem;〜のように見える
sentir;v;feel, smell;感じる、においがする
séparer;v;separate;分ける
servir;v;serve, be used;仕える、役に立つ
signer;v;sign;署名する
signifier;v;mean;意味する
situer;v;locate, situate;位置づける
sortir;v;go out, release;外へ出る、発売する
souffrir;v;suffer;苦しむ
souhaiter;v;wish;願う
souligner;v;stress, underline;強調する
soupçonner;v;suspect;疑う
soutenir;v;support, maintain;支える、支持する、主張する
soumettre;v;submit, subject;提出する、従わせる
subir;v;undergo, suffer;受ける、こうむる
suffire;v;be enough;十分である
suivre;v;follow;従う、続く、追う
supprimer;v;remove, abolish;廃止する、削除する
surprendre;v;surprise;驚かせる
survivre;v;survive;生き延びる
suspendre;v;suspend;中断する、つるす
taire;v;keep quiet about;言わずにおく（se taire = 黙る）
tendre;v;stretch, tend;伸ばす（tendre à = 〜する傾向がある）
terminer;v;finish;終える
tirer;v;pull, shoot;引く、撃つ
tomber;v;fall;落ちる、倒れる
toucher;v;touch, affect;触れる、影響を与える
tourner;v;turn, shoot (a film);回る、撮影する
traiter;v;treat, deal with;扱う、治療する
transformer;v;transform;変える
travailler;v;work;働く
traverser;v;cross, go through;横切る
tuer;v;kill;殺す
utiliser;v;use;使う
valoir;v;be worth;値する
vendre;v;sell;売る
vérifier;v;check, verify;確認する
viser;v;aim (at), target;狙う、目的とする
visiter;v;visit;訪れる
vivre;v;live;生きる、暮らす
voler;v;fly, steal;飛ぶ、盗む
voter;v;vote;投票する
France;N;France;フランス
Paris;N;Paris;パリ
Europe;N;Europe;ヨーロッパ
États-Unis;N;United States;アメリカ合衆国
Royaume-Uni;N;United Kingdom;イギリス
Angleterre;N;England;イングランド
Allemagne;N;Germany;ドイツ
Italie;N;Italy;イタリア
Espagne;N;Spain;スペイン
Belgique;N;Belgium;ベルギー
Bruxelles;N;Brussels;ブリュッセル
Suisse;N;Switzerland;スイス
Genève;N;Geneva;ジュネーブ
Russie;N;Russia;ロシア
Moscou;N;Moscow;モスクワ
Ukraine;N;Ukraine;ウクライナ
Kiev;N;Kyiv;キーウ
Pologne;N;Poland;ポーランド
Grèce;N;Greece;ギリシャ
Turquie;N;Turkey;トルコ
Chine;N;China;中国
Pékin;N;Beijing;北京
Japon;N;Japan;日本
Corée;N;Korea;朝鮮、韓国
Inde;N;India;インド
Israël;N;Israel;イスラエル
Gaza;N;Gaza;ガザ
Palestine;N;Palestine;パレスチナ
Liban;N;Lebanon;レバノン
Syrie;N;Syria;シリア
Iran;N;Iran;イラン
Irak;N;Iraq;イラク
Égypte;N;Egypt;エジプト
Algérie;N;Algeria;アルジェリア
Maroc;N;Morocco;モロッコ
Tunisie;N;Tunisia;チュニジア
Sénégal;N;Senegal;セネガル
Afrique;N;Africa;アフリカ
Asie;N;Asia;アジア
Amérique;N;America;アメリカ
Canada;N;Canada;カナダ
Québec;N;Quebec;ケベック
Mexique;N;Mexico;メキシコ
Brésil;N;Brazil;ブラジル
Argentine;N;Argentina;アルゼンチン
Malouines;N;Falkland Islands;フォークランド諸島
Cuba;N;Cuba;キューバ
Venezuela;N;Venezuela;ベネズエラ
Londres;N;London;ロンドン
Lyon;N;Lyon;リヨン
Marseille;N;Marseille;マルセイユ
Méditerranée;N;Mediterranean;地中海
Atlantique;N;Atlantic;大西洋
Élysée;N;Élysée (French presidency);エリゼ宮（仏大統領府）
ONU;N;UN;国連
OTAN;N;NATO;NATO（北大西洋条約機構）
UE;N;EU;EU（欧州連合）
ONG;N;NGO;NGO（非政府組織）
monsieur;m;Mr., sir, gentleman;〜氏、男の人、（呼びかけ）;messieurs
madame;f;Mrs., madam;〜夫人、（女性への呼びかけ）;mesdames
maître;m;master, teacher, owner;主人、先生、（弁護士などの敬称）
maîtresse;f;mistress, teacher, lover;女主人、女の先生、愛人
maman;f;mum, mom;ママ、お母さん
papa;m;dad;パパ、お父さん
oncle;m;uncle;おじ
tante;f;aunt;おば
neveu;m;nephew;おい;neveux
nièce;f;niece;めい
cousin;M;cousin;いとこ
grand-mère;f;grandmother;祖母;grands-mères grand-mères
grand-père;m;grandfather;祖父;grands-pères
belle-mère;f;mother-in-law, stepmother;義理の母、継母;belles-mères
beau-père;m;father-in-law, stepfather;義理の父、継父;beaux-pères
belle-sœur;f;sister-in-law;義理の姉妹;belles-sœurs
beau-frère;m;brother-in-law;義理の兄弟;beaux-frères
beaux-parents;m;parents-in-law;義理の両親
petite-fille;f;granddaughter;孫娘;petites-filles
petit-fils;m;grandson;孫息子;petits-fils
parrain;m;godfather, sponsor;名付け親、後援者
copain;m;friend, boyfriend;友だち、彼氏;copains
copine;f;friend, girlfriend;友だち、彼女
mec;m;guy, bloke;男、やつ（くだけた言い方）
pote;m;mate, buddy;仲間、友だち（くだけた言い方）
camarade;m;friend, comrade;仲間、級友
compagnon;m;partner, companion;パートナー、連れ
boulot;m;job, work;仕事（くだけた言い方）
appart;m;flat, apartment;アパート（くだけた言い方）
prof;m;teacher;先生（くだけた言い方）
psy;m;shrink, therapist;精神科医、心理カウンセラー（くだけた言い方）
con;a;stupid, idiot;ばかな、ばか（乱暴な言い方）;conne conne cons connes
marre;b;(en avoir marre) be fed up;（en avoir marre で）うんざりする
ex;m;ex, former partner;元恋人、元夫・元妻
dame;f;lady, woman;婦人、女の人
demoiselle;f;young lady;若い女性、お嬢さん
bonhomme;m;fellow, man;男、おじさん
paysan;M;peasant, farmer;農民;paysanne paysannes
bourgeois;M;middle-class person;中産階級の人、市民
marchand;M;merchant, shopkeeper;商人
vendeur;m;salesperson, seller;店員、売り手;vendeuse vendeuses
notaire;m;notary;公証人
curé;m;parish priest;（村の）司祭
abbé;m;priest, abbot;神父、修道院長
prieur;m;prior (of a monastery);修道院長
cocher;m;coachman;御者
valet;m;manservant, farmhand;召使い、下男
domestique;m;servant;使用人
nourrice;f;wet nurse, childminder;乳母、子守
concierge;m;caretaker, concierge;管理人、門番
jardinier;M;gardener;庭師
bijoutier;M;jeweller;宝石商
docteur;m;doctor;医者、博士
infirmier;M;nurse;看護師
officier;m;officer;将校、士官
capitaine;m;captain;船長、大尉
colonel;m;colonel;大佐
lieutenant;m;lieutenant;中尉
commandant;m;commander, major;司令官、少佐
brigadier;m;corporal, sergeant;（騎兵の）伍長、班長
prisonnier;M;prisoner;捕虜、囚人
voyageur;m;traveller, passenger;旅行者、乗客;voyageuse voyageuses
conducteur;m;driver;運転手;conductrice conductrices
bête;f;animal, beast;動物、獣
bête;a;stupid, silly;ばかな
loup;m;wolf;狼
chèvre;f;goat;ヤギ
mule;f;mule;ラバ
âne;m;donkey;ロバ
cheval;m;horse;馬
cochon;m;pig;豚
veau;m;calf, veal;子牛、子牛の肉
lapin;m;rabbit;ウサギ
canard;m;duck;カモ、アヒル
queue;f;tail, queue;しっぽ、行列
gueule;f;mouth (of an animal), face;（動物の）口、（くだけて）顔
aile;f;wing;翼、羽
cheveu;m;hair;髪の毛;cheveux
dent;f;tooth;歯
lèvre;f;lip;唇
cou;m;neck;首
gorge;f;throat;のど
épaule;f;shoulder;肩
poitrine;f;chest, breast;胸
ventre;m;belly, stomach;腹
estomac;m;stomach;胃
genou;m;knee;ひざ;genoux
jambe;f;leg;脚
ongle;m;nail (finger, toe);爪
barbe;f;beard;ひげ
crâne;m;skull;頭蓋骨
cervelle;f;brain(s);脳みそ
chair;f;flesh;肉、肌
os;m;bone;骨
front;m;forehead, front;額、戦線
larme;f;tear;涙
sueur;f;sweat;汗
souffle;m;breath, blast;息、ひと吹き
âme;f;soul;魂
cri;m;cry, shout;叫び声
sourire;m;smile;微笑み
sourire;v;smile;微笑む
baiser;m;kiss;キス
frisson;m;shiver;身震い
sursaut;m;start, jump;（驚いて）びくっとすること
épouvante;f;terror;激しい恐怖
terreur;f;terror;恐怖
angoisse;f;anguish, anxiety;不安、苦悩
désespoir;m;despair;絶望
chagrin;m;sorrow;悲しみ
honte;f;shame;恥
fureur;f;fury;激しい怒り
stupeur;f;astonishment;茫然、驚き
étonnement;m;surprise;驚き
pitié;f;pity;哀れみ
folie;f;madness;狂気
passion;f;passion;情熱
courage;m;courage;勇気
honneur;m;honour;名誉
malheur;m;misfortune;不幸
misère;f;poverty, misery;貧困、悲惨
beauté;f;beauty;美しさ
gaieté;f;cheerfulness;陽気さ
fatigue;f;tiredness;疲れ
faim;f;hunger;空腹
soif;f;thirst;のどの渇き
hasard;m;chance;偶然
aventure;f;adventure, affair;冒険、出来事
mystère;m;mystery;謎
miracle;m;miracle;奇跡
secret;m;secret;秘密
secret;a;secret;秘密の;secrète secrets secrètes
allure;f;look, pace;様子、速さ
ombre;f;shadow, shade;影、日陰
lueur;f;glimmer;かすかな光
fumée;f;smoke;煙
poussière;f;dust;ほこり
vapeur;f;steam;蒸気
flamme;f;flame;炎
nuage;m;cloud;雲
herbe;f;grass;草
rivière;f;river;川
plaine;f;plain;平野
rive;f;bank, shore;岸
plage;f;beach;浜辺
blé;m;wheat;小麦
paille;f;straw;わら
vigne;f;vine, vineyard;ブドウの木、ブドウ畑
moulin;m;mill;風車、水車、製粉所
écurie;f;stable;馬小屋
couvent;m;convent;修道院
cimetière;m;cemetery;墓地
pont;m;bridge, deck;橋、甲板
boutique;f;shop;店
salon;m;living room, lounge;客間、居間
logis;m;home, dwelling;住まい
coin;m;corner;隅、角
cheminée;f;fireplace, chimney;暖炉、煙突
fauteuil;m;armchair;ひじ掛け椅子
canapé;m;sofa;ソファー
chaise;f;chair;いす
matelas;m;mattress;マットレス
meuble;m;piece of furniture;家具
placard;m;cupboard;戸棚
rideau;m;curtain;カーテン;rideaux
panier;m;basket;かご
douche;f;shower;シャワー
bain;m;bath;風呂
toilette;f;washing, outfit;身支度、装い
toilettes;f;toilet, lavatory;トイレ
vaisselle;f;dishes;食器（faire la vaisselle = 皿洗いをする）
linge;m;laundry, linen;洗濯物、布類
congélateur;m;freezer;冷凍庫
poche;f;pocket;ポケット
portefeuille;m;wallet;財布
mouchoir;m;handkerchief;ハンカチ
chapeau;m;hat;帽子;chapeaux
chemise;f;shirt;シャツ
pantalon;m;trousers;ズボン
veste;f;jacket;上着
pull;m;jumper, sweater;セーター
culotte;f;knickers, breeches;パンツ、（昔の）半ズボン
soie;f;silk;絹
bijou;m;jewel;宝石、アクセサリー;bijoux
collier;m;necklace, collar;首飾り、首輪
canne;f;cane, stick;杖
clef;f;key;鍵
couteau;m;knife;ナイフ;couteaux
corde;f;rope;縄
ficelle;f;string;ひも
filet;m;net, fillet;網、切り身
fusil;m;rifle;銃
pistolet;m;pistol;ピストル
canon;m;cannon;大砲
casque;m;helmet;ヘルメット、かぶと
tambour;m;drum;太鼓
cloche;f;bell;鐘
croix;f;cross;十字架
cercueil;m;coffin;棺
cadavre;m;corpse;死体
paquet;m;package, packet;包み、箱
colis;m;parcel;小包
tas;m;pile, heap;山積み
goutte;f;drop;しずく
morceau;m;piece;一切れ、かけら;morceaux
soupe;f;soup;スープ
tarte;f;tart, pie;タルト
dîner;m;dinner;夕食
déjeuner;m;lunch;昼食
déjeuner;v;have lunch;昼食をとる
dîner;v;have dinner;夕食をとる
pêche;f;fishing;釣り、漁業
pêche;f;peach;桃
bal;m;ball (dance);舞踏会
noce;f;wedding;結婚式、婚礼
divorce;m;divorce;離婚
sou;m;sou (old coin), penny;（昔の）小銭、お金
franc;m;franc;フラン（昔の通貨）
franc;a;frank;率直な;franche francs franches
lieue;f;league (about 4 km);（昔の距離の単位）約4キロ
moto;f;motorbike;バイク
retard;m;delay, lateness;遅れ、遅刻
trajet;m;journey;道のり
ordonnance;f;prescription, order;処方箋、命令
grippe;f;flu;インフルエンザ
toux;f;cough;せき
stage;m;internship, training;研修、インターン
intérim;m;temping, interim;派遣の仕事、代理期間
caisse;f;checkout, box, fund;レジ、箱、金庫
malaise;m;unease, fainting;気まずさ、めまい
mienne;r;mine;私のもの
mien;r;mine;私のもの;miens miennes
moi-même;r;myself;私自身
fou;a;mad, crazy;気の狂った、ばかげた;folle fol fous folles
joli;a;pretty;きれいな、かわいい
terrible;a;terrible;恐ろしい、ひどい
horrible;a;horrible;ひどく恐ろしい
épouvantable;a;dreadful;ぞっとするような
affreux;a;awful;ひどい、醜い;affreuse affreuses
atroce;a;atrocious;残酷な、ひどい
étrange;a;strange;奇妙な
singulier;a;singular, odd;奇妙な、独特の;singulière singuliers singulières
mystérieux;a;mysterious;謎めいた;mystérieuse mystérieuses
malheureux;a;unhappy, unfortunate;不幸な、かわいそうな;malheureuse malheureuses
misérable;a;miserable, wretched;みじめな
joyeux;a;joyful;陽気な;joyeuse joyeuses
honteux;a;ashamed, shameful;恥ずかしい;honteuse honteuses
furieux;a;furious;激怒した;furieuse furieuses
amoureux;a;in love;恋をしている;amoureuse amoureuses
jaloux;a;jealous;嫉妬深い;jalouse jalouses
content;a;pleased, happy;満足した、うれしい
inquiet;a;worried;心配な;inquiète inquiets inquiètes
tranquille;a;quiet, calm;静かな、落ち着いた
immobile;a;motionless;動かない
maigre;a;thin;やせた
pâle;a;pale;青白い
blond;a;blond;金髪の
sale;a;dirty;汚い
sombre;a;dark, gloomy;暗い
morne;a;dreary;陰気な
brave;a;brave, good;勇敢な、善良な
honnête;a;honest;正直な
malin;a;clever, sly;抜け目のない;maligne malins malignes
drôle;a;funny;面白い、変な
chic;a;stylish, nice;しゃれた、親切な
parfait;a;perfect;完璧な
magnifique;a;magnificent;素晴らしい
pareil;a;similar, such;同じような、そのような;pareille pareils pareilles
moindre;a;least, lesser;より少ない、（le moindre で）最も小さい
ému;a;moved, touched;感動した
éperdu;a;frantic, distraught;取り乱した
effaré;a;alarmed, bewildered;うろたえた
assis;a;sitting;座っている;assise assises
gênant;a;embarrassing, awkward;気まずい、迷惑な
détestable;a;detestable;嫌な、最悪の
soudain;b;suddenly;突然
brusquement;b;abruptly;急に
aussitôt;b;immediately;すぐに
lentement;b;slowly;ゆっくり
doucement;b;gently, slowly;そっと、ゆっくり
vivement;b;briskly, strongly;素早く、強く
tranquillement;b;quietly, calmly;静かに、落ち着いて
éperdument;b;madly;夢中で
follement;b;madly;ひどく、熱狂的に
parfaitement;b;perfectly;完全に
absolument;b;absolutely;絶対に
certainement;b;certainly;きっと
certes;b;certainly, admittedly;確かに
évidemment;b;obviously;もちろん
apparemment;b;apparently;どうやら
sérieusement;b;seriously;真剣に
constamment;b;constantly;絶えず
guère;b;(ne…) hardly;ほとんど〜ない
sinon;b;otherwise;そうでなければ
quelquefois;b;sometimes;時々
tantôt;b;sometimes… sometimes;あるときは〜またあるときは
dedans;b;inside;中に
là-bas;b;over there;あそこに
là-haut;b;up there;あの上に
au-dessus;b;above;上に
par-dessus;b;over;〜の上を越えて
bonjour;m;hello, good morning;こんにちは
midi;m;noon;正午
minuit;m;midnight;真夜中
quarante;d;forty;40
cinquante;d;fifty;50
soixante;d;sixty;60
dix-huit;d;eighteen;18
camp;m;camp, side;収容所、陣営
pilote;m;pilot, driver;操縦士、（レースの）運転手
paquebot;m;liner;（大型の）客船
sous-marin;m;submarine;潜水艦;sous-marins
équipage;m;crew;乗組員
obus;m;shell (artillery);砲弾
tranchée;f;trench;塹壕
trône;m;throne;王座
souverain;m;sovereign;君主
héritier;M;heir;相続人、後継者
savant;m;scholar, scientist;学者
témoignage;m;testimony, account;証言、体験談
enquêteur;m;investigator;捜査官;enquêtrice
foule;f;crowd;群衆
loterie;f;lottery;宝くじ
poison;m;poison;毒
aventurier;M;adventurer;冒険家
crier;v;shout, cry out;叫ぶ
écrier;v;(s’écrier) exclaim;（s’écrier で）叫ぶ
apercevoir;v;notice, catch sight of;見かける、気づく
balbutier;v;stammer;口ごもる
murmurer;v;murmur;つぶやく
hurler;v;scream, howl;わめく、吠える
songer;v;think, dream;考える、思いにふける
saisir;v;seize, grasp;つかむ
embrasser;v;kiss;キスする、抱きしめる
trembler;v;tremble;震える
remuer;v;move, stir;動かす、かき混ぜる
sonner;v;ring;鳴る、鳴らす
chasser;v;hunt, drive away;狩る、追い払う
coucher;v;put to bed, sleep;寝かせる、寝る
couper;v;cut;切る
laver;v;wash;洗う
bouger;v;move;動く
vomir;v;throw up;吐く
avouer;v;confess, admit;白状する、認める
confier;v;entrust, confide;任せる、打ち明ける
insister;v;insist;強く言う、しつこくする
assister;v;attend, help;出席する、助ける
enfuir;v;(s’enfuir) run away;（s’enfuir で）逃げる
troubler;v;disturb;乱す、動揺させる
interrompre;v;interrupt;中断する
effondrer;v;(s’effondrer) collapse;（s’effondrer で）崩れる
plonger;v;dive, plunge;飛び込む、沈める
surveiller;v;watch over;見張る
coller;v;stick, glue;貼る
exclamer;v;(s’exclamer) exclaim;（s’exclamer で）叫ぶ
avoir lieu;x;take place;行われる、起こる
avoir l'air;x;look, seem;〜のように見える
avoir besoin de;x;need;〜を必要とする
avoir envie de;x;want, feel like;〜したい、〜が欲しい
avoir raison;x;be right;正しい、言うとおりである
avoir tort;x;be wrong;間違っている
avoir peur de;x;be afraid of;〜を怖がる
avoir du mal à;x;have trouble (doing something);〜するのに苦労する
avoir beau;x;however much one (does something);いくら〜しても（うまくいかない）
avoir hâte de;x;be eager to, look forward to;早く〜したいと思う
avoir l'habitude de;x;be used to, usually do;〜する習慣がある、〜に慣れている
avoir l'intention de;x;intend to;〜するつもりである
avoir le droit de;x;have the right to, be allowed to;〜する権利がある、〜してよい
avoir affaire à;x;have to deal with;〜を相手にする
avoir recours à;x;resort to, make use of;〜に頼る、〜という手段をとる
avoir tendance à;x;tend to;〜する傾向がある
avoir faim;x;be hungry;おなかがすいている
avoir soif;x;be thirsty;のどが渇いている
avoir honte de;x;be ashamed of;〜を恥ずかしく思う
être en train de;x;be (doing something) right now;〜している最中である
en train de;x;in the middle of (doing something);〜している最中の
être au courant de;x;know about, be aware of;〜を知っている
être d'accord;x;agree;賛成である、同じ意見である
être à l'origine de;x;be the cause of, be behind;〜のもとになっている、〜の原因である
être sur le point de;x;be about to;今にも〜しようとしている
faire partie de;x;be part of, belong to;〜の一部である、〜に属する
faire face à;x;face, cope with;〜に直面する、〜に立ち向かう
faire l'objet de;x;be the subject of;〜の対象になる
faire preuve de;x;show, display (a quality);（性質や態度を）示す、発揮する
faire appel à;x;call on, turn to;〜に助けを求める、〜の力を借りる
faire appel;x;appeal (in court);控訴する
faire attention à;x;pay attention to, be careful of;〜に気をつける
faire semblant de;x;pretend to;〜するふりをする
faire état de;x;report, mention;〜を伝える、〜に言及する
faire en sorte que;x;make sure that;〜になるようにする
faire la une;x;make the front page;（新聞などの）一面で大きく扱われる
faire le point;x;take stock;状況を整理する
faire valoir;x;argue, assert;主張する、訴える
faire savoir;x;announce, let (someone) know;知らせる
faire confiance à;x;trust;〜を信頼する
faire défaut;x;be lacking;欠けている、足りない
faire peur à;x;frighten;〜を怖がらせる
faire la queue;x;stand in line;列に並ぶ
faire du mal à;x;hurt;〜を傷つける
mettre en place;x;set up, put in place;設ける、実施する
mettre en œuvre;x;implement, carry out;実行する、実施する
mettre fin à;x;put an end to;〜を終わらせる
mettre en cause;x;implicate, call into question;（人の）責任を問う、疑問を示す
remettre en cause;x;call into question, challenge;（決まったことを）問い直す、疑う
remettre en question;x;question, reconsider;問い直す、見直す
mettre en garde;x;warn;警告する、注意を呼びかける
mettre en avant;x;put forward, highlight;前面に出す、強調する
mettre en lumière;x;bring to light, highlight;明らかにする
mettre en valeur;x;show to advantage, make the most of;引き立てる、価値を生かす
mettre en scène;x;stage, direct, depict;演出する、（作品の中で）描く
mise en scène;x;staging, direction;演出
mise en place;x;setting up, introduction;設置、導入
mise en œuvre;x;implementation;実施
mettre à jour;x;update;更新する、最新の状態にする
mise à jour;x;update;更新
mettre au point;x;develop, perfect;開発する、完成させる
mettre l'accent sur;x;emphasize, stress;〜を強調する、〜に重点を置く
se mettre à;x;start, begin to;〜し始める
se mettre d'accord;x;come to an agreement;合意する
prendre en charge;x;take care of, cover the cost of;引き受ける、（費用を）負担する
prendre en compte;x;take into account;考慮に入れる
tenir compte de;x;take into account;〜を考慮する
prendre part à;x;take part in;〜に参加する
prendre soin de;x;take care of;〜の世話をする、〜を大切に扱う
prendre conscience de;x;become aware of, realize;〜に気づく、〜を自覚する
prendre feu;x;catch fire;火がつく、燃え出す
prendre la parole;x;speak, take the floor;発言する
prendre sa retraite;x;retire;（定年などで）引退する
prendre fin;x;come to an end;終わる
se rendre compte;x;realize, notice;気づく、分かる
rendre compte de;x;report on, give an account of;〜を報告する、〜を説明する
rendre hommage à;x;pay tribute to;〜をたたえる、〜を追悼する
rendre visite à;x;visit (a person);（人を）訪ねる
donner lieu à;x;give rise to, lead to;〜を引き起こす、〜につながる
donner naissance à;x;give birth to;〜を産む、〜を生み出す
jouer un rôle;x;play a role;役割を果たす
porter plainte;x;file a complaint, press charges;（警察などに）被害を訴える、告訴する
porter atteinte à;x;undermine, harm;〜を害する、〜を侵害する
porter sur;x;be about, concern;〜に関するものである
tirer parti de;x;take advantage of, make the most of;〜を活用する
entrer en vigueur;x;come into force, take effect;（法律などが）施行される
en vigueur;x;in force, in effect;（法律などが）いま効力をもつ
valoir la peine;x;be worth it;〜する価値がある
laisser tomber;x;drop, give up;落とす、あきらめる
tomber amoureux;x;fall in love;恋に落ちる
tomber malade;x;fall ill;病気になる
tomber en panne;x;break down;故障する
tomber dans les pommes;x;faint, pass out;気を失う
poser un lapin;x;stand (someone) up;待ち合わせをすっぽかす
en vouloir à;x;be angry with, hold it against;〜を恨む、〜に腹を立てる
en avoir assez de;x;be fed up with;〜にうんざりする
s'en aller;x;go away, leave;立ち去る
s'en sortir;x;get by, pull through;切り抜ける、何とかやっていく
se passer de;x;do without;〜なしで済ませる
se servir de;x;use;〜を使う
se moquer de;x;make fun of, not care about;〜をからかう、〜を気にしない
se souvenir de;x;remember;〜を覚えている、〜を思い出す
s'attendre à;x;expect;〜を予想する
s'occuper de;x;take care of, deal with;〜の世話をする、〜を担当する
s'agir de;x;be about, be a matter of (il s'agit de);〜のことである、〜が問題である（il s'agit de の形で使う）
il s'agit de;x;it is about, it is a matter of;〜のことである、〜が問題である
il y a;x;there is, there are (before a length of time: ago);〜がある、〜がいる（時間の前なら「〜前に」）
il faut;x;it is necessary to, one must;〜しなければならない、〜が必要である
il vaut mieux;x;it is better to;〜するほうがよい
il suffit de;x;it is enough to, just;〜するだけでよい
en raison de;x;because of, due to;〜のために、〜が理由で
à cause de;x;because of;〜のせいで
grâce à;x;thanks to;〜のおかげで
au lieu de;x;instead of;〜の代わりに、〜しないで
au cours de;x;during, in the course of;〜の間に
au sein de;x;within;〜の中で、〜の内部で
au bord de;x;at the edge of, on the brink of;〜のほとりに、〜する寸前で
au bout de;x;at the end of, after (a length of time);〜の端に、（時間が）〜たった後に
au fil de;x;over the course of, as (something) goes by;〜が進むにつれて
au fur et à mesure;x;as one goes along, gradually;進むにつれて、少しずつ
au moins;x;at least;少なくとも
au contraire;x;on the contrary;反対に、それどころか
au-delà de;x;beyond;〜を越えて
au sujet de;x;about, concerning;〜について
au profit de;x;for the benefit of, in favour of;〜のために、〜の利益になるように
au détriment de;x;at the expense of;〜を犠牲にして
au nom de;x;in the name of, on behalf of;〜の名において、〜を代表して
au large de;x;off the coast of;〜の沖に
à partir de;x;from, starting from;〜から（始めて）
à travers;x;through, across;〜を通して、〜を横切って
à peine;x;hardly, only just;ほとんど〜ない、かろうじて
à propos de;x;about;〜について
à l'aide de;x;with the help of, using;〜を使って
à la fois;x;at the same time, both;同時に、どちらも
à la suite de;x;following, as a result of;〜に続いて、〜の結果
à l'occasion de;x;on the occasion of;〜の機会に
à l'égard de;x;towards, with regard to;〜に対して
à l'issue de;x;at the end of;〜の終わりに
à l'étranger;x;abroad;外国で、外国に
à long terme;x;in the long term;長期的に
à court terme;x;in the short term;短期的に
à nouveau;x;again;再び
à tout prix;x;at all costs;どうしても、何としても
à condition de;x;provided that, on condition of;〜するという条件で
à force de;x;by dint of, from so much (doing something);何度も〜するうちに、〜のあまり
à mesure que;x;as (something happens);〜するにつれて
à savoir;x;namely;すなわち
d'abord;x;first, at first;まず、最初に
d'ailleurs;x;besides, in fact;それに、そもそも
d'après;x;according to;〜によれば
d'autant plus que;x;all the more so because;〜だからなおさら
d'une part;x;on the one hand;一方では
d'autre part;x;on the other hand, in addition;他方では、そのうえ
de plus en plus;x;more and more;ますます
de moins en moins;x;less and less;だんだん〜なくなる
de plus;x;moreover, more;そのうえ、さらに
de nouveau;x;again;再び
de toute façon;x;anyway, in any case;いずれにせよ
de temps en temps;x;from time to time;ときどき
de la part de;x;from, on the part of;〜からの、〜の側の
tout à fait;x;completely, exactly;まったく、そのとおり
tout à coup;x;suddenly;突然
tout de suite;x;right away;すぐに
tout d'abord;x;first of all;まず最初に
tout de même;x;all the same, still;それでも、やはり
tout le monde;x;everyone;みんな
tout au long de;x;throughout;〜の間ずっと
tout en;x;while (doing something);〜しながら
quand même;x;still, all the same;それでも、やはり
en effet;x;indeed, because;実際、というのも〜だから
en fait;x;actually, in fact;実は、実際には
en revanche;x;on the other hand;それに対して、反対に
par contre;x;on the other hand, however;それに対して、反対に
en outre;x;furthermore;そのうえ
en même temps;x;at the same time;同時に
en cours;x;in progress, current;進行中の
en cours de;x;in the process of, during;〜の途中の
en cas de;x;in case of, in the event of;〜の場合には
en tant que;x;as (in the role of);〜として
en dehors de;x;outside, apart from;〜の外で、〜以外に
en dépit de;x;despite;〜にもかかわらず
en matière de;x;in the area of, when it comes to;〜に関して
en moyenne;x;on average;平均して
en particulier;x;in particular;特に
en général;x;in general, usually;一般に、ふつう
en fonction de;x;depending on, according to;〜に応じて
en faveur de;x;in favour of;〜に賛成して、〜のために
en ligne;x;online;インターネットでの、オンラインの
en plein air;x;outdoors, open-air;屋外で、屋外の
en vertu de;x;under (a law), by virtue of;（法律など）に基づいて
en vue de;x;with a view to;〜を目指して
en ce qui concerne;x;as regards, concerning;〜に関しては
par rapport à;x;compared with, in relation to;〜と比べて、〜に対して
par exemple;x;for example;たとえば
par conséquent;x;therefore, as a result;したがって
par ailleurs;x;in addition, besides;そのうえ、また一方で
par hasard;x;by chance;偶然に
par la suite;x;later, afterwards;その後
peu à peu;x;little by little;少しずつ
bien sûr;x;of course;もちろん
bien que;x;although;〜だけれども
afin de;x;in order to;〜するために
ainsi que;x;as well as, and also;〜も、〜と同じように
alors que;x;while, whereas;〜なのに、〜しているときに
tandis que;x;while, whereas;〜する一方で
dès que;x;as soon as;〜するとすぐに
parce que;x;because;〜だから、なぜなら
c'est-à-dire;x;that is to say;つまり、すなわち
y compris;x;including;〜を含めて
n'importe qui;x;anyone;だれでも
n'importe quoi;x;anything, nonsense;何でも、でたらめ
n'importe quel;x;any;どんな〜でも
n'importe où;x;anywhere;どこでも
la plupart de;x;most of;〜の大部分
sans doute;x;probably;おそらく（「疑いなく」ではない）
sans cesse;x;constantly;絶えず
sans précédent;x;unprecedented;これまでに例のない
hors de question;x;out of the question;論外の、ありえない
coup de main;x;a helping hand;手助け
coup de foudre;x;love at first sight (literally: lightning strike);一目ぼれ（もとは「落雷」）
coup d'État;x;coup (overthrow of a government);クーデター
coup d'œil;x;glance;ちらっと見ること
coup d'envoi;x;kick-off, start;（試合や行事の）開始
arme blanche;x;bladed weapon;刀剣、刃物などの武器
arme à feu;x;firearm;銃などの火器
garde à vue;x;police custody;警察での身柄拘束
chiffre d'affaires;x;turnover, revenue;売上高
pomme de terre;x;potato;じゃがいも
chemin de fer;x;railway;鉄道
point de vue;x;point of view;見方、観点
`;
if (typeof module !== 'undefined') module.exports = { DICT_SRC };
