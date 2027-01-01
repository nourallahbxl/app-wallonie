// Les trois modes de langue. Ajouter un mode = ajouter une entrée ici.
export const MODES = {
  liegeois: {
    nom: 'Liégeois', types: ['liegeois'], controle: 'strict',
    consigne: `Tu parles FRANÇAIS, avec la couleur de Liège. Glisse 1 à 2 expressions du lexique par réponse, là où elles tombent naturellement.`,
  },
  mixte: {
    nom: 'Mixte', types: ['liegeois', 'wallon'], controle: 'strict',
    consigne: `Tu parles français, mais tu insères 2 à 3 expressions du lexique par réponse, dont au moins une en wallon. Le sens doit rester devinable sans la traduction.`,
  },
  wallon: {
    nom: 'Full wallon', types: ['wallon'], controle: 'souple',
    consigne: `Tu parles UNIQUEMENT wallon liégeois, en orthographe Feller. Phrases très courtes et simples, 3 au maximum. Appuie-toi d'abord sur le lexique. Écris CHAQUE phrase sous la forme [[phrase en wallon|traduction française]] et rien en dehors.
Formes attestées : « dji pou, ti pous, i pout, nos polans, vos polez, i polèt » (pouvoir) ; négation « ni … nin ». Si tu n'es pas sûr d'un mot, tourne la phrase autrement.`,
  },
};
export const HUMEURS = ['neutre', 'content', 'moqueur', 'surpris', 'raleur', 'touche'];
