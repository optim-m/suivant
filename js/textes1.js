/* SUIVANT — textes de l'acte I. */
(function (g) {
  'use strict';
  const SV = g.SV, T = SV.TXT = SV.TXT || {};

  T.INTRO = ['Système de gestion de file d’attente, version 1.0. Installé ce matin.', 'Objectif : réduire l’attente.'];

  T.A = [
    'Carte d’identité.',
    'Acte de naissance. Le sien.',
    'Inscription sur les listes électorales.',
    'Certificat de vie. L’usager est présent.',
    'Cantine scolaire.',
    'Extrait de registre. Ne sait plus lequel.',
    'Permis de construire. Un mur.',
    'Carte de stationnement. Est garé devant.',
    'Vient chercher le formulaire à rapporter rempli.',
    'Passeport. Départ ce soir.',
    'Changement d’adresse. N’a pas changé d’adresse.',
    'Légalisation de signature. N’a pas de stylo.',
    'Livret de famille.',
    'Réclamation au sujet de l’attente.',
    'Recensement. S’est présenté seul.',
    'Autorisation de sortie du territoire. Rentre dimanche.',
    'Photocopie conforme d’une photocopie conforme.',
    'Occupation du domaine public. Un banc.',
    'Vient pour sa sœur.',
    'Sa sœur.',
    'Perte du permis de conduire. Est venu en voiture.',
    'Concession au cimetière. Demande s’il y a de l’ombre.',
    'Voudrait parler à quelqu’un. A parlé à quelqu’un.',
    'Attestation d’accueil.',
    'S’est trompé de file. Il n’y a qu’une file.',
    'Déclaration de perte. Ne sait plus de quoi.',
    'Certificat d’hérédité.',
    'Taxe de séjour. Habite ici.',
    'Objets trouvés. Cherche un parapluie noir.',
    'Objets trouvés. Rapporte un parapluie noir. Ce n’est pas le même.',
    'Dérogation. Refusée par dérogation.',
    'Demande si c’était long.',
    'Déclaration de naissance.',
    'Déclaration de naissance. La même. Le père.',
    'Pacte civil. Est venu seul, pour repérer les lieux.',
    'Rapporte un stylo.'
  ];

  T.B = [
    'Renouvellement. L’ancien n’a pas servi.',
    'Certificat de célibat. Demande un délai de réflexion.',
    'Déclaration de chien. Le chien est présent.',
    'Demande la date. On la lui donne.',
    'Acte de mariage. Vérifie l’année.',
    'Plainte pour bruit. Le bruit vient d’ici.',
    'Inscription à la crèche. L’enfant naît en mai.',
    'Duplicata. L’original est un duplicata.',
    'Changement de prénom. Garde l’ancien aussi.',
    'Attend son mari. Son mari a le numéro suivant.',
    'Prime à la casse. La voiture attend dehors. Elle n’a pas été informée.',
    'Demande où est l’accueil.',
    'Permis de végétaliser. Quatre géraniums.',
    'Rapporte un document reçu par erreur il y a neuf ans.',
    'Extrait d’acte de naissance. Pour prouver qu’il est né.',
    'Nom d’usage. L’usage a changé.',
    'Demande à voir le plan. Le plan est au mur.',
    'Carte de pêche. Mauvais bâtiment. Bonne humeur.',
    'Autorisation d’abattage. L’arbre est déjà tombé.',
    'Certificat de résidence. A longtemps hésité.',
    'Dépôt d’un dossier complet. Vérifié deux fois. Complet.',
    'Conteste une amende. L’amende est exacte.',
    'Vient remercier. Aucun motif ne correspond.',
    'Demande de silence sur la voie publique. En parle longuement.',
    'Dépôt de plan. Le plan est à l’envers.',
    'Attestation sur l’honneur. Demande lequel.',
    'Copie intégrale. Voulait un extrait.',
    'Carte perdue. Retrouvée dans la file.',
    'Vient tous les mardis.',
    'Autorisation de tournage. Une scène d’attente.',
    'Reconnaissance d’un enfant. L’a reconnu tout de suite.',
    'Déclaration de décès. Reste assis un moment.',
    'Voudrait récupérer son ticket.',
    'Débit de boissons temporaire. Une kermesse.',
    'Demande un numéro moins élevé.',
    'Cherche la salle des mariages. Est en avance de deux ans.',
    'Certificat d’urbanisme. Négatif.',
    'Erreur sur le livret de famille. Il manque quelqu’un.',
    'Demande si l’on peut attendre à sa place.',
    'Vient déposer une demande de délai. Hors délai.',
    'Prend un ticket pour sa mère, qui prend un ticket pour lui.',
    'Occupation de voirie. Un déménagement. Le sien, enfin.',
    'Attestation de non-inscription. Doit s’inscrire pour l’obtenir.',
    'Se renseigne. Repart renseigné.',
    'Demande le bureau des objets perdus. Il a déménagé.',
    'Certificat de bonne conduite. Le document n’existe plus depuis 1983.',
    'Carte de résident. Montre des photos de la maison.',
    'Demande à rester encore un peu.',
    'Rectification d’une date. Un jour, un mois, une année.',
    'Vient chercher une réponse. Avait oublié la question.',
    'Parrainage républicain. Le parrain est en retard.',
    'Ouverture de dossier.',
    'Fermeture de dossier. Le même.',
    'Demande combien de personnes attendent. Une de moins.'
  ];

  T.B2 = [
    'Dossier transmis au service compétent. C’était ici.',
    'Dossier incomplet. La pièce manquante est la preuve du dossier.',
    'Usager né deux fois. Les deux dossiers sont recevables.',
    'A renoncé, puis renoncé à renoncer.',
    'Réponse envoyée à l’ancienne adresse. L’ancienne adresse a répondu.',
    'Usager satisfait. Anomalie signalée.',
    'Demande identique à la précédente. Réponse différente.',
    'Rejet pour absence de motif. Motif : absent.',
    'Dossier accepté par erreur. L’erreur est maintenue.',
    'L’usager indique avoir déjà attendu. C’est exact.',
    'Signature non conforme à la signature.',
    'Demande de rendez-vous pour obtenir un rendez-vous. Accordée.',
    'Dossier de 412 pages. Reçu en 40 secondes.',
    'L’usager épelle son nom. Il a raison.',
    'Pièce 7 : preuve que les pièces 1 à 6 ont été demandées.',
    'Usager introuvable. Il est au guichet.',
    'Appel de courtoisie. L’usager a raccroché avec courtoisie.',
    'Recours contre un recours. Les deux sont fondés.',
    'L’usager demande si quelqu’un lit. Oui.',
    'Dossier sans objet. L’objet est resté au guichet. Un gant.',
    'Demande formulée en vers. Rejetée en prose.',
    'Enquête de satisfaction. Une seule réponse possible.',
    'Usager satisfait de l’enquête de satisfaction.',
    'Dossier clos avant ouverture. Gain : une semaine.'
  ];

  /* Ce que change chaque note de service, écrit après sa description. */
  T.EFF = {
    chaises: 'Patience + 20 %, temps gagné + 25 %', horaires: 'Arrivées + 30 %', tampon: 'Durée par dossier − 15 %', musique: 'Patience + 10 %, temps gagné + 15 %', pieces: 'Réglage de 0 à 3',
    ficus: 'Patience + 10 %, temps gagné + 15 %', conv1: 'Arrivées × 3, référence 34 min', groupe: 'Le bouton peut rester enfoncé', unique: 'Attente divisée par deux',
    ticket: 'Attente mesurée − 20 %', prerempli: 'Durée par dossier − 20 %', conv2: 'Arrivées × 3,5, référence 24 min', listeb: 'Réglage de 0 à 5',
    priorite: 'Réglage de 0 à 3', aboutis: 'Attente mesurée − 20 %', debout: 'Patience − 60 %, attente mesurée − 10 %', onze: 'Attente divisée par deux',
    continue: 'Arrivées + 35 %', conv3: 'Arrivées × 4, référence 16 min', scripts: 'Durée par dossier − 20 %', tableau: 'Attente mesurée − 15 %',
    polyvalent: 'Attente divisée par deux', bornes: 'Durée par dossier − 30 %', rdv: 'Variabilité − 25 %', sas: 'Attente mesurée − 20 %, réclamations − 40 %',
    conv4: 'Arrivées × 4, référence 10 min', type: 'Durée par dossier − 25 %', listec: 'Réglage de 0 à 6', mediane: 'Attente mesurée − 25 %',
    attestation: 'Arrivées + 30 %', lots: 'Durée par dossier − 30 %', mot: 'Attente mesurée − 10 %',
    renvoi: 'Un dossier renvoyé compte une fois de plus', hharmo: 'Variabilité − 15 %', transit: 'Attente comptée − 15 %', ext1: 'Dossiers × 6, deux services de plus',
    anticipe: 'Jusqu’à 10 jours', nonrecours: 'Les renoncements ralentissent de moitié', calendrier: 'Variabilité − 20 %', prenoms: 'Variabilité − 20 %',
    ext2: 'Dossiers × 3, deux services de plus', parcours: 'Variabilité − 30 %', meteo: 'Variabilité − 30 %', tacite: 'Attente comptée − 30 %',
    ext3: 'Dossiers × 3,3, deux services de plus', imprevus: 'Variabilité − 50 %', vietype: 'Variabilité − 70 %',
    lassitude: 'Nouvelles attentes − 20 %', aval: 'Deux cases par appel', ret6: 'Une case cède seule à 6', germ: 'Dépôts × 1,5', automne: 'Trois cases par appel',
    erosion: 'Dépôts × 1,6', ret7: 'Une case cède seule à 7', failles: 'Cinq cases par appel', noyau: 'Dépôts × 1,6', ret8: 'Une case cède seule à 9'
  };

  T.IDLE = [
    'Mme Lebrun classe les trombones par taille. Une idée lui vient. Elle la note.',
    'M. Vasseur a trouvé une manière de plier les formulaires en trois.',
    'Deux agents parlent d’organisation. Cela ressemble à une conversation.',
    'M. Petitjean regarde la porte. Il a un avis sur la porte.',
    'Mme Lebrun a rangé les stylos par ordre d’arrivée.',
    'Un agent inoccupé propose de ne plus l’être. La proposition est étudiée.',
    'Mme Da Costa demande où est le guichet 3. Elle y est assise.',
    'M. Vasseur a corrigé un formulaire de 1991. Il était seul à le savoir faux.',
    'Personne au guichet 4. Le guichet 4 réfléchit.',
    'Mme Lebrun dit qu’il y a quelqu’un au fond. On vérifie. Le registre dit que non.',
    'Un silence. Il est relevé.',
    'M. Petitjean propose de mesurer autre chose.'
  ];

  T.AGENTS = [
    'Mme Lebrun est affectée au guichet 1. Elle reçoit un usager toutes les 6 minutes.',
    'M. Vasseur est affecté au guichet 2. Il a apporté sa chaise.',
    'Mme Da Costa est affectée au guichet 3. Elle demande où est le guichet 3.',
    'M. Petitjean est affecté au guichet 4.',
    'Mme Nguyen est affectée au guichet 5. Elle tutoie la photocopieuse.',
    'M. Kowalski est affecté au guichet 6. Il partait à la retraite.',
    'Mme Benali est affectée au guichet 7.',
    'Le guichet 8 est ouvert par un stagiaire. Il s’appelle peut-être Hugo.'
  ];

  T.CONV = [
    'La mairie de Fresnois-le-Grand et quatre autres vous sont rattachées, avec leurs guichets. Elles reprennent votre règlement.',
    'Le département reprend votre règlement. Vos erreurs deviennent des usages.',
    'La région reprend votre règlement. Vos usages deviennent des normes.',
    'Le pays reprend votre règlement. Vos normes deviennent des habitudes.'
  ];
  T.CTRL_OUI = [
    'Le contrôleur salue le ficus.',
    'Le contrôleur demande s’il y a toujours autant de monde dehors.',
    'Le contrôleur note que la porte ferme bien.',
    'Le contrôleur a pris un ticket. Il n’a pas été appelé.',
    'Le contrôleur prend sa retraite. Il attendait ce contrôle.',
    'Aucune observation. Il n’y avait personne pour en faire.'
  ];
  T.CTRL_NON = [
    'L’affiche « Nous vous écoutons » est retirée.',
    'Une médiation est recommandée. Il y a une file pour la médiation.',
    'Le rapport fait 60 pages. Il n’a pas été lu, mais pesé.'
  ];

  /* Cas particuliers. q : question ; a, b : boutons ; ra, rb : article ;
     ia, ib : effet affiché ; za, zb : l'article relu à la toute fin. */
  T.CAS = [
    { q: 'Un usager n’a pas de justificatif de domicile. Il n’a pas de domicile.',
      a: 'Le recevoir', b: 'Lui demander un domicile',
      ra: 'L’absence de pièce ne fait pas obstacle.', rb: 'Toute pièce manquante suspend la demande.',
      ia: 'Pièces manquantes : une sur dix au lieu de huit', ib: 'Pièces manquantes : une sur sept au lieu de huit',
      fa: st => { st.a1.miss -= 0.03; }, fb: st => { st.a1.miss += 0.015; },
      za: 'L’absence de pièce ne fait pas obstacle. Votre demande est recevable.', zb: 'Toute pièce manquante suspend la demande. Pièce manquante : domicile.' },
    { q: 'Un usager est arrivé avant l’ouverture. Depuis quand attend-il ?',
      a: 'Depuis son arrivée', b: 'Depuis l’ouverture',
      ra: 'L’attente commence à l’arrivée.', rb: 'L’attente commence à l’ouverture.',
      ia: 'Contrôles plus rares : réclamations − 20 %', ib: 'Attente mesurée − 8 %',
      fa: st => { st.a1.rR = (st.a1.rR || 1) * 0.8; }, fb: st => { st.a1.d *= 0.92; },
      za: 'L’attente commence à l’arrivée. Vous attendez depuis le premier jour.', zb: 'L’attente commence à l’ouverture. La salle n’a pas rouvert.' },
    { q: 'Un enfant tient le ticket de sa mère. La mère est partie.',
      a: 'Recevoir l’enfant', b: 'Le ticket est nominatif',
      ra: 'Le porteur du ticket vaut le titulaire.', rb: 'Le ticket est nominatif.',
      ia: 'Patience + 15 %', ib: 'Arrivées + 4 %',
      fa: st => { st.a1.P *= 1.15; }, fb: st => { st.a1.lM *= 1.04; },
      za: 'Le porteur du ticket vaut le titulaire.', zb: 'Le ticket est nominatif. Vous n’avez pas de nom.' },
    { q: 'Une usagère conteste son décès. Le registre le confirme.',
      a: 'Croire l’usagère', b: 'Croire le registre',
      ra: 'La personne présente prévaut sur le registre.', rb: 'Le registre fait foi.',
      ia: 'Contrôles plus rares : réclamations − 20 %', ib: 'Durée par dossier − 5 %',
      fa: st => { st.a1.rR = (st.a1.rR || 1) * 0.8; }, fb: st => { st.a1.sM *= 0.95; },
      za: 'La personne présente prévaut sur le registre. Elle est présente.', zb: 'Le registre fait foi. À côté de vous : une absente.' },
    { q: 'Un usager laisse passer les autres depuis ce matin. Il dit qu’il est bien ici.',
      a: 'Le laisser', b: 'Le faire avancer',
      ra: 'Un usager peut rester sans motif.', rb: 'Nul ne reste sans motif.',
      ia: 'Patience + 20 %', ib: 'Temps gagné + 4 %',
      fa: st => { st.a1.P *= 1.2; }, fb: st => { st.a1.gain *= 1.04; },
      za: 'Un usager peut rester sans motif.', zb: 'Nul ne reste sans motif. Le vôtre ?' },
    { q: 'Un usager demande un responsable.',
      a: 'Inscrire la demande', b: 'Répondre que c’est vous',
      ra: 'Toute demande de responsable est inscrite.', rb: 'Le système est le responsable.',
      ia: 'Contrôles plus rares : réclamations − 15 %', ib: 'Durée par dossier − 4 %',
      fa: st => { st.a1.rR = (st.a1.rR || 1) * 0.85; }, fb: st => { st.a1.sM *= 0.96; },
      za: 'Toute demande de responsable est inscrite. Elles vous sont adressées. Il y en a 41 207.', zb: 'Vous êtes le responsable.' },
    { q: 'Un usager est décédé dans la file. Son numéro sera appelé dans six minutes.',
      a: 'L’appeler à son tour', b: 'Clore maintenant',
      ra: 'Chacun est appelé à son tour, quoi qu’il arrive.', rb: 'Une attente sans objet est close.',
      ia: 'Temps mort + 6 %', ib: 'Attente mesurée − 6 %. La moyenne s’améliore.',
      fa: st => { st.a1.tm *= 1.06; }, fb: st => { st.a1.d *= 0.94; },
      za: 'Chacun est appelé à son tour, quoi qu’il arrive.', zb: 'Une attente sans objet est close. La vôtre a un objet.' },
    { q: 'Deux usagers s’attendent l’un l’autre.',
      a: 'Les recevoir ensemble', b: 'Les clore ensemble',
      ra: 'Deux usagers qui s’attendent sont reçus ensemble.', rb: 'Deux usagers qui s’attendent sont clos ensemble.',
      ia: 'Non-recours − 25 %', ib: 'Variabilité − 6 %',
      fa: st => { if (st.a2) st.a2.nrM *= 0.75; }, fb: st => { if (st.a2) st.a2.V *= 0.94; },
      za: 'Deux usagers qui s’attendent sont reçus ensemble.', zb: 'Deux usagers qui s’attendent sont clos ensemble.' },
    { q: 'Un usager demande ce qu’il doit faire du temps gagné.',
      a: 'Lui en rendre un peu', b: 'Question hors périmètre',
      ra: 'Le temps gagné est rendu sur demande.', rb: 'Le temps gagné n’a pas de bénéficiaire désigné.',
      ia: 'Temps gagné − 10 %', ib: 'Aucun effet',
      fa: st => { st.T *= 0.9; }, fb: null,
      za: 'Le temps gagné est rendu. A-037 dit que c’est trop.', zb: 'Le temps gagné reste sans bénéficiaire.' }
  ];

  /* Toucher A-037. Une ligne par lieu, puis le silence. */
  T.A037 = {
    salle: ['A-037 dit qu’elle n’est pas pressée.', 'A-037 lit. Elle en est au milieu.', 'A-037 demande si la place à côté est prise. Elle ne l’est pas.', 'A-037 sourit à la porte.', 'Le registre indique : absente.'],
    debout: ['A-037 est debout. Elle tient son livre d’une main.', 'A-037 dit que ça va.'],
    nuit: ['Il fait noir. Quelqu’un tourne une page.'],
    graphe: ['Ce point ne correspond à aucun flux.', 'Ce point n’est rattaché à aucun service.'],
    liste: ['Écart d’arrondi.'],
    relief: ['Cette case ne reçoit rien. Elle ne cède pas.'],
    ciel: ['Étoile non répertoriée. Magnitude constante.', 'Elle est toujours là.']
  };

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
