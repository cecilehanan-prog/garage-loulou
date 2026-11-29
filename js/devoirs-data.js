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
   • tresor   : phrase du mot trésor (chaque vendredi) : mots = [mot, emoji, [3 phrases]].
   • mathador : sans « cible », Jasmin tape le nombre à atteindre la première fois.

   NOUVELLE SEMAINE : on DÉPLACE l'objet ci-dessous dans js/devoirs-archives.js
   (il devient un « ancien devoir », toujours jouable pour réviser), on en
   garde aussi une copie dans le dossier « archives-devoirs » de l'ordi,
   puis on écrit ici les nouveaux devoirs avec un nouvel id (la date du lundi).
   ========================================================= */
window.ZDEVOIRS = {
  id: '2026-11-30', titre: 'Semaine du 30 novembre',
  items: [
    {
      id: 'conjug', type: 'conjug', pour: 'Lundi 30', titre: 'Les verbes voir et dire', temps: 'présent',
      consigne: 'Apprends les verbes voir et dire au présent.',
      verbes: [
        { inf: 'voir', groupe: 3, formes: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'], faux: ['voi', 'voyent', 'voions', 'voiez'],
          astuce: 'Voir, 3e groupe. Je vois, tu vois : avec un S. Il voit : avec un T. Nous voyons, vous voyez : avec un Y. Ils voient : I E N T, sans Y.' },
        { inf: 'dire', groupe: 3, formes: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'], faux: ['disez', 'dits', 'dite', 'disont'],
          astuce: 'Dire, 3e groupe. Je dis, tu dis : avec un S. Il dit : avec un T. Attention au piège : vous dites, et pas vous disez ! Ils disent.' }
      ]
    },
    {
      id: 'mathador', type: 'mathador', pour: 'Mardi 1er décembre', titre: 'Le Mathador',
      consigne: 'Avec ces nombres, approche-toi le plus possible du nombre à atteindre.',
      nombres: [3, 4, 2, 8, 1, 20, 50, 600], cible: 24022
    },
    {
      id: 'gaulois', type: 'questions', pour: 'Histoire · leçon à savoir (1re partie)', titre: 'Celtes et Gaulois',
      consigne: 'Thème 2 : Celtes, Gaulois, Grecs et Romains. Voici ce que tu dois savoir répondre sur les Gaulois.',
      questions: [
        { q: 'Quels peuples composent le peuple gaulois ?', rep: 'Le peuple gaulois est composé de peuples celtes et des habitants de la France de cette époque.', court: 'Des peuples celtes et les habitants de la France de l’époque' },
        { q: 'Qui les a nommés ainsi ?', rep: 'Ce sont les Romains qui les ont nommés comme cela.', court: 'Les Romains' },
        { q: 'Pourquoi les Gaulois se faisaient-ils la guerre ?', rep: 'Ils se faisaient la guerre parce qu’ils n’étaient pas un peuple uni, mais plusieurs tribus.', court: 'Ils n’étaient pas unis : plusieurs tribus' },
        { q: 'Quel savoir-faire les Celtes ont-ils apporté aux Gaulois ?', rep: 'Les Celtes ont appris aux Gaulois la maîtrise du métal.', court: 'Travailler le métal' },
        { q: 'Quels étaient les métiers principaux des Gaulois ?', rep: 'Les Gaulois étaient principalement des éleveurs et des agriculteurs.', court: 'Éleveurs et agriculteurs' },
        { q: 'Pourquoi la Gaule était-elle un territoire riche ?', rep: 'La Gaule était riche parce qu’elle produisait beaucoup de nourriture (par son élevage et son agriculture) et avait de très bons artisans qui fabriquaient des objets de bonne qualité (bijoux, vaisselle, outils…).', court: 'Beaucoup de nourriture et de bons artisans' },
        { q: 'Les Gaulois sont partagés en 3 catégories : donne-les et précise le travail de chacun.', rep: 'Les druides s’occupent des croyances et de l’enseignement. Les guerriers s’occupent de défendre le village ; ils sont chefs. Les gens du peuple travaillent au service des guerriers (agriculteurs, éleveurs, artisans, serviteurs…).', court: 'Les druides, les guerriers et les gens du peuple' }
      ]
    },
    {
      id: 'romains', type: 'questions', pour: 'Histoire · leçon à savoir (2e partie)', titre: 'Les Romains en Gaule',
      consigne: 'Thème 2 : Celtes, Gaulois, Grecs et Romains. Voici ce que tu dois savoir répondre sur les Romains.',
      questions: [
        { q: 'Que peux-tu dire de l’armée romaine ?', rep: 'L’armée romaine est efficace, bien équipée et bien organisée.', court: 'Efficace, bien équipée et bien organisée' },
        { q: 'Pourquoi souhaite-t-elle envahir la Gaule ?', rep: 'Les Romains souhaitent envahir la Gaule car c’est un territoire plein de richesses.', court: 'La Gaule est pleine de richesses' },
        { q: 'Qui est le chef des armées romaines ?', rep: 'Le chef des armées romaines est Jules César.', court: 'Jules César', faux: ['Vercingétorix', 'Astérix'] },
        { q: 'Qui est le chef de plusieurs tribus gauloises ?', rep: 'Le chef de plusieurs tribus gauloises est Vercingétorix.', court: 'Vercingétorix', faux: ['Jules César', 'Un druide'] },
        { q: 'Donne la date de la défaite gauloise et son lieu.', rep: 'Les Gaulois ont perdu en −\u00a052 à Alésia.', dit: 'Les Gaulois ont perdu en 52 avant Jésus-Christ, à Alésia.', court: 'En −\u00a052, à Alésia', faux: ['En 52, à Paris', 'En −\u00a025, à Rome'] },
        { q: 'Que font les Romains après avoir gagné la guerre ?', rep: 'Les Romains font la paix et collectent des impôts.', court: 'Ils font la paix et collectent des impôts' },
        { q: 'Donne trois exemples de constructions romaines.', rep: 'Les Romains ont construit des ponts, des aqueducs, des routes, des arènes, des thermes…', court: 'Des ponts, des aqueducs, des routes' },
        { q: 'Qu’appelle-t-on les Gallo-Romains ?', rep: 'Les Gallo-Romains sont le mélange des Gaulois et des Romains. Ce sont des Gaulois qui vivent à présent comme des Romains.', court: 'Des Gaulois qui vivent comme des Romains' },
        { q: 'Quelle est la langue parlée par les Romains ?', rep: 'Les Romains parlaient le latin.', court: 'Le latin', faux: ['Le gaulois', 'Le grec'] }
      ]
    },
    {
      id: 'motsS9', type: 'mots', pour: 'Jeudi 3 · mots 41 à 45 (S9)', titre: 'Mes mots à apprendre (S9)',
      consigne: 'Apprends les mots 41 à 45.',
      mots: [
        { id: 'chaque', s: 'cha-[qu]e', e: '🔁', ph: "Chaque matin, Loulou réclame ses croquettes.",
          hint: "Chaque : cha, puis le son k qui s'écrit Q U, et un E à la fin." },
        { id: 'chez', s: 'ch[ez]', e: '🏠', ph: "Ce soir, je dors chez Papi et Mamie.",
          hint: "Chez : C H, puis le son é qui s'écrit E Z, comme dans nez." },
        { id: 'comment', s: 'co-[mm][en](t)', e: '❓', ph: "Comment tu fais pour rouler si vite ?",
          hint: "Comment : deux M, le son an qui s'écrit E N, et un T muet à la fin." },
        { id: 'completement', s: 'c[om]-pl[è]-te-m[en](t)', e: '💯', ph: "Ma trottinette est complètement chargée.",
          hint: "Complètement : com avec un M avant le P, plè avec un accent grave, puis te et M E N T." },
        { id: 'aucontraire', s: '[au] -c[on]-tr[ai]-re', e: '🔄', ph: "Je ne suis pas fatigué, au contraire : je veux rejouer !",
          hint: "Au contraire : deux mots. Au avec A U, puis contraire avec O N et A I." }
      ]
    },
    {
      id: 'familles', type: 'familles', pour: 'Vendredi 4 · feuille', titre: 'Les familles de mots',
      consigne: 'Dans chaque liste, retrouve les mots de la même famille et écris-les.',
      familles: [
        { nom: 'chausser', e: '👟', racine: 'chauss', sens: 'ce qu’on met aux pieds',
          mots: ['chaussette', 'chaussure', 'déchausser', 'chausser', 'chausson'] },
        { nom: 'chauffer', e: '🔥', racine: 'chauff', sens: 'la chaleur, ce qui chauffe',
          mots: ['chauffage', 'chauffagiste', 'chauffeur', 'chaufferie', 'échauffer'] }
      ]
    },
    {
      id: 'tresor', type: 'tresor', pour: 'Vendredi 4', titre: 'La phrase du mot trésor',
      consigne: 'Prends un mot, fais-en ton mot trésor, et écris une phrase avec.',
      mots: [
        ['chaussure', '👟', ['Je lace ma chaussure avant de monter sur ma trottinette.', 'Loulou dort dans ma chaussure.', 'J’ai perdu une chaussure dans la cour.']],
        ['chauffeur', '🚌', ['Le chauffeur du bus nous dit bonjour.', 'Plus tard, je serai chauffeur de course.', 'Le chauffeur roule doucement sous la pluie.']],
        ['chausson', '🧦', ['Le soir, je mets mes chaussons bien chauds.', 'Loulou joue avec mon chausson.', 'Mon chausson est sous le lit.']],
        ['chaque', '🔁', ['Chaque matin, je donne des croquettes à Loulou.', 'Je lis une BD chaque soir.', 'Chaque élève a un cahier rouge.']],
        ['comment', '❓', ['Comment fais-tu pour rouler si vite ?', 'Je ne sais pas comment ouvrir cette boîte.', 'Comment s’appelle ton chat ?']],
        ['complètement', '💯', ['Ma trottinette est complètement chargée.', 'Après le foot, je suis complètement mouillé.', 'Loulou a complètement vidé sa gamelle.']]
      ]
    }
  ]
};
