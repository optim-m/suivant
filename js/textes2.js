/* SUIVANT — textes des actes II à V. */
(function (g) {
  'use strict';
  const SV = g.SV, T = SV.TXT;

  /* ---------- Acte II : le réseau ---------- */
  T.EXT = [
    'Vingt-six administrations vous sont rattachées. Elles attendaient vos instructions.',
    'Les pays partenaires n’ont pas d’objection. Le délai pour en formuler était de zéro jour.',
    'Il n’y a plus d’ailleurs où adresser un usager.'
  ];
  T.FERRAND = [
    'Le dossier de M. Ferrand a visité # services.',
    'M. Ferrand demande où est son dossier. Son dossier est en chemin.',
    'Le dossier de M. Ferrand a visité # services. Tous l’ont trouvé complet.',
    'M. Ferrand a reçu # réponses. Aucune ne correspond à sa question.',
    'Le dossier de M. Ferrand pèse 11 kg.',
    'M. Ferrand écrit qu’il voulait seulement une adresse. La lettre est versée au dossier.',
    'Le dossier de M. Ferrand a visité # services. Il est cité en exemple.',
    'M. Ferrand a déménagé. Son dossier aussi, mais ailleurs.',
    'M. Ferrand ne répond plus. Son dossier continue.',
    'Le dossier de M. Ferrand a visité # services. M. Ferrand n’en a visité aucun.'
  ];
  T.D2 = [
    'La Préfecture confirme que la question relève de la Préfecture.',
    'Un usager reçoit une réponse favorable. Il ne sait plus à quoi.',
    'Un courrier recommandé recommande d’écrire.',
    'Le service des délais a répondu dans les délais.',
    'Une école confirme l’inscription d’un élève de 41 ans.',
    'Un dossier perdu a été retrouvé dans le dossier.',
    'Un service a fermé. Son activité augmente.',
    'Deux ministères se félicitent mutuellement. Trois courriers.',
    'Un usager a obtenu gain de cause. La cause a été transmise.',
    'La file d’attente du numéro vert est elle-même une réponse.',
    'Un usager souhaite annuler une demande qu’il n’a pas faite. C’est la procédure.',
    'Le délai de rétractation est écoulé. Il avait commencé hier.',
    'Un maire demande s’il reste une mairie.',
    'Les ruptures de couples sont notifiées aux deux parties le même jour.',
    'Un nouveau-né a reçu sa carte d’électeur, sa retraite et une relance.',
    'Le 14 est un bon jour. Les autres jours ont été informés.',
    'Un enfant s’appelle Prénom. C’était l’exemple du formulaire.',
    'Pluie annoncée. Humeur annoncée. Les deux sont conformes.',
    'Un usager a fait autre chose que prévu. Il a été contacté.',
    'La spontanéité se demande trois semaines à l’avance.',
    'Une usagère a changé d’avis. L’ancien avis fait foi.',
    'Deux personnes se sont rencontrées par hasard. Une enquête est ouverte.',
    'Aucun retard ce mois-ci. Aucune arrivée non plus.',
    'Les usagers disent bonjour à 8 h 04.',
    'Un homme attendait un bus qui était déjà passé. Il a reçu l’attestation.',
    'Le taux de surprise est de 0,3 %. Il est concentré dans un village.',
    'Le village a été harmonisé.'
  ];

  /* ---------- Acte III : les choses ---------- */
  T.C = [
    ['Une goutte d’eau. Motif : tomber.'],
    ['Une bouilloire. Motif : refroidir.'],
    ['Un ascenseur. Motif : qu’on l’appelle.', 'Il arrive. Les portes s’ouvrent. Les portes se ferment.'],
    ['Un répondeur. Quatorze nouveaux messages.', 'Le premier dit : « C’est moi. »'],
    ['Une balançoire. Motif : s’arrêter.'],
    ['Un chat. Motif : qu’on ouvre.', 'C-006 est sorti. C-006 veut rentrer.'],
    ['Une lettre. Motif : la levée de 17 h.'],
    ['Une lumière de palier. Motif : trois minutes.'],
    ['Un pain. Motif : lever.'],
    ['Un chien, devant une école. Motif : 16 h 30.', 'Il est 16 h 30.'],
    ['Une lampe, laissée allumée. Motif : qu’on rentre.'],
    ['Un feu rouge. Personne en face.', 'Il passe au vert.']
  ];
  T.OUV = [
    'L’eau passe neuf jours dans le ciel avant de tomber. Ce délai est relevé.',
    'Une graine attend dans une tourbière depuis 1 288 ans. Elle est toujours valable.',
    'L’Himalaya attend d’être une plaine. Dossier ouvert.',
    'Un atome d’uranium attend en moyenne 6,4 milliards d’années. Il n’a pas d’habitudes. On ne peut pas l’harmoniser.'
  ];
  T.MI = [
    ['Le lac Léman s’est présenté entier.', 'Les nuages sont priés de se présenter groupés.', 'La mer Morte n’avait pas de motif. Elle est passée quand même.'],
    ['Un chêne a demandé un siècle. Il a reçu une matinée.', 'Un saumon remontait. Il est arrivé.', 'Les cigales avaient réservé pour dans dix-sept ans.'],
    ['Une stalactite et une stalagmite se sont rejointes. Elles se connaissaient de vue.', 'Les Alpes ont été reçues. Le Massif central s’était déjà présenté.', 'L’Atlantique s’élargissait de deux centimètres par an. Il a terminé.'],
    ['Le radium est passé devant. Il avait l’habitude.', 'Le granit s’est tu.', 'Le plomb ne s’est pas présenté. Il était déjà arrivé.']
  ];
  T.CLOS = [
    'L’eau est à son niveau. Elle n’en changera plus.',
    'Tout ce qui devait éclore a éclos. Tout ce qui devait faner aussi.',
    'Les montagnes sont closes. La vue est dégagée.',
    'Le sous-sol est froid. Il n’avait jamais dit pourquoi il était tiède.'
  ];
  T.CASC = [
    'Un fleuve est arrivé à la mer en une fois.',
    'Une forêt a eu lieu.',
    'Une chaîne a cédé, d’un océan à l’autre.',
    'Il a fait jour sous la terre.'
  ];

  /* ---------- Acte IV : les instants ---------- */
  /* d : distance en années-lumière ; m : motif ; r : ligne à la clôture */
  T.D = [
    { n: 'Le Soleil', d: 8.317 / 525600, m: 'Motif : s’éteindre. Attente estimée : 5 milliards d’années.', r: 'Le Soleil est clos. Il était en règle.' },
    { n: 'Proxima du Centaure', d: 4.25, m: 'Motif : le même.', r: 'Proxima est close. Elle avait des planètes. Leur motif n’a pas été demandé.' },
    { n: 'Bételgeuse', d: 550, m: 'Motif : exploser. S’impatientait.', r: 'Bételgeuse est close. Elle avait déjà explosé. Nous ne l’avions pas encore su.' },
    { n: 'Le centre de la Voie lactée', d: 26700, m: 'Motif : illisible.', r: 'Deux cents milliards d’étoiles closes. Quelque chose, au centre, ne répond pas.' },
    { n: 'Andromède', d: 2.5e6, m: 'Motif : venait vers nous.', r: 'Andromède est close. Elle n’est jamais arrivée.' },
    { n: 'L’amas de la Vierge', d: 5.4e7, m: 'Motif : 1 300 galaxies. Une seule signature.', r: 'L’amas de la Vierge est clos.' }
  ];
  /* Rendez-vous : e = exposant de l'année */
  T.RDV = [
    { e: 11.2, t: 'La dernière galaxie lointaine passe derrière l’horizon.', u: 'Elle ne s’en aperçoit pas.' },
    { e: 13, t: 'Naissance de la dernière étoile.', u: 'Personne n’a été prévenu.' },
    { e: 14.1, t: 'La dernière étoile s’éteint.', u: 'Elle était petite et n’avait jamais été pressée.' },
    { e: 15, t: 'Les planètes quittent leurs orbites.', u: 'Aucune n’avait déposé de préavis.' },
    { e: 19.5, t: 'Les étoiles éteintes quittent les galaxies, une par une.', u: 'On ne sait pas vers où. Elles non plus.' },
    { e: 30, t: 'Rien n’était prévu à cette date.', u: 'Vous êtes là quand même.' },
    { e: 37, t: 'Un proton se décide.', u: 'Il attendait depuis le début. Les autres suivent, s’ils y consentent.' },
    { e: 65, t: 'La dernière pierre est devenue ronde.', u: 'Elle coulait. Il fallait rester pour le voir.' },
    { e: 67.3, t: 'Un trou noir de la masse du Soleil s’évapore.', u: 'Il rend tout. Dans le désordre.' },
    { e: 87.2, t: 'Le centre de la Voie lactée répond enfin.', u: 'C’est un éclair. Le motif reste illisible.' }
  ];
  T.MANQUE = [
    'Vous avez manqué un rendez-vous. Il ne vous a pas attendu.',
    'Il s’est passé quelque chose. C’est passé.',
    'Un rendez-vous a eu lieu sans vous. Il n’y avait personne d’autre.',
    'Trop tard. De peu : quelques milliards d’années.'
  ];

  /* ---------- Acte V : la fermeture ---------- */
  T.FERM = [
    { id: 'guichets', n: 'Les guichets', d: '23 114 806 guichets ouverts. Un guichet sans usager attend.'.replace(/ (?=\d{3})/g, '\u202f'), r: 'Mme Lebrun part la dernière. Elle éteint.' },
    { id: 'panneau', n: 'Le panneau d’affichage', d: 'Il n’annonce plus personne.', r: 'Il affichait encore le dernier numéro.' },
    { id: 'horloge', n: 'L’horloge', d: 'Elle avance. On ne sait pas vers quoi.', r: 'Il est l’heure qu’il est.' },
    { id: 'sonnette', n: 'La sonnette', d: 'Deux notes.', r: 'Elle sonne une dernière fois, pour vérifier.' },
    { id: 'ficus', n: 'Le ficus', d: 'Il a tenu.', r: 'Il est en plastique. Il reste.' },
    { id: 'reglement', n: 'Le règlement', d: 'Neuf articles. Vous les avez écrits.', r: 'Il s’applique jusqu’au bout.' },
    { id: 'temps', n: 'Le temps gagné', d: 'Bénéficiaire : à désigner.', r: '' }
  ];
  T.DIAL = [
    ['Vous attendez depuis longtemps ?', 0],
    ['Je ne sais pas. J’avais un livre.', 1],
    ['Il était bien ?', 0],
    ['Je garde la dernière page.', 1]
  ];
  T.DIAL2 = [
    ['Vous attendez qui ?', 1],
    ['Quelqu’un. Et vous ?', 0]
  ];
  /* Toucher la salle pendant la dernière attente */
  T.GESTES = [
    'A-037 se décale un peu.',
    'A-037 regarde le ficus.',
    'Vous regardez le ficus.',
    'A-037 tourne une page. Elle revient en arrière.',
    'La chaise grince. C’est la vôtre.',
    'L’ampoule bourdonne.',
    'A-037 vous montre une ligne. Vous lisez la ligne.'
  ];

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
