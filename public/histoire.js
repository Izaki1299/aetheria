/* MAYA — histoire complète : prologue et huit actes.
   'X|texte' : réplique (H Lyséa, K Kori, E Elya, A Kaëla, O Ondine, N Nyx, R Rhéa, T Noctharion, * narration).
   {c:[[choix, effets, réponses]]} : choix mémorisé. {si:'fait', l:[], sinon:[]} : selon les choix passés. */
'use strict';
(()=>{
const S=(lieu,...l)=>({t:'scene',lieu,l}),C=(txt,...list)=>({t:'combat',txt,list}),
 B=(name,title,model,lieu,hp,attacks,color,intro,last)=>({t:'boss',name,title,model,lieu,hp,attacks,color,intro,last}),
 Q=(...c)=>({c}),SI=(si,l,sinon=[])=>({si,l,sinon});
window.HISTOIRE=[
{t:'Prologue',n:'Un jour comme les autres',resume:'Un printemps paisible à Hoshimi. Une lettre arrive.',steps:[
 S('maison','*|Hoshimi, au bord du lac. 7 h 12. Trois bols sont posés sur la table.','E|Trois bols. Pourquoi j’en sors toujours trois ?','H|Parce que tu espères que je me lève deux fois.','E|Kori a mangé ici hier. Il a laissé ça.','H|Une cuillère tordue. Il a encore « cuisiné ».','E|Il m’a demandé si tu montais à la colline cette année. Pour le festival.','H|C’est dans un mois.','E|Il avait l’air de compter les jours.'),
 S('gare','*|Rue de la gare. Lyséa cadre le monde avec ses doigts. L’horloge avance d’une seconde, puis recule.','A|Toi. Tu me dois une photo de l’équipe de kendo.','H|Bonjour à toi aussi.','A|Vendredi. Sois à l’heure. Tu ne l’es jamais.','H|On s’est vues deux fois.','A|… Deux. Oui.'),
 S('cafe','K|J’ai fait des pancakes.','H|Ils sont noirs.','K|Ils sont très faits.',Q(['J’en prends un quand même','kori+2,pancake',['K|Tu n’es pas obligée.','H|Je sais. C’est ça qui compte.']],['Je tiens à la vie','kori+1',['K|Sage décision.','*|Il rit, mais regarde longtemps l’assiette.']]),'H|Tu fais quoi le 14 ? C’est ton anniversaire.','*|Kori se frotte la nuque.','K|C’est le 14 ?'),
 S('maison','*|18 h 40. Une enveloppe sans timbre. L’écriture est celle de Lyséa.','H|« Ne le laisse pas sonner. Il te dira que tout va bien. Regarde sa nuque. »','E|Tu es toute pâle.','H|Tu as déjà vu cette lettre ?','*|Elya répond trop vite.','E|Non.','*|Au sanctuaire, une cloche que personne ne touche sonne une fois. Les passants s’arrêtent une seconde. Pas Lyséa.','K|Septième fois. Cette fois, je te garde.')]},

{t:'Acte I',n:'Les jours que l’on voulait garder',resume:'Photos, kendo, café. Puis une ombre attaque l’entraînement.',steps:[
 S('academie','N|La photographe. Le tableau d’exposition est vide, et c’est vendredi.','H|Il me reste toute la journée.','N|Il te reste toujours toute la journée. C’est curieux.','E|J’ai apporté ton déjeuner. Tu allais l’oublier.','H|Comment tu le savais ?','E|Je ne sais pas. Je le savais.'),
 S('parc','O|Tu peux tenir le micro ? Le pied est cassé.','H|Tu chantes quoi ?','O|Une chanson pas finie. Il me manque la dernière partie.','O|Bizarre. Quand tu es là, j’ai l’impression de l’avoir déjà terminée.',Q(['Chante-la quand même','ondine+2',['O|Pour toi, alors.','*|Sa voix s’arrête net au même endroit. Les pétales aussi.']],['Rien ne presse','ondine+1',['O|C’est ce qu’on croit.']])),
 S('dojo','A|Pile à l’heure. Qui es-tu et qu’as-tu fait de Lyséa ?','H|Souris, capitaine.','A|Non.',Q(['Alors j’attendrai','kaela+2',['A|… Tu es têtue.','*|Un sourire d’une demi-seconde. Lyséa l’a.']],['Comme tu veux','kaela+0',['A|Voilà. Comme je veux.']]),'*|Les lampes clignotent. Une ombre sort de l’horloge du dojo.','A|Derrière moi !','H|Certainement pas.'),
 C('Repousse les ombres de l’entraînement',['slime',8,6],['follet',-9,4],['slime',0,-10]),
 B('L’Heure creuse','Ce qui reste d’une journée répétée','yeti','dojo',110,['wave','volley'],0x8fe0ff,['ENCORE… LE MÊME… VENDREDI…','TU N’AURAIS PAS DÛ T’EN SOUVENIR !'],'…demain… laissez-le venir…'),
 S('academie','A|Ta photo. Elle est déjà au mur.','H|Je ne l’ai pas encore développée.','*|L’équipe de kendo, Lyséa au centre. La date est celle de l’an dernier.','H|Je n’étais pas là l’an dernier.','K|C’est une erreur d’impression.','*|Il se frotte la nuque.',Q(['Lui montrer la lettre','kori+2,lettre',['*|Kori lit. Sa main tremble.','K|Brûle-la. S’il te plaît.','H|Pas avant d’avoir compris.']],['Garder la lettre pour moi','secret',['K|Tu me caches quelque chose.','H|Toi aussi.']]),'N|Si vous voulez des réponses, la bibliothèque a des archives qu’on n’ouvre jamais.')]},

{t:'Acte II',n:'Les secrets derrière les sourires',resume:'Trois témoignages qui se contredisent. Un concert sous la pluie.',steps:[
 S('bibliotheque','N|Chronique de Hoshimi. Sept printemps identiques. Le greffier recopie les mêmes phrases.','H|Une faute de copie ?','N|Sept fois la même tache d’encre ?','N|Il manque une page. Quelqu’un l’a découpée très proprement.','H|Nyx, pourquoi tu dors le jour ?','N|Parce que la nuit, j’entends sonner.'),
 S('port','R|La colline est instable. Si on ne la rase pas avant le festival, elle tombera sur les stands.','H|C’est l’endroit le plus beau de la ville.','R|C’est aussi douze degrés de pente sur de l’argile. J’ai les chiffres. Personne ne les lit.',Q(['Montrez-moi vos chiffres','rhea+2,crue',['R|… Vraiment ?','*|Elle tapote sa montre, puis déplie ses plans.','R|Trois capteurs bougent toujours le même soir.']],['La colline reste','colline',['R|On en reparlera quand il sera trop tard.']])),
 S('parc','*|Le concert d’Ondine. La pluie commence.','O|Je vais essayer la fin. Même fausse.','K|Lyséa, rentrons.','H|Tu as peur d’une chanson ?','K|J’ai peur de ce qu’elle réveille.'),
 C('Protège le public',['follet',10,0],['follet',-10,2],['slime',4,12],['slime',-4,-12],['fee',0,-9]),
 B('La Foule sans visage','Ceux qu’on a oubliés','fee','parc',140,['volley','spiral'],0xc070ff,['CHANTE ENCORE… CHANTE LE MÊME…','SI LA CHANSON FINIT, NOUS FINISSONS !'],'…merci pour la fin…'),
 S('parc','*|Ondine chante un couplet qu’elle n’a jamais écrit.','O|« Et si juin ne vient pas, garde au moins mon nom. »','O|Je n’ai pas écrit ça. Je l’ai entendu. Par ma propre voix.','A|Cette mélodie… Je l’ai fredonnée à l’hôpital. Je ne sais plus pourquoi j’y étais.')]},

{t:'Acte III',n:'Ce que le passé a laissé derrière lui',resume:'La cicatrice de Kaëla. Son frère disparu pendant une nuit.',steps:[
 S('dojo','A|Regarde ce bras. Une coupure de dix centimètres. Aucun souvenir.','H|On va chercher.','A|On ne cherche rien. Mon frère n’est pas rentré cette nuit, c’est tout ce qui compte.','A|Il est parti vers la forêt.',Q(['Appeler les autres','groupe,kaela+1',['A|Je n’ai besoin de personne.','H|Lui, si.','*|Kaëla serre son ruban et hoche la tête.']],['Partir seules, toutes les deux','kaela+2,seules',['A|Tu marches derrière.','H|Je marche à côté.']])),
 C('Traverse la forêt',['champi',8,8],['champi',-8,6],['diablotin',0,12],['loup',10,-8]),
 S('foret','A|Il n’est pas là. Mais ses traces s’arrêtent au milieu du sentier.','H|Comme s’il avait sauté un jour.',SI('groupe',['N|Il n’a pas disparu. Il est resté dans hier.','O|Je l’entends. Il appelle sa sœur.'],['*|Personne d’autre ne vient. Kaëla appelle longtemps, seule.']),'A|Ça y est. Je me souviens. Le printemps d’avant, je me suis battue contre la cloche. Et j’ai perdu.'),
 B('Kaëla aux sept printemps','Sa propre mémoire retournée contre elle','diablotin','foret',160,['volley','wave','meteor'],0xff4020,['TU ARRIVES TOUJOURS TROP TARD, CAPITAINE.','RESTE DANS HIER. AU MOINS IL Y EST ENCORE.'],'…va le chercher…'),
 S('foret','*|Son frère dort au pied d’un arbre. Il croit qu’il s’est assoupi une heure.','A|Merci. Ne répète jamais que j’ai pleuré.','H|Répéter quoi ?','A|Cette ville a déjà vécu ce mois. Et nous avec.')]},

{t:'Acte IV',n:'Quand le monde commence à changer',resume:'Les cerisiers se figent. Les rues se répètent.',steps:[
 S('cafe','*|Plus aucun pétale ne tombe. Le bus passe trois fois de suite.','E|J’ai mis la table. Quatre fois.','K|Reste à l’intérieur aujourd’hui.','H|Trois quartiers sont bloqués. Lequel d’abord ?',Q(['Le marché, il y a des enfants','marche',['K|Alors je couvre tes arrières.']],['L’hôpital','hopital,kaela+1',['A|Merci.']],['Le port','port_dabord,rhea+1',['R|Les bateaux sont amarrés à la même heure depuis sept ans.']])),
 C('Stabilise le premier quartier',['meduse',9,5],['meduse',-9,5],['slime',0,-9],['follet',6,-10]),
 S('gare','R|Les habitants refont les mêmes gestes. Si on les déplace, ils reprennent leurs esprits.','O|Je chante, ils suivent.','N|La source est au sanctuaire. Tout part de la cloche.','H|Une cloche ne sonne pas seule.','R|Qui a la clé du sanctuaire ?','*|Tout le monde regarde Nyx. Nyx regarde Kori.'),
 C('Escorte les habitants jusqu’à la gare',['loup',10,6],['loup',-10,6],['salamandre',0,12],['meduse',0,-10]),
 B('Le Train qui revient','Le dernier train n’arrive jamais','serpent','gare',190,['volley','meteor','spiral'],0x40d0ff,['TERMINUS… DÉPART… TERMINUS…','PERSONNE NE QUITTE HOSHIMI !'],'…prochain arrêt… juin…'),
 S('gare','N|Quelqu’un l’a sonnée. Sept fois.','R|C’est toi, la bibliothécaire ?','N|Mon aïeule a fondu cette cloche. Je n’y ai jamais touché.',SI('lettre',['H|La lettre disait de regarder sa nuque.','*|Kori s’en va sans répondre.'],['*|Kori s’en va avant la fin de la dispute.']))]},

{t:'Acte V',n:'Les vérités que personne ne voulait entendre',resume:'Un piège au sanctuaire. Celui qui sonne se montre.',steps:[
 S('bibliotheque','N|On laisse la cloche sans surveillance, du moins en apparence.','A|Et quand il vient ?','H|On écoute.','E|Lyséa… n’y va pas. Je ne sais pas pourquoi. J’ai mal rien que d’y penser.'),
 S('sanctuaire','*|Pluie. Une silhouette pose la main sur la corde.','H|Kori.','K|Tu devais dormir.','H|Depuis quand ?','K|Sept printemps.',Q(['L’écouter','ecoute,kori+3',['K|La première fois, la colline a cédé le soir du festival.']],['Le frapper','colere,kori-1',['*|Il encaisse sans lever la main.','K|Tu as le droit. Écoute quand même.']],['Partir','fuite,kori-2',['K|Tu étais sous la terre quand je t’ai trouvée.','*|Lyséa s’arrête.']])),
 B('Kori, le sonneur','Il ne veut pas gagner, il veut que tu restes','wraith','sanctuaire',170,['volley','wave','spiral'],0x9a6aff,['JE NE PEUX PAS TE PERDRE ENCORE.','ALORS DÉTESTE-MOI, MAIS VIS !'],'…je suis si fatigué…'),
 S('sanctuaire','K|Tu es morte, Lyséa. Le premier printemps. J’ai sonné la cloche et le mois a recommencé.','K|À chaque fois, je paie avec un souvenir. Je ne sais plus le nom de ma mère.','H|Et ton anniversaire.','K|Ça aussi.','*|Derrière eux, la main d’Elya devient transparente.','E|Ah. C’est donc ça que je suis.')]},

{t:'Acte VI',n:'Le prix de nos choix',resume:'Le groupe éclate. Noctharion dévore le port.',steps:[
 S('maison','E|Je suis ta mémoire. Celle que tu as perdue la première fois. Si tu la reprends, je m’arrête.','H|Tu as un prénom. Tu détestes le céleri. Ce n’est pas à moi, ça.','E|Non. Le céleri, c’est à moi.',Q(['Tu existes. On trouvera un autre moyen','elya+3,verite',['*|Elya pleure en mettant la table. Deux bols, puis trois.']],['Je ne sais pas quoi te dire','elya+1',['E|Alors reste un peu. Ça suffit.']])),
 S('port','R|Les capteurs sont formels. La colline cède dans trois jours.',SI('crue',['R|Tu m’as crue avant la preuve. J’ai déjà commandé les barrières.','H|Alors on évacue, on ne rase pas.'],['R|Vous auriez dû m’écouter. Je vais faire ce que je peux.','H|Maintenant, je vous écoute.','R|… Mieux vaut tard. Aide-moi à porter les barrières.'])),
 S('port','A|Je viens. Mais pas pour Kori.',SI('colere',['O|Tu l’as frappé. Il ne se relève pas, dans sa tête.','H|J’irai le chercher.']),SI('fuite',['N|Tu es partie au milieu de sa phrase. Il pense que c’est fini.','H|Ça ne l’est pas.']),'*|La mer devient noire. Une forme immense boit les lumières du port.','T|TANT DE JOURS… RENDEZ-LES… OU PRENEZ-LES TOUS.'),
 C('Défends le port avec les autres',['magma',10,8],['serpent',-10,8],['meduse',0,13],['loup',9,-9],['diablotin',-9,-9]),
 B('La marée des jours','Noctharion, première ombre','magma','port',230,['meteor','wave','volley','spiral'],0xff5a10,['JE PORTE CHAQUE MATIN QUE VOUS AVEZ REFUSÉ.','IL NE ME RESTE PLUS DE PLACE !'],'…aidez-moi…'),
 S('port','K|Il ne voulait pas attaquer. Il déborde.','H|Alors tu ne sonneras plus.','K|Si la colline tombe et que je ne sonne pas…','H|Tu me feras confiance. Pour une fois.')]},

{t:'Acte VII',n:'La dernière vérité',resume:'À l’intérieur de la cloche, les sept printemps.',steps:[
 S('sanctuaire','N|Posez la main sur le bronze. Chacun retrouvera un printemps qu’il a perdu.','*|Dans le premier, Kaëla apprend à Lyséa à tenir un sabre.','A|On était amies depuis le début. C’est pour ça que tu m’énervais autant.','*|Dans le troisième, Ondine finit sa chanson pour une salle vide.','O|Il y avait une seule personne. Toi.','*|Dans le cinquième, Nyx lui prête un livre qu’elle n’a jamais rendu.','N|Tu me dois sept printemps de retard.','*|Dans le sixième, Rhéa crie devant la mairie, et Lyséa est la seule à rester.','R|Tu avais promis de me croire.'),
 C('Traverse les souvenirs',['loup',9,9],['loup',-9,9],['fee',0,-12],['follet',12,0]),
 S('sanctuaire','T|Je suis le gardien. Je ne dévore pas par faim.','T|Je porte ce que vous ne voulez pas finir. Brisez la cloche, confiez-la, mais ne me laissez pas ainsi.','*|Au fond, la Lyséa du premier printemps attend, une photo à la main.',Q(['Reprendre ma mémoire','memoire',['H|Je veux tout. Même la fin.','E|Alors prends. J’ai gardé ça pour toi, et le reste est à moi.']],['La laisser à Elya','laisse',['H|Garde-la. Elle est mieux chez toi.','T|Alors une part de toi restera dans hier.']])),
 B('La Lyséa du premier printemps','Celle qui ne voulait pas finir','wraith','sanctuaire',220,['volley','spiral','wave'],0xffb0e0,['RESTE AVEC MOI. ICI, PERSONNE NE PART.','POURQUOI TU VEUX TANT UN DEMAIN ?'],'…prends des photos de juin… pour moi…'),
 S('sanctuaire','*|Le matin du festival. Le dernier.','K|Je n’ai presque plus rien à payer. Si je sonne encore, je ne te reconnaîtrai pas.','H|Tu ne sonneras pas.')]},

{t:'Acte VIII',n:'Ce qu’il reste de nous',resume:'Le festival des lanternes. La colline. La cloche.',steps:[
 S('parc','E|Les lanternes sont prêtes. J’ai compté les bols. Autant que de gens.','R|Évacuation à vingt heures. Personne sur la pente.','A|Je tiens le chemin.','O|Je chante pour qu’ils suivent.','N|Je lis la formule à l’envers quand tu me le dis.','H|Et toi ?','K|Je reste à côté. Pas devant.'),
 C('Évacue la colline',['magma',10,6],['yeti',-10,6],['salamandre',8,-10],['loup',-8,-10],['diablotin',0,14]),
 {t:'final',intro:['UN DERNIER SOIR. VOULEZ-VOUS LE GARDER ?','ALORS ARRACHEZ-MOI CHAQUE JOUR, UN PAR UN !','JE N’EN PEUX PLUS… FINISSEZ… OU RESTEZ !'],last:'…c’est léger… un jour qui finit…'},
 {t:'fin'}]}
];
/* rendez-vous et confessions : un par personnage, débloqués par les choix */
window.ROMANCES={
 kori:{lieu:'toit',apres:6,l:['*|Le toit, sous la pluie.','K|Sept printemps à te mentir.','H|Je ne dis pas que ça va. Je dis que je reste.','K|Pourquoi ?','H|Parce que cette fois, tu me le demandes au lieu de décider pour moi.','*|Il pose son front contre le sien.','K|Je t’aime. J’aimerais m’en souvenir demain.'],oui:'Lui pardonner sans excuser le mensonge'},
 kaela:{lieu:'dojo',apres:4,l:['*|Duel au lever du soleil. Lyséa perd en huit secondes.','A|Fin.','H|Encore.','*|Elle perd encore. Et revient encore.','A|Tu es vraiment revenue.','A|Je passe ma vie à protéger les gens. Personne n’était jamais revenu juste pour être avec moi.','H|Maintenant, si.'],oui:'Rester à ses côtés'},
 ondine:{lieu:'gare',apres:3,l:['*|Le dernier train, vide.','O|Il me manque un vers.','H|« Même si le jour s’en va, je connais ton chemin. »','O|… C’est la première fois que cette chanson a une fin.','O|Et je veux qu’elle parle de toi.'],oui:'Écrire le dernier vers avec elle'},
 nyx:{lieu:'bibliotheque',apres:3,l:['*|La bibliothèque, après minuit.','H|Je ne viens rien chercher. Je viens te raconter un souvenir.','*|Elle écoute jusqu’au bout, sans prendre de notes.','N|Personne ne m’avait jamais rien donné sans vouloir une réponse.','N|Reste jusqu’au matin. Les matins sont meilleurs à deux.'],oui:'Rester jusqu’au matin'},
 rhea:{lieu:'port',apres:3,l:['*|Le chantier à l’aube.','R|Tu aimes la colline et je voulais la raser.','H|Tu voulais que personne ne meure dessous.','R|… Tu es la première à le dire dans cet ordre.','R|Après le festival, montre-moi pourquoi elle est belle.'],oui:'Lui promettre ce rendez-vous'}};
window.FINS={
 juin:['Un juin pour tous','Vraie fin',['*|Rhéa a fait évacuer la pente. La colline tombe sur des stands vides.','*|La cloche se brise. Les pétales tombent enfin.','E|Je suis encore là.','H|Évidemment. Qui mettrait la table ?','*|1er juin. Le calendrier du café a une nouvelle page.']],
 reste:['Ce qu’il reste de nous','La cloche est brisée, le groupe divisé',['*|La cloche se brise. Lyséa vit.','*|Certains ne répondent plus aux messages.','H|On a juin. On a le temps de réparer. Peut-être.']],
 huit:['Le huitième printemps','Tu as sonné à ton tour',['*|Lyséa tire la corde.','H|Cette fois, c’est moi qui te garde.','*|7 h 12. Kori lui demande poliment son prénom.']],
 adieu:['Sans adieu','Elya porte la cloche',['E|Moi, je suis faite d’un jour gardé. Je peux le porter.','H|Elya, non.','E|Va avoir juin. Mets un bol pour moi.','*|La ville avance. Au sanctuaire, quelqu’un compte les jours.']]};
})();
