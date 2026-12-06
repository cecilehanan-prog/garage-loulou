/* =========================================================
   MES DEVOIRS — le contenu de la semaine
   ---------------------------------------------------------
   Ce fichier est le SEUL à changer quand Maman envoie une nouvelle
   photo des devoirs. Les exercices sont recopiés de l'agenda.

   Types d'exercice :
   • verbes   : phrases à trous. « ¤ » = un trou. Pour chaque trou :
                [début du mot, bonne fin, [fins fausses], question pour trouver le sujet,
                 le sujet, le pronom qui le remplace]
   • sujet    : encadrer le verbe (V:) et souligner le sujet (S:).
                s?: / v?: = mot accepté en plus, mais pas obligatoire.
   • mathador : nombres à combiner pour s'approcher de la cible.
   • poesie   : texte tapé par Maman (espace « Pour Maman » de l'exercice).
   • mots     : mots à apprendre, joués dans le Garage des Mots (même format que data.js,
                ou juste l'id d'un mot qui existe déjà). Ils reviennent ensuite en révision.
   • suite    : tableau de nombres à compléter (pavé de chiffres), puis questions :
                lignes (choisir des lignes), entoure (rouge / vert), nombres (choisir des nombres).
   • groupes  : la leçon est lue, puis on range chaque verbe dans son groupe.
   • table    : une seule table, jouée dans le Grand Prix (table: 4).
   • phrases  : construire des phrases avec des boutons, une par sorte de groupe sujet.
   • conjug   : la leçon d'un verbe (6 formes) lue, puis choisir la bonne forme.
   • mesures  : tableau de conversion. parts = [nombre, unité] ; vers = unité voulue.
   • familles : ranger des mots dans leur famille (racine = la partie commune).
   • questions: leçon à savoir. q = question, rep = réponse de la feuille,
                court = réponse courte sur le bouton, dit = ce qui est lu (si différent),
                faux = mauvaises réponses imposées (sinon prises dans les autres questions).
   • tresor   : phrase du mot trésor (chaque vendredi) : mots = [mot, emoji, [3 phrases], sens (facultatif)].
   • pose     : calculs posés pas à pas : calculs = [['×', 486, 18], ['÷', 153, 3]].
   • trous    : phrases à trous (é ou er…) : phrases = [[texte avec ¤, [bonnes fins]]], choix,
                astuce, exemples, pourquoi (par fin), indice(mot, fin).
   • poesie   : part: '13' = apprendre le premier tiers (réglage par défaut proposé à Maman).
   • mathador : sans « cible », Jasmin tape le nombre à atteindre la première fois.

   NOUVELLE SEMAINE : on DÉPLACE l'objet ci-dessous dans js/devoirs-archives.js
   (il devient un « ancien devoir », toujours jouable pour réviser), on en
   garde aussi une copie dans le dossier « archives-devoirs » de l'ordi,
   puis on écrit ici les nouveaux devoirs avec un nouvel id (la date du lundi).
   ========================================================= */
window.ZDEVOIRS = {
  id: '2026-12-07', titre: 'Semaine du 7 décembre',
  items: [
    {
      id: 'poesie', type: 'poesie', pour: 'Lundi 7 · copie en entier, apprends le 1er tiers', part: '13',
      titre: 'À vol d’oiseau', auteur: 'Michel Luneau',
      texte: 'Où va-t-il, l’oiseau sur la mer ?\nIl vole, il vole …\nA-t-il au moins une boussole ?\nSi un coup de vent\nLui rabat les ailes,\nIl tombera dans l’eau.\nEt ne sait pas nager.\nEt que va-t-il manger ?\nEt si ses forces l’abandonnent,\nQui le secourra ?\nPersonne.\nPourvu qu’il aperçoive à temps\nUne petite crique !\nC’est tellement loin, l’Amérique …',
      consigne: 'Copie la poésie en entier, réponds aux questions, et apprends le premier tiers.'
    },
    {
      id: 'questionsPoesie', type: 'questions', pour: 'Lundi 7 · questions sur la poésie', titre: 'Questions sur « À vol d’oiseau »',
      consigne: 'Voici les 7 questions sur la poésie, et ce qu’on peut répondre. Relis bien le poème pour trouver.',
      questions: [
        { q: 'Où va l’oiseau sur la mer ?', rep: 'Au début, on ne sait pas : le poète se pose la question. L’oiseau vole au-dessus de la mer, loin de la terre.', court: 'On ne sait pas : il vole au-dessus de la mer', faux: ['Il nage dans la mer', 'Il rentre à son nid'] },
        { q: 'Pourquoi aurait-il besoin d’une boussole ?', rep: 'Pour trouver son chemin et ne pas se perdre au-dessus de la mer.', court: 'Pour trouver son chemin', faux: ['Pour savoir l’heure', 'Pour attraper des poissons'] },
        { q: 'Que peut faire le vent à l’oiseau ?', rep: 'Un coup de vent peut lui rabattre les ailes : alors il tombera dans l’eau.', court: 'Lui rabattre les ailes et le faire tomber dans l’eau', faux: ['L’aider à voler plus vite', 'Le ramener chez lui'] },
        { q: 'Sait-il nager ?', rep: 'Non, il ne sait pas nager.', court: 'Non', faux: ['Oui, très bien', 'Un petit peu'] },
        { q: 'Que se demande le poète ?', rep: 'Il se demande ce que l’oiseau va manger, et qui le secourra si ses forces l’abandonnent.', court: 'Ce que l’oiseau va manger', faux: ['Quelle heure il est', 'De quelle couleur est l’oiseau'] },
        { q: 'Qui le secourra si ses forces l’abandonnent ?', rep: 'Personne ne le secourra.', court: 'Personne', faux: ['Un bateau', 'Les autres oiseaux'] },
        { q: 'Où va-t-il ?', rep: 'Il va en Amérique : c’est tellement loin !', court: 'En Amérique', faux: ['En Afrique', 'Dans une petite crique'] }
      ]
    },
    {
      id: 'conjug', type: 'conjug', pour: 'Lundi 7', titre: 'Le verbe tirer au passé composé', temps: 'passé composé',
      consigne: 'Conjugue le verbe tirer au passé composé.',
      verbes: [
        { inf: 'tirer', groupe: 1, formes: ['ai tiré', 'as tiré', 'a tiré', 'avons tiré', 'avez tiré', 'ont tiré'],
          faux: ['ai tirer', 'a tirer', 'ont tirés', 'avez tirer', 'est tiré', 'tirai'],
          astuce: 'Le passé composé, c’est 2 mots : l’auxiliaire avoir au présent, puis tiré avec un é. J’ai tiré, tu as tiré, il a tiré, nous avons tiré, vous avez tiré, ils ont tiré. Astuce : remplace par vendu. J’ai vendu, donc j’ai tiré avec é, pas E R.' }
      ]
    },
    {
      id: 'mathador', type: 'mathador', pour: 'Mardi 8', titre: 'Le Mathador',
      consigne: 'Avec ces nombres, approche-toi le plus possible du nombre à atteindre.',
      nombres: [5, 8, 3, 6, 2, 10, 30, 700]
    },
    {
      id: 'eer', type: 'trous', pour: 'Mardi 8 · feuille', titre: 'é ou er ?',
      question: 'é ou er ?', choix: ['é', 'er'],
      consigne: 'Complète par é ou er.',
      astuce: 'é ou E R ? Je remplace par vendre ou vendu. Si je peux dire vendre, j’écris E R. Si je peux dire vendu, j’écris é. Après avoir ou être, comme j’ai, il s’est, il était, c’est souvent é.',
      exemples: ['Il faut écout… → il faut vendre ✅ → écouter', 'J’ai aim… → j’ai vendu ✅ → aimé'],
      pourquoi: { er: 'on pourrait dire « vendre » : c’est l’infinitif, avec E R.', 'é': 'on pourrait dire « vendu » : c’est le participe passé, avec é.' },
      indice: (mot, f) => `Essaie avec vendre ou vendu. Ici, on dirait ${f === 'er' ? 'vendre' : 'vendu'} : donc ${f === 'er' ? 'E R' : 'é'}.`,
      phrases: [
        ['Avant de parl¤, il te faut écout¤.', ['er', 'er']],
        ['Si seulement tu avais aim¤ ma soupe !', ['é']],
        ['J’ai essay¤ la voiture de Bernard.', ['é']],
        ['Je préfère m’install¤ au garage pour bricol¤.', ['er', 'er']],
        ['La machine est sur le point d’essor¤ le linge.', ['er']],
        ['Il s’est dépêch¤ de finir.', ['é']],
        ['Le match était diffus¤ sur Canal +.', ['é']],
        ['Ont-ils gagn¤ ?', ['é']]
      ]
    },
    {
      id: 'calculs', type: 'pose', pour: 'Vendredi 11', titre: 'Les calculs posés',
      consigne: 'Pose et calcule : 486 × 18, puis 153 ÷ 3.',
      calculs: [['×', 486, 18], ['÷', 153, 3]]
    },
    {
      id: 'tresor', type: 'tresor', pour: 'Vendredi 11 · songe, endeuiller', titre: 'La phrase du mot trésor',
      consigne: 'Prends un des 2 mots, fais-en ton mot trésor, et écris une phrase avec.',
      mots: [
        ['songe', '💭', ['Cette nuit, j’ai fait un songe : Loulou conduisait ma trottinette.', 'Dans mon songe, je volais au-dessus de la mer.', 'Ce n’était qu’un songe : je me suis réveillé dans mon lit.'], 'un rêve'],
        ['endeuiller', '🖤', ['La tempête a endeuillé tout le village.', 'La mort du vieux chien a endeuillé la famille.', 'Cet accident a endeuillé le monde du vélo.'], 'rendre très triste, à cause de la mort de quelqu’un']
      ]
    }
  ]
};
