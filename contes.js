/* 短編小説: 著作権の切れた作品。本文は読むときに Wikisource から取るので、ここには置かない。
   [作者, 作品集のページ名（あれば）, 「ページ名=題名に添える一言」の並び]。一言は自作で、結末を書かない
   足すときは、作者の没後70年以上（戦死なら100年以上）と、本文が最後まで取れること（最後の1文まで出ること）を確かめる */
const CONTES = [
['Alphonse Allais', 'À se tordre/', `
Un drame bien parisien=un couple jaloux et deux lettres anonymes
Le Veau=un petit garçon reçoit un veau pour Noël
Une mort bizarre=l’aquarelle peinte à l’eau de mer
Un moyen comme un autre=un oncle, un neveu et un héritage
Ferdinand=le canard qui avait du génie
Les Zèbres=des zèbres sur la côte normande ?
Le Médecin=pourquoi il n’appelle plus jamais de médecin
Pour en avoir le cœur net=une taille beaucoup trop fine
Une invention=l’homme qui venait de faire une invention
Le Bon Peintre=l’homme qui mettait de l’harmonie partout
Anesthésie=un dentiste, une cliente et son mari
Collage=un docteur américain prend sa femme au mot
Les Petits Cochons=une petite ville gagnée par une étrange manie
L’Embrasseur=l’homme qui aimait les noces des autres
Comfort=un Français face au « comfort » anglais`],
['Guy de Maupassant', 'Contes du jour et de la nuit (éd. Flammarion, 1885)/', `
La Parure=un collier prêté pour un bal
La Main=une main coupée, attachée au mur par une chaîne
Une vendetta=la vengeance d’une vieille mère corse
Le Crime au père Boniface=le facteur qui croit entendre un assassinat
Un lâche=la nuit avant le duel
Un parricide=un menuisier s’accuse d’un double meurtre
La Confession=l’aveu d’une mourante à sa sœur`],
['Guy de Maupassant', 'Contes de la bécasse (Conard, 1908)/', `
L’Aventure de Walter Schnaffs=le soldat qui rêvait d’être fait prisonnier
Pierrot=le petit chien qui coûtait trop cher
Aux champs=une dame riche veut adopter l’enfant des voisins
La Peur=la vraie peur, racontée par un voyageur
En mer=un pêcheur, son frère et un filet trop cher
Farce normande=la nuit de noces d’un chasseur`],
['Guy de Maupassant', 'Miss Harriet (recueil)/Édition Conard, 1910/', `
La Ficelle=accusé à cause d’un bout de ficelle
Mon oncle Jules=l’oncle d’Amérique que toute la famille attend
La Mère sauvage=une paysanne loge quatre soldats ennemis
Idylle=une nourrice et un jeune homme dans un train
Un million=un héritage, mais à une condition`],
['Guy de Maupassant', 'Clair de lune (recueil, 1909)/', `
Les Bijoux=les faux bijoux de madame Lantin
Apparition=une chambre fermée depuis des mois
La Nuit=une promenade dans un Paris qui s’éteint
Mademoiselle Cocotte=la chienne dont il fallait se débarrasser
Conte de Noël=un œuf trouvé dans la neige`],
['Guy de Maupassant', 'Le Horla (recueil, Conard 1909)/', `
Le Horla (première version)=quelqu’un boit son eau pendant la nuit
Un fou ?=l’homme qui avait peur de ses mains
Le Signe=un petit signe par la fenêtre, pour voir
Le Trou=un procès pour une place de pêche`],
['Guy de Maupassant', 'Toine (recueil)/Édition Conard, 1910/', `
La Chevelure=une tresse trouvée dans un vieux meuble
La Dot=un jeune marié, une dot et un omnibus
La Chambre 11=la double vie de madame Amandon`],
['Alphonse Daudet', 'Lettres de mon moulin/', `
Le secret de maître Cornille=que cache le dernier moulin à vent ?
La chèvre de monsieur Seguin=la chèvre qui voulait être libre
La légende de l’homme à la cervelle d’or=il pouvait se payer avec sa propre tête
Le curé de Cucugnan=un curé cherche ses paroissiens au paradis
La mule du Pape=sept ans de rancune
L’élixir du Père Gaucher=le moine qui goûtait trop sa liqueur`],
['Léon Bloy', 'Histoires désobligeantes/', `
Les Captifs de Longjumeau=le couple qui n’arrivait jamais à partir`],
['Auguste de Villiers de L’Isle-Adam', '', `
La Torture par l’espérance=un prisonnier trouve la porte ouverte`],
].flatMap(([author, book, list]) => list.trim().split('\n').map(l => { const [page, hook] = l.split('='); return { page: book + page, author, title: page.replace(' (première version)', '') + ' — ' + hook }; }));
if (typeof module !== 'undefined') module.exports = { CONTES };
