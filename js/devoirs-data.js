/* =========================================================
   MES DEVOIRS — le contenu de la semaine
   ---------------------------------------------------------
   Ce fichier est le SEUL à changer quand Maman envoie une nouvelle
   photo des devoirs. Les exercices sont recopiés de l'agenda.

   Types d'exercice :
   • verbes   : phrases à trous. « ¤ » = un trou. Pour chaque trou :
                [début du mot, bonne fin, [fins fausses], question pour trouver le sujet,
                 le sujet, le pronom qui le remplace]
   • sujet    : encadrer le verbe (V:) et souligner le sujet (S:).
                s?: / v?: = mot accepté en plus, mais pas obligatoire.
   • mathador : nombres à combiner pour s'approcher de la cible.
   • poesie   : texte tapé par Maman (espace « Pour Maman » de l'exercice).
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
   • poesie   : part: '13' = apprendre le premier tiers, '23' = les 2 premiers tiers, 'v6' = les 6 premiers vers
                (réglage par défaut proposé à Maman).
   • mathador : sans « cible », Jasmin tape le nombre à atteindre la première fois.
   • ranger   : classer dans des colonnes : groupes = [{ nom, e, sens }], mots = [[mot, n° du groupe, pourquoi]].
   • ico      : (facultatif, tous types) l’emoji de l’exercice dans la liste.

   NOUVELLE SEMAINE : on DÉPLACE l'objet ci-dessous dans js/devoirs-archives.js
   (il devient un « ancien devoir », toujours jouable pour réviser), on en
   garde aussi une copie dans le dossier « archives-devoirs » de l'ordi,
   puis on écrit ici les nouveaux devoirs avec un nouvel id (la date du lundi).
   ========================================================= */
window.ZDEVOIRS = {
  id: '2026-12-07', titre: 'Semaine du 7 décembre',
  items: [
    {
      id: 'poesie', type: 'poesie', pour: 'Lundi 7 · copie en entier, apprends les 6 premiers vers', part: 'v6',
      titre: 'À vol d’oiseau', auteur: 'Michel Luneau',
      texte: 'Où va-t-il, l’oiseau sur la mer ?\nIl vole, il vole …\nA-t-il au moins une boussole ?\nSi un coup de vent\nLui rabat les ailes,\nIl tombera dans l’eau.\nEt ne sait pas nager.\nEt que va-t-il manger ?\nEt si ses forces l’abandonnent,\nQui le secourra ?\nPersonne.\nPourvu qu’il aperçoive à temps\nUne petite crique !\nC’est tellement loin, l’Amérique …',
      consigne: 'Copie la poésie en entier, réponds aux questions, et apprends les 6 premiers vers, jusqu’à « Il tombera dans l’eau ».'
    },
    {
      id: 'questionsPoesie', type: 'questions', pour: 'Lundi 7 · questions sur la poésie', titre: 'Questions sur « À vol d’oiseau »',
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
      nombres: [5, 8, 3, 6, 2, 10, 30, 700], cible: 21260   // cible oubliée dans l'agenda : choisie par Claude (atteignable pile : 700×30 + (10×(6÷2+3) − 8)×5)
    },
    {
      id: 'eer', type: 'trous', pour: 'Mardi 8 · feuille', titre: 'é ou er ?',
      question: 'é ou er ?', choix: ['é', 'er'],
      consigne: 'Complète par é ou er.',
      astuce: 'é ou E R ? Je remplace par vendre ou vendu. Si je peux dire vendre, j’écris E R. Si je peux dire vendu, j’écris é. Après avoir ou être, comme j’ai, il s’est, il était, c’est souvent é.',
      exemples: ['Il faut écout… → il faut vendre ✅ → écouter', 'J’ai aim… → j’ai vendu ✅ → aimé'],
      pourquoi: { er: 'on pourrait dire « vendre » : c’est l’infinitif, avec E R.', 'é': 'on pourrait dire « vendu » : c’est le participe passé, avec é.' },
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
      id: 'energieRole', type: 'questions', ico: '⚡', pour: 'Vendredi 11 · évaluation de sciences (1)', titre: 'L’énergie : à quoi elle sert',
      consigne: 'Prépare ton évaluation de sciences sur l’énergie. D’abord : à quoi sert l’énergie ?',
      questions: [
          { q: 'Qu’est-ce que l’énergie ?', rep: 'L’énergie, c’est ce qui permet de faire bouger, de chauffer, d’éclairer ou de faire fonctionner un appareil. Sans énergie, rien ne marche !', court: 'Ce qui permet de bouger, chauffer, éclairer, faire marcher', faux: ['Une sorte de métal', 'Un appareil électrique'] },
          { q: '🧹 L’aspirateur (photo 1) : à quoi sert l’énergie ?', rep: 'L’énergie électrique sert à faire fonctionner un appareil.', court: 'Faire fonctionner un appareil', dit: 'L’aspirateur : à quoi sert l’énergie ? Elle sert à faire fonctionner un appareil.', faux: ['S’éclairer', 'Se chauffer'] },
          { q: '🔦 La lampe de poche (photo 2) : à quoi sert l’énergie ?', rep: 'L’énergie de la pile sert à s’éclairer.', court: 'S’éclairer', faux: ['Se déplacer', 'Se chauffer'] },
          { q: '🚲 Le vélo (photo 3) : à quoi sert l’énergie ?', rep: 'L’énergie de nos muscles (grâce aux aliments) sert à se déplacer.', court: 'Se déplacer', faux: ['S’éclairer', 'Faire fonctionner un appareil'] },
          { q: '🪵 Le poêle à bois (photo 4) : à quoi sert l’énergie ?', rep: 'L’énergie du bois qui brûle sert à se chauffer.', court: 'Se chauffer', faux: ['Se déplacer', 'S’éclairer'] }
      ]
    },
    {
      id: 'energieSources', type: 'questions', ico: '🔍', pour: 'Vendredi 11 · évaluation de sciences (2)', titre: 'Les sources d’énergie du dessin',
      consigne: 'Sur le dessin de l’évaluation, il y a 8 sources d’énergie. Apprends à les reconnaître.',
      questions: [
          { q: '① Un gros tas de cailloux noirs, à côté d’une usine : quelle source d’énergie ?', rep: 'C’est le charbon.', court: 'Le charbon', faux: ['Le bois', 'Le pétrole'] },
          { q: '② Une voiture et un bidon d’essence : quelle source d’énergie ?', rep: 'C’est le pétrole (on en fait l’essence).', court: 'Le pétrole', faux: ['Le gaz', 'Le charbon'] },
          { q: '③ Un barrage sur une rivière : quelle source d’énergie ?', rep: 'C’est l’eau (l’énergie hydraulique).', court: 'L’eau', faux: ['Le vent', 'Le Soleil'] },
          { q: '④ Une centrale nucléaire, avec ses grandes cheminées : quelle source d’énergie ?', rep: 'C’est l’uranium.', court: 'L’uranium', faux: ['Le charbon', 'Le gaz'] },
          { q: '⑤ Des éoliennes : quelle source d’énergie ?', rep: 'C’est le vent (l’énergie éolienne).', court: 'Le vent', faux: ['L’eau', 'Le Soleil'] },
          { q: '⑥ Une casserole sur un réchaud, avec des flammes bleues : quelle source d’énergie ?', rep: 'C’est le gaz.', court: 'Le gaz', faux: ['Le bois', 'L’uranium'] },
          { q: '⑦ Des panneaux solaires, sous le Soleil : quelle source d’énergie ?', rep: 'C’est le Soleil (l’énergie solaire).', court: 'Le Soleil', faux: ['Le vent', 'L’eau'] },
          { q: '⑧ Un poêle avec des bûches : quelle source d’énergie ?', rep: 'C’est le bois.', court: 'Le bois', faux: ['Le charbon', 'Le gaz'] }
      ]
    },
    {
      id: 'energieRanger', type: 'ranger', ico: '♻️', pour: 'Vendredi 11 · évaluation de sciences (3)', titre: 'Renouvelable ou non renouvelable ?',
      question: 'Renouvelable ou non ?', titreBilan: 'Le tableau des énergies',
      consigne: 'Range chaque source d’énergie dans la bonne colonne du tableau.',
      bilan: 'Bravo ! Voici le tableau rangé, comme sur ta feuille. Relis-le bien.',
      groupes: [
        { nom: 'Non renouvelable', e: '⛔', sens: 'il y en a une quantité limitée sur la Terre, et elle met des millions d’années à se refaire' },
        { nom: 'Renouvelable', e: '♻️', sens: 'elle ne s’épuise pas, ou elle repousse vite' }
      ],
      mots: [
        ['le bois', 1, 'C’est une énergie renouvelable : les arbres repoussent.'],
        ['l’uranium', 0, 'C’est une énergie non renouvelable : c’est un métal qu’on prend dans le sol, il y en a une quantité limitée.'],
        ['le charbon', 0, 'C’est une énergie non renouvelable : il a mis des millions d’années à se former dans le sol.'],
        ['le pétrole', 0, 'C’est une énergie non renouvelable : il a mis des millions d’années à se former dans le sol.'],
        ['le Soleil', 1, 'C’est une énergie renouvelable : le Soleil brille tous les jours.'],
        ['le gaz', 0, 'C’est une énergie non renouvelable : le gaz naturel a mis des millions d’années à se former dans le sol.'],
        ['le biogaz', 1, 'C’est une énergie renouvelable : on le fabrique avec des déchets de plantes et d’animaux, et il y en a toujours de nouveaux.'],
        ['les aliments', 1, 'C’est une énergie renouvelable : on cultive et on élève de nouveaux aliments chaque année.'],
        ['l’eau', 1, 'C’est une énergie renouvelable : l’eau des rivières coule toujours, grâce à la pluie.'],
        ['le vent', 1, 'C’est une énergie renouvelable : le vent souffle toujours.'],
        ['les plantes', 1, 'C’est une énergie renouvelable : les plantes repoussent.']
      ]
    },
    {
      id: 'energieMots', type: 'questions', ico: '📖', pour: 'Vendredi 11 · évaluation de sciences (4)', titre: 'Les formes d’énergie et les mots de la leçon',
      consigne: 'Dernière partie : les formes d’énergie, et les phrases à compléter de ta feuille.',
      questions: [
          { q: 'Quelle énergie est fournie par la lumière et la chaleur du Soleil ?', rep: 'C’est l’énergie solaire.', court: 'L’énergie solaire', faux: ['L’énergie éolienne', 'L’énergie hydraulique'] },
          { q: 'Quelle énergie est fournie par la force de l’eau ?', rep: 'C’est l’énergie hydraulique.', court: 'L’énergie hydraulique', faux: ['L’énergie thermique', 'L’énergie solaire'] },
          { q: 'Quelle énergie est fournie par la force du vent ?', rep: 'C’est l’énergie éolienne.', court: 'L’énergie éolienne', faux: ['L’énergie hydraulique', 'L’énergie thermique'] },
          { q: 'Quelle énergie est fournie quand on brûle du pétrole, du gaz ou du charbon ?', rep: 'C’est l’énergie thermique (à partir de la combustion de pétrole, de gaz ou de charbon).', court: 'L’énergie thermique', faux: ['L’énergie solaire', 'L’énergie éolienne'] },
          { q: 'Donne un synonyme d’« énergie fossile » .', rep: 'Une énergie fossile, c’est une énergie non renouvelable.', court: 'Une énergie non renouvelable', dit: 'Un synonyme d’énergie fossile ? C’est une énergie non renouvelable.', faux: ['Une énergie renouvelable', 'Une énergie solaire'] },
          { q: 'Une énergie renouvelable est produite à partir de ressources… ?', rep: 'Une énergie renouvelable est une énergie produite à partir de ressources illimitées ou rapidement renouvelables à l’échelle du temps de l’Homme.', court: 'Illimitées ou rapidement renouvelables', faux: ['Limitées', 'Fossiles'] },
          { q: 'Une énergie non renouvelable (ou énergie…) ?', rep: 'Une énergie non renouvelable (ou énergie fossile) est produite à partir de ressources présentes sur notre planète en quantité limitée.', court: 'Fossile', dit: 'Une énergie non renouvelable, ou énergie… ? Fossile.', faux: ['Solaire', 'Illimitée'] },
          { q: 'Les ressources d’une énergie non renouvelable sont présentes sur notre planète en quantité… ?', rep: 'Elles sont présentes en quantité limitée, et non renouvelable à l’échelle du temps de l’Homme.', court: 'Limitée', faux: ['Illimitée', 'Renouvelable'] },
          { q: '« … à l’échelle du temps de… » : de qui ?', rep: 'À l’échelle du temps de l’Homme (les humains). Ce mot va 2 fois dans les phrases.', court: 'De l’Homme', dit: 'À l’échelle du temps de qui ? De l’Homme, c’est-à-dire des humains. Ce mot va 2 fois dans les phrases.', faux: ['Du Soleil', 'Des plantes'] }
      ]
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
