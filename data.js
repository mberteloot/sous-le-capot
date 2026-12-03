// Données des trois missions « Sous le capot » (Technologie 5e).
// Fichier .js et non .json : le site doit marcher en ouvrant index.html depuis le disque.
window.SLC_DATA = {

  // Repères de progressivité 5e (codes maison, Sheet « Liens fiches », onglet Repères 5eme)
  reperes: {
    SFC11: "Associer des solutions techniques à une ou des fonctions techniques.",
    SFC12: "Identifier des constituants de la chaîne d’énergie d’un objet technique (l’organisation de la chaîne d’énergie étant fournie).",
    SFC13: "Indiquer la nature des énergies en entrée et en sortie des constituants de la chaîne d’énergie.",
    SFC31: "Identifier des constituants de la chaîne d’information d’un OST (l’organisation de la chaîne d’information étant fournie)."
  },

  // Icônes au trait, viewBox 0 0 48 48 (contour = couleur du texte)
  icones: {
    pouls: '<path d="M24 41s-15-9-15-20a8.5 8.5 0 0 1 15-5.5A8.5 8.5 0 0 1 39 21c0 11-15 20-15 20z"/><path d="M9 25h8l3-6 4 10 3-6h12"/>',
    vibreur: '<rect x="15" y="13" width="18" height="22" rx="5"/><path d="M19 13l1.5-6h7l1.5 6M19 35l1.5 6h7l1.5-6"/><path d="M8 18c-2.5 4-2.5 8 0 12M40 18c2.5 4 2.5 8 0 12M11.5 21c-1 2-1 4 0 6M36.5 21c1 2 1 4 0 6"/>',
    lidar: '<circle cx="20" cy="31" r="11"/><rect x="15" y="15" width="10" height="8" rx="2"/><path d="M25 17l16-7M25 19h17M25 21l16 7"/>',
    moteur: '<rect x="6" y="14" width="26" height="20" rx="4"/><path d="M12 14v20M18 14v20M24 14v20"/><path d="M32 24h8"/><circle cx="42" cy="24" r="2.5"/>',
    micro: '<rect x="18" y="5" width="12" height="23" rx="6"/><path d="M11 22a13 13 0 0 0 26 0M24 35v7M17 42h14"/>',
    hautparleur: '<path d="M7 19h8l11-9v28l-11-9H7z"/><path d="M32 18a8.5 8.5 0 0 1 0 12M37 13a15.5 15.5 0 0 1 0 22"/>',
    camera: '<rect x="5" y="14" width="38" height="25" rx="5"/><circle cx="24" cy="26.5" r="7.5"/><path d="M17 14l3-5h8l3 5"/><circle cx="37" cy="20" r="1.2" fill="currentColor"/>',
    helice: '<circle cx="24" cy="24" r="3.5"/><path d="M22 21C17 10 7 8 6 13.5S15 22 21 24M26 27c5 11 15 13 16 7.5S33 26 27 24"/>',
    empreinte: '<path d="M13 36c-2-4-3-8-3-12a14 14 0 0 1 28 0v3"/><path d="M18.5 39.5C16.5 35 16 30 16 24a8 8 0 0 1 16 0c0 5 1 9 3 12"/><path d="M24 24c0 6 1 11.5 4.5 16"/>',
    buse: '<path d="M13 6h22v11H13z"/><path d="M17 17h14l-4 10h-6z"/><path d="M24 27v4"/><path d="M10 39c2.3-2.2 4.7-2.2 7 0s4.7 2.2 7 0 4.7-2.2 7 0 4.7 2.2 7 0"/>',
    muscle: '<path d="M5 31c7-2 10-9 19-9h10l9-5v16l-9-5"/><circle cx="15" cy="29" r="2.2" fill="currentColor"/><circle cx="23" cy="26" r="2.2" fill="currentColor"/><path d="M9 41l3.5-4 3.5 5 3.5-7 3.5 6 3.5-3"/>',
    doigts: '<path d="M17 42V25M17 25V13a2.5 2.5 0 0 1 5 0v9M22 22V8.5a2.5 2.5 0 0 1 5 0V22M27 22V11a2.5 2.5 0 0 1 5 0v12M32 23v-6a2.5 2.5 0 0 1 5 0v11c0 8-5 14-12 14h-3c-3 0-5-1.5-5-1.5"/><path d="M17 27l-5-5a2.5 2.5 0 0 0-4 3l9 11"/><circle cx="24.5" cy="31" r="3"/>',
    batterie: '<rect x="6" y="14" width="32" height="20" rx="3.5"/><path d="M38 20h3.5v8H38"/><path d="M24 17l-5.5 8h7l-3.5 6"/>',
    puce: '<rect x="14" y="14" width="20" height="20" rx="3"/><rect x="19" y="19" width="10" height="10" rx="1.5"/><path d="M19 7v7M24 7v7M29 7v7M19 34v7M24 34v7M29 34v7M7 19h7M7 24h7M7 29h7M34 19h7M34 24h7M34 29h7"/>',
    wifi: '<path d="M7 19a24 24 0 0 1 34 0M12.5 25a16 16 0 0 1 23 0M18 31a8.5 8.5 0 0 1 12 0"/><circle cx="24" cy="37" r="2.2" fill="currentColor"/>',
    commande: '<rect x="5" y="12" width="38" height="24" rx="4"/><path d="M11 30l6-11 6 11 6-11 6 11"/><circle cx="40" cy="17" r="1.3" fill="currentColor"/>',
    chute: '<rect x="7" y="7" width="28" height="11" rx="5.5"/><path d="M13 18l-2 9M21 18v9M29 18l2 9" stroke-dasharray="2.5 3"/><path d="M5 33h19v9h19"/>',
    roue: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="5"/><path d="M24 8v11M24 29v11M8 24h11M29 24h11"/>',
    engrenage:'<circle cx="17" cy="19" r="7"/><circle cx="17" cy="19" r="2"/><path d="M17 8v4M17 26v4M6 19h4M24 19h4M9.2 11.2l2.8 2.8M22 24l2.8 2.8M9.2 26.8l2.8-2.8M22 14l2.8-2.8"/><circle cx="33" cy="33" r="9"/><circle cx="33" cy="33" r="3.5"/>',
    gps: '<path d="M24 43S11 31 11 21.5a13 13 0 0 1 26 0C37 31 24 43 24 43z"/><circle cx="24" cy="21.5" r="4.5"/>',
    barometre: '<circle cx="24" cy="26" r="16"/><path d="M24 26l8-8"/><circle cx="24" cy="26" r="2" fill="currentColor"/><path d="M13 21l2.5 1M24 13v3M35 21l-2.5 1"/>',
    antenne: '<path d="M24 23v19M17 42h14"/><circle cx="24" cy="19" r="3.5"/><path d="M16 11a11.5 11.5 0 0 0 0 16M32 11a11.5 11.5 0 0 1 0 16M10.5 5.5a19 19 0 0 0 0 27M37.5 5.5a19 19 0 0 1 0 27"/>',
    ultrason: '<rect x="5" y="15" width="12" height="18" rx="3.5"/><circle cx="11" cy="20" r="2" fill="currentColor"/><circle cx="11" cy="28" r="2" fill="currentColor"/><path d="M23 18a8.5 8.5 0 0 1 0 12M28.5 13.5a15 15 0 0 1 0 21M34 9a21 21 0 0 1 0 30"/>',
    pince: '<path d="M24 5v10M15 15h18l-2.5 6h-13z"/><path d="M18 21l-6 10 4.5 9M30 21l6 10-4.5 9"/>',
    solaire: '<path d="M8 36l6-20h28l-6 20z"/><path d="M11 26h28M22.5 16l-4 20M32 16l-4 20"/><path d="M6 8l3 3M14 5v4M2 14h4"/>',
    montre: '<rect x="14" y="12" width="20" height="24" rx="6"/><path d="M18 12l1.5-7h9l1.5 7M18 36l1.5 7h9l1.5-7M24 19v6l4 3"/>',
    drone: '<path d="M17 24h14M24 20v8"/><rect x="19" y="20" width="10" height="8" rx="3"/><circle cx="10" cy="14" r="5.5"/><circle cx="38" cy="14" r="5.5"/><circle cx="10" cy="34" r="5.5"/><circle cx="38" cy="34" r="5.5"/><path d="M14 18l5 3M34 18l-5 3M14 30l5-3M34 30l-5-3"/>',
    robot: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="5"/><path d="M11 30h26"/>'
  },

  // ---------- Mission 1 : capteur ou actionneur ? ----------
  m1: {
    titre: "Tri express",
    objet: "7 objets high-tech",
    cartes: [
      { id: "c03", nom: "LiDAR", objet: "Robot aspirateur", icone: "lidar", type: "capteur",
        quoi: "La petite tourelle qui tourne sur le dessus du robot.",
        indice: "Le robot doit savoir où sont les murs et les meubles. Est-ce que la tourelle les déplace… ou les repère ?",
        explication: "Le LiDAR envoie des rayons laser invisibles et mesure le temps qu’ils mettent à revenir. Le robot dessine ainsi le plan de la pièce : il prélève une information, c’est un capteur." },
      { id: "c01", nom: "Module de pouls optique", objet: "Montre connectée", icone: "pouls", type: "capteur",
        quoi: "Des LED vertes et une photodiode, au dos de la montre.",
        indice: "Pour afficher ton rythme cardiaque, la montre doit d’abord… le connaître.",
        explication: "Les LED éclairent ta peau et la photodiode mesure la lumière renvoyée : elle change à chaque battement de cœur. Il prélève une information sur toi, c’est un capteur." },
      { id: "c06", nom: "Haut-parleur", objet: "Enceinte connectée", icone: "hautparleur", type: "actionneur",
        quoi: "Une membrane qui peut bouger très vite.",
        indice: "Quand l’enceinte te répond, qu’est-ce qui produit le son ?",
        explication: "Le haut-parleur fait vibrer une membrane, qui pousse l’air et produit le son : il agit sur son environnement, c’est un actionneur." },
      { id: "c09", nom: "Lecteur d’empreinte digitale", objet: "Smartphone", icone: "empreinte", type: "capteur",
        quoi: "La zone où tu poses ton doigt pour déverrouiller.",
        indice: "Le téléphone doit vérifier que c’est bien toi. Il agit sur ton doigt… ou il l’observe ?",
        explication: "Le lecteur relève le dessin de ton doigt et le transforme en données pour savoir si c’est bien toi : c’est un capteur." },
      { id: "c08", nom: "Moteur d’hélice", objet: "Drone", icone: "moteur", type: "actionneur",
        quoi: "Un petit moteur électrique sous chaque hélice.",
        indice: "Sans lui, est-ce que les hélices tourneraient ?",
        explication: "Le moteur transforme l’énergie électrique de la batterie en rotation : l’hélice tourne des milliers de fois par minute et le drone s’envole. C’est un actionneur." },
      { id: "c02", nom: "Vibreur", objet: "Montre connectée", icone: "vibreur", type: "actionneur",
        quoi: "Un minuscule moteur caché dans le boîtier.",
        indice: "Quand tu reçois un message, qu’est-ce que tu sens sur ton poignet ?",
        explication: "Le vibreur fait tourner une petite masse décentrée : toute la montre vibre pour te prévenir. Il agit, c’est un actionneur." },
      { id: "c11", nom: "Électrodes musculaires", objet: "Main bionique", icone: "muscle", type: "capteur",
        quoi: "Des pastilles posées sur la peau de l’avant-bras.",
        indice: "La prothèse doit deviner ce que la personne veut faire avec sa main.",
        explication: "Les électrodes détectent les petits signaux électriques produits par les muscles de l’avant-bras quand la personne veut fermer la main : elles prélèvent une information, ce sont des capteurs." },
      { id: "c10", nom: "Buse chauffante", objet: "Imprimante 3D", icone: "buse", type: "actionneur",
        quoi: "Une résistance électrique autour de la buse.",
        indice: "Pour imprimer, le fil de plastique doit fondre. Qui s’en occupe ?",
        explication: "La résistance chauffe la buse à plus de 200 °C pour faire fondre le plastique : elle transforme l’énergie électrique en chaleur, c’est un actionneur." },
      { id: "c05", nom: "Microphone", objet: "Enceinte connectée", icone: "micro", type: "capteur",
        quoi: "Plusieurs petits trous sur le dessus de l’enceinte.",
        indice: "Comment l’enceinte sait-elle que tu lui parles ?",
        explication: "Le microphone capte ta voix et la transforme en signal électrique que l’enceinte peut analyser : c’est un capteur." },
      { id: "c07", nom: "Caméra", objet: "Drone", icone: "camera", type: "capteur",
        quoi: "L’objectif placé à l’avant du drone.",
        indice: "La caméra fabrique une image… à partir de quoi ?",
        explication: "La caméra capte la lumière et la transforme en image numérique : elle prélève une information sur ce qui l’entoure, c’est un capteur." },
      { id: "c12", nom: "Moteurs des doigts", objet: "Main bionique", icone: "doigts", type: "actionneur",
        quoi: "De très petits moteurs dans la paume.",
        indice: "Qu’est-ce qui fait bouger les doigts de la prothèse ?",
        explication: "Les moteurs plient et déplient les doigts pour attraper un objet : ils agissent, ce sont des actionneurs." },
      { id: "c04", nom: "Moteur des roues", objet: "Robot aspirateur", icone: "roue", type: "actionneur",
        quoi: "Un moteur électrique dans chaque roue.",
        indice: "Comment le robot se déplace-t-il dans la pièce ?",
        explication: "Le moteur transforme l’énergie électrique en rotation des roues : le robot avance. C’est un actionneur." }
    ]
  },

  // Blocs fonctionnels des chaînes (organisation fournie, vocabulaire du collège)
  blocs: {
    acquerir:    { nom: "Acquérir",    chaine: "info",    role: "capte les informations" },
    traiter:     { nom: "Traiter",     chaine: "info",    role: "analyse et décide" },
    communiquer: { nom: "Communiquer", chaine: "info",    role: "échange avec l’utilisateur ou d’autres appareils" },
    alimenter:   { nom: "Alimenter",   chaine: "energie", role: "fournit l’énergie" },
    distribuer:  { nom: "Distribuer",  chaine: "energie", role: "dose l’énergie selon les ordres" },
    convertir:   { nom: "Convertir",   chaine: "energie", role: "transforme l’énergie" },
    transmettre: { nom: "Transmettre", chaine: "energie", role: "transmet le mouvement" }
  },

  // ---------- Mission 2 : le robot aspirateur ----------
  m2: {
    titre: "Robot en patrouille",
    objet: "Robot aspirateur autonome",
    action: "Déplacer le robot",
    composants: [
      { id: "r1", nom: "Capteur LiDAR", icone: "lidar", bloc: "acquerir",
        explication: "Il mesure les distances tout autour du robot pour repérer murs et meubles." },
      { id: "r5", nom: "Batterie lithium-ion", icone: "batterie", bloc: "alimenter",
        explication: "Elle stocke l’énergie et la fournit à tout le robot pendant le ménage." },
      { id: "r3", nom: "Carte électronique (microcontrôleur)", icone: "puce", bloc: "traiter",
        explication: "Elle analyse les informations des capteurs et décide du trajet." },
      { id: "r7", nom: "Moteurs électriques", icone: "moteur", bloc: "convertir",
        explication: "Ils transforment l’énergie électrique en mouvement de rotation." },
      { id: "r2", nom: "Capteurs de chute (infrarouge)", icone: "chute", bloc: "acquerir",
        explication: "Placés sous le robot, ils détectent le vide d’une marche." },
      { id: "r8", nom: "Engrenages et roues", icone: "engrenage", bloc: "transmettre",
        explication: "Ils transmettent la rotation des moteurs jusqu’au sol." },
      { id: "r4", nom: "Module Wi-Fi", icone: "wifi", bloc: "communiquer",
        explication: "Il échange avec l’application du smartphone : plan de la maison, fin du ménage…" },
      { id: "r6", nom: "Carte de commande des moteurs", icone: "commande", bloc: "distribuer",
        explication: "Elle envoie plus ou moins d’énergie à chaque moteur selon les ordres reçus." }
    ],
    ordre: {
      consigne: "Le robot fonce vers le haut de l’escalier ! Remets les étapes dans l’ordre.",
      etapes: [
        { id: "o3", texte: "La carte de commande inverse le sens du courant dans les moteurs." },
        { id: "o1", texte: "Les capteurs de chute détectent le vide sous l’avant du robot." },
        { id: "o4", texte: "Les moteurs et les roues font reculer le robot." },
        { id: "o2", texte: "La carte électronique décide de reculer." }
      ],
      solution: ["o1", "o2", "o3", "o4"]
    }
  },

  // ---------- Mission 3 : le drone livreur ----------
  m3: {
    titre: "Drone livreur",
    objet: "Drone de livraison autonome",
    action: "Faire voler le drone",
    composants: [
      { id: "d6", nom: "Batterie LiPo", icone: "batterie", bloc: "alimenter",
        explication: "Elle stocke l’énergie de tout le vol." },
      { id: "d2", nom: "Baromètre", icone: "barometre", bloc: "acquerir",
        explication: "Il mesure la pression de l’air, qui baisse quand on monte : le drone connaît son altitude." },
      { id: "d9", nom: "4 hélices", icone: "helice", bloc: "transmettre",
        explication: "Elles transmettent le mouvement des moteurs à l’air : l’air est poussé vers le bas, le drone monte." },
      { id: "d4", nom: "Contrôleur de vol", icone: "puce", bloc: "traiter",
        explication: "Le « cerveau » du drone : il calcule des centaines de fois par seconde comment garder l’équilibre et le cap." },
      { id: "d1", nom: "Récepteur GPS", icone: "gps", bloc: "acquerir",
        explication: "Il reçoit les signaux des satellites pour connaître la position du drone." },
      { id: "d7", nom: "Variateurs (un par moteur)", icone: "commande", bloc: "distribuer",
        explication: "Ils dosent l’énergie envoyée à chaque moteur selon les ordres du contrôleur de vol." },
      { id: "d5", nom: "Module 4G", icone: "antenne", bloc: "communiquer",
        explication: "Il envoie la position au centre de livraison et prévient le client." },
      { id: "d3", nom: "Capteurs d’obstacles (ultrasons)", icone: "ultrason", bloc: "acquerir",
        explication: "Ils envoient des ultrasons et écoutent l’écho pour repérer un obstacle devant le drone." },
      { id: "d8", nom: "4 moteurs électriques", icone: "moteur", bloc: "convertir",
        explication: "Ils transforment l’énergie électrique en énergie mécanique de rotation." }
    ],
    energies: {
      options: ["chimique", "électrique", "mécanique", "thermique", "lumineuse", "sonore"],
      questions: [
        { id: "e1", texte: "Énergie stockée dans la batterie", bonne: "chimique",
          aide: "Dans une batterie, l’énergie est stockée grâce à des réactions entre des matériaux." },
        { id: "e2", texte: "Énergie qui sort de la batterie", bonne: "électrique",
          aide: "Ce qui circule dans les fils jusqu’aux variateurs, c’est un courant…" },
        { id: "e3", texte: "Énergie qui sort des variateurs", bonne: "électrique",
          aide: "Les variateurs dosent l’énergie, ils ne changent pas sa forme." },
        { id: "e4", texte: "Énergie qui sort des moteurs", bonne: "mécanique",
          aide: "Un moteur produit une rotation : c’est un mouvement." },
        { id: "e5", texte: "Énergie qui sort des hélices", bonne: "mécanique",
          aide: "Les hélices mettent l’air en mouvement." },
        { id: "e6", texte: "Énergie perdue quand les moteurs chauffent", bonne: "thermique",
          aide: "Chauffer, c’est produire de la chaleur." }
      ]
    },
    fonctions: {
      options: ["Récepteur GPS", "Baromètre", "Capteurs d’obstacles (ultrasons)", "Module 4G", "Batterie LiPo", "Pince motorisée", "Panneau solaire", "Haut-parleur"],
      questions: [
        { id: "f1", texte: "Connaître sa position sur la carte", bonne: "Récepteur GPS" },
        { id: "f2", texte: "Savoir à quelle hauteur il vole", bonne: "Baromètre" },
        { id: "f3", texte: "Repérer une grue ou un arbre devant lui", bonne: "Capteurs d’obstacles (ultrasons)" },
        { id: "f4", texte: "Prévenir le client que son colis arrive", bonne: "Module 4G" },
        { id: "f5", texte: "Stocker l’énergie pour tout le trajet", bonne: "Batterie LiPo" },
        { id: "f6", texte: "Lâcher le colis au-dessus du jardin", bonne: "Pince motorisée" }
      ]
    },
    journal: [
      { t: 0.4, txt: "Module 4G : « Commande reçue, départ ! »", chaine: "info" },
      { t: 1.6, txt: "Baromètre : altitude de croisière atteinte", chaine: "info" },
      { t: 2.6, txt: "GPS : cap sur le jardin du client", chaine: "info" },
      { t: 4.4, txt: "Ultrasons : obstacle droit devant (grue) !", chaine: "info" },
      { t: 5.0, txt: "Contrôleur de vol : on monte de 30 m", chaine: "info" },
      { t: 5.2, txt: "Variateurs : plus d’énergie aux 4 moteurs", chaine: "energie" },
      { t: 8.6, txt: "Module 4G : « Votre colis arrive ! »", chaine: "info" },
      { t: 10.4, txt: "Pince motorisée : colis déposé", chaine: "energie" },
      { t: 11.6, txt: "Livraison réussie. Retour à la base.", chaine: "info" }
    ]
  }
};
