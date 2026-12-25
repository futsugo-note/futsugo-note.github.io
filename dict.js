/* 内蔵辞書（自作）。1行 = 見出し語;品詞;英語;日本語[;特別な変化形]
   品詞: d限定詞 p前置詞 c接続詞 r代名詞 b副詞 a形容詞 m男性名詞 f女性名詞 M人を表す名詞(女性形も作る) v動詞 N固有名詞 x表現
   上にある行ほど優先して表示する。変化形は lang.js が自動で作る。 */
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
blanc;a;white;白い;blanche blanches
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
`;
if (typeof module !== 'undefined') module.exports = { DICT_SRC };
