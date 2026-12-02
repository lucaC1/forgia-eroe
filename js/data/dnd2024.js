/* ==========================================================================
   Forgia dell'Eroe — Dataset Regole D&D 5e (Edizione 2024) + Guide Neofiti
   ========================================================================== */

(function (global) {
  'use strict';

  var FE = (global.ForgiaEroe = global.ForgiaEroe || {});

  var ABILITIES = [
    { id: 'for', abbr: 'FOR', name: 'Forza', help: 'Potenza fisica, atletica e attacchi in mischia con armi pesanti.' },
    { id: 'des', abbr: 'DES', name: 'Destrezza', help: 'Agilità, riflessi, iniziativa, archi/armi leggere e schivare colpi.' },
    { id: 'cos', abbr: 'COS', name: 'Costituzione', help: 'Resistenza fisica e salute: aumenta direttamente i tuoi Punti Ferita.' },
    { id: 'int', abbr: 'INT', name: 'Intelligenza', help: 'Memoria, logica, studio e magia da Mago.' },
    { id: 'sag', abbr: 'SAG', name: 'Saggezza', help: 'Intuito, percezione dei pericoli, medicina e magia di Chierici/Druidi/Ranger.' },
    { id: 'car', abbr: 'CAR', name: 'Carisma', help: 'Forza di personalità, persuasione, inganno e magia di Bardi/Paladini/Stregoni/Warlock.' }
  ];

  var GLOSSARY = {
    ca: 'Classe Armatura (CA): quanto è difficile colpirti in combattimento. Più è alta, meglio ti difendi.',
    pf: 'Punti Ferita (PF): la tua energia vitale. Se scendono a 0 cadi privo di sensi.',
    iniziativa: 'Iniziativa: il bonus che aggiungi al tiro di dado per decidere chi agisce per primo in battaglia.',
    percezione_passiva: 'Percezione Passiva: quanto noti automaticamente dettagli, trappole o rumori senza nemmeno dichiarare una prova.',
    pb: 'Bonus di Competenza (PB): +2 al Livello 1. Si somma alle cose in cui il tuo eroe è addestrato.',
    ts: 'Tiro Salvezza (TS): tiro di riflesso o resistenza per evitare trappole, veleni o incantesimi nemici.',
    padronanza: 'Padronanza d\'Arma (regola 2024): un effetto extra speciale che attivi ogni volta che usi quell\'arma.',
    incantesimi: 'CD Salvezza è la difficoltà che i nemici devono superare per resistere alle tue magie. Attacco è il bonus per colpire.'
  };

  var SKILLS = [
    { id: 'acrobazia', name: 'Acrobazia', ability: 'des', help: 'Equilibrio, capriole e liberarsi da prese.' },
    { id: 'addestrare_animali', name: 'Addestrare Animali', ability: 'sag', help: 'Calmare o guidare cavalli e bestie.' },
    { id: 'arcano', name: 'Arcano', ability: 'int', help: 'Conoscenza di magie, rune e piani esistenti.' },
    { id: 'atletica', name: 'Atletica', ability: 'for', help: 'Scalare, nuotare, saltare e spingere.' },
    { id: 'furtivita', name: 'Furtività', ability: 'des', help: 'Muoversi in silenzio e nascondersi nell\'ombra.' },
    { id: 'indagare', name: 'Indagare', ability: 'int', help: 'Cercare indizi nascosti e dedurre verità.' },
    { id: 'inganno', name: 'Inganno', ability: 'car', help: 'Mentire in modo convincente o travestirsi.' },
    { id: 'intimidire', name: 'Intimidire', ability: 'car', help: 'Spaventare o mettere pressione a qualcuno.' },
    { id: 'intrattenere', name: 'Intrattenere', ability: 'car', help: 'Suonare, recitare, catturare la folla.' },
    { id: 'intuizione', name: 'Intuizione', ability: 'sag', help: 'Capire le vere intenzioni o se qualcuno mente.' },
    { id: 'medicina', name: 'Medicina', ability: 'sag', help: 'Stabilizzare feriti e riconoscere sintomi.' },
    { id: 'natura', name: 'Natura', ability: 'int', help: 'Conoscere piante, animali, clima e terreni.' },
    { id: 'percezione', name: 'Percezione', ability: 'sag', help: 'Notare dettagli, suoni o nemici nascosti.' },
    { id: 'persuasione', name: 'Persuasione', ability: 'car', help: 'Convincere con diplomazia e fascino.' },
    { id: 'rapidita_mano', name: 'Rapidità di Mano', ability: 'des', help: 'Borseggiare o compiere gesti furtivi.' },
    { id: 'religione', name: 'Religione', ability: 'int', help: 'Conoscere divinità, riti e simboli sacri.' },
    { id: 'sopravvivenza', name: 'Sopravvivenza', ability: 'sag', help: 'Seguire tracce, orientarsi e cacciare.' },
    { id: 'storia', name: 'Storia', ability: 'int', help: 'Ricordare eventi antichi, casate e leggende.' }
  ];

  var SPECIES = [
    {
      id: 'umano',
      name: 'Umano',
      shortDesc: 'Versatile e pieno di risorse: perfetto se vuoi un eroe adattabile a qualsiasi storia.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: ['Versatile (Standard 2024)'],
      traits: [
        'Ingegnoso: ottieni Ispirazione Eroica dopo ogni Riposo Lungo.',
        'Abile: competenza in 1 abilità extra a scelta.',
        'Versatile: ottieni 1 Talento di Origine extra al livello 1.'
      ],
      extraOriginFeat: true
    },
    {
      id: 'elfo',
      name: 'Elfo',
      shortDesc: 'Grazia immortale, sensi acuti e vista nell\'oscurità.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: ['Elfo Alto (Prestidigitazione, passo magico)', 'Elfo dei Boschi (10,5 m, Artificio Druidico)', 'Drow (Scurovisione 36 m, Luce Danzante)'],
      traits: [
        'Scurovisione 18 m (36 m per Drow), vantaggio ai TS contro affascinamento.',
        'Sensi Acuti: competenza in Intuizione, Percezione o Sopravvivenza.',
        'Trance: riposo lungo in 4 ore di meditazione.'
      ]
    },
    {
      id: 'nano',
      name: 'Nano',
      shortDesc: 'Robusto, tenace e legato alla pietra: difficilissimo da buttare giù.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: ['Stirpe della Pietra'],
      traits: [
        'Scurovisione 36 m, resistenza ai danni da veleno.',
        'Robustezza Nanica: +1 PF massimo per ogni livello.',
        'Percezione Tellurica: avverti vibrazioni sulla pietra fino a 18 m.'
      ],
      hpPerLevelBonus: 1
    },
    {
      id: 'halfling',
      name: 'Halfling',
      shortDesc: 'Piccolo ma coraggioso e incredibilmente fortunato nei momenti critici.',
      size: 'Piccola',
      speed: '9 m (30 ft)',
      lineages: ['Cuore Franco'],
      traits: [
        'Coraggioso: vantaggio ai TS contro la paura.',
        'Agilità Halfling: ti muovi attraverso gli spazi delle creature più grandi.',
        'Fortunato: quando esce 1 al d20 puoi ritirare il dado.'
      ]
    },
    {
      id: 'dragonide',
      name: 'Dragonide',
      shortDesc: 'Fiero discendente dei draghi, dotato di un soffio elementale.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: ['Drago Rosso (Fuoco)', 'Drago Blu (Fulmine)', 'Drago Bianco (Freddo)', 'Drago Nero (Acido)', 'Drago Verde (Veleno)', 'Drago Metallico (Oro/Argento/Bronzo)'],
      traits: [
        'Ascendenza Draconica: resistenza al tipo di danno del tuo lignaggio.',
        'Arma a Soffio elementale (usi = PB per Riposo Lungo).',
        'Scurovisione 18 m.'
      ]
    },
    {
      id: 'gnomo',
      name: 'Gnomo',
      shortDesc: 'Ingegnoso, curioso e dotato di una mente resistente agli inganni magici.',
      size: 'Piccola',
      speed: '9 m (30 ft)',
      lineages: ['Gnomo delle Foreste (Illusione Minore, Parlare con gli Animali)', 'Gnomo delle Rocce (Riparare, congegni)'],
      traits: [
        'Scurovisione 18 m.',
        'Astuzia Gnomesca: vantaggio ai TS su Intelligenza, Saggezza e Carisma.'
      ]
    },
    {
      id: 'tiefling',
      name: 'Tiefling',
      shortDesc: 'Aspetto magnetico con retaggio planare, corna e piccola magia innata.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: ['Infernale (Fuoco, Taumaturgia)', 'Abissale (Veleno, Taumaturgia)', 'Ctonico (Necrotico, Taumaturgia)'],
      traits: [
        'Scurovisione 18 m, Taumaturgia gratis.',
        'Resistenza elementale e incantesimi innati legati al lignaggio.'
      ]
    },
    {
      id: 'orco',
      name: 'Orco',
      shortDesc: 'Vigoroso e instancabile: resta in piedi anche dopo un colpo fatale.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: ['Sangue Fiero'],
      traits: [
        'Scurovisione 36 m.',
        'Scarica di Adrenalina: scatti come azione bonus guadagnando PF temporanei.',
        'Tenacia Implacabile: 1/Riposo Lungo resti a 1 PF invece di cadere a 0.'
      ]
    },
    {
      id: 'golia',
      name: 'Golia',
      shortDesc: 'Imponente discendente dei giganti, veloce e di forza sovrumana.',
      size: 'Media',
      speed: '10,5 m (35 ft)',
      lineages: ['Gigante delle Nuvole', 'Gigante del Fuoco', 'Gigante del Gelo', 'Gigante delle Colline', 'Gigante di Pietra', 'Gigante delle Tempeste'],
      traits: [
        'Velocità aumentata a 10,5 m (35 ft), Corporatura Possente.',
        'Ascendenza Gigante: dono soprannaturale legato al lignaggio.'
      ]
    },
    {
      id: 'aasimar',
      name: 'Aasimar',
      shortDesc: 'Portatore di scintilla celeste, capace di curare con il tocco.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: ['Anima Radiosa', 'Ali Celesti', 'Sudario Necrotico'],
      traits: [
        'Scurovisione 18 m, resistenza ai danni necrotici e radiosi.',
        'Mani Guaritrici & trucchetto Luce.'
      ]
    },
    {
      id: 'custom',
      name: 'Specie Personalizzata / Homebrew',
      shortDesc: 'Solo per chi vuole concordare una specie speciale con il Master.',
      size: 'Media',
      speed: '9 m (30 ft)',
      lineages: [],
      traits: ['Inserisci manualmente taglia, velocità e tratti nei dettagli.'],
      expertOnly: true
    }
  ];

  var CLASSES = [
    {
      id: 'guerriero',
      name: 'Guerriero',
      difficulty: 'Facilissima (Ideale neofiti)',
      beginnerPitch: 'Maestro d\'armi e armature: robusto, diretto e sempre utile in battaglia.',
      hitDie: 10,
      primary: 'Forza o Destrezza',
      abilityPriority: ['for', 'cos', 'des', 'sag', 'car', 'int'],
      saves: ['for', 'cos'],
      skillCount: 2,
      skillChoices: ['acrobazia', 'addestrare_animali', 'atletica', 'storia', 'intuizione', 'intimidire', 'persuasione', 'percezione', 'sopravvivenza'],
      defaultSkills: ['atletica', 'percezione'],
      armorProf: 'Tutte le armature, Scudi',
      weaponProf: 'Semplici, Da guerra',
      defaultArmorId: 'cotta_maglia',
      defaultShield: true,
      defaultWeapons: [
        { name: 'Spada Lunga', damage: '1d8 tagliente', ability: 'for', properties: 'Versatile (1d10)', mastery: 'Indebolire (Sap)', proficient: true },
        { name: 'Giavellotto', damage: '1d6 perforante', ability: 'for', properties: 'Lancio (9/36 m)', mastery: 'Rallentare (Slow)', proficient: true }
      ],
      hasWeaponMastery: true,
      casterType: 'none',
      castingAbility: null,
      subclasses: ['Maestro di Battaglia', 'Campione', 'Cavaliere Mistico', 'Guerriero Psi', 'Personalizzata'],
      keyFeatures: 'Stile di Combattimento, Recuperare Energie (azione bonus per curarti), Padronanza d\'Arma (3 armi).'
    },
    {
      id: 'barbaro',
      name: 'Barbaro',
      difficulty: 'Facilissima (Ideale neofiti)',
      beginnerPitch: 'Guerriero selvaggio che entra in Ira per resistere ai colpi e colpire durissimo.',
      hitDie: 12,
      primary: 'Forza',
      abilityPriority: ['for', 'cos', 'des', 'sag', 'car', 'int'],
      saves: ['for', 'cos'],
      skillCount: 2,
      skillChoices: ['addestrare_animali', 'atletica', 'intimidire', 'natura', 'percezione', 'sopravvivenza'],
      defaultSkills: ['atletica', 'sopravvivenza'],
      armorProf: 'Leggere, Medie, Scudi',
      weaponProf: 'Semplici, Da guerra',
      defaultArmorId: 'unarmored_barb',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Ascia Bipenne', damage: '1d12 tagliente', ability: 'for', properties: 'Pesante, A due mani', mastery: 'Fendere (Cleave)', proficient: true },
        { name: 'Giavellotto', damage: '1d6 perforante', ability: 'for', properties: 'Lancio (9/36 m)', mastery: 'Rallentare (Slow)', proficient: true }
      ],
      hasWeaponMastery: true,
      casterType: 'none',
      castingAbility: null,
      subclasses: ['Cammino del Berserker', 'Cammino del Cuore Selvaggio', 'Cammino dell\'Albero del Mondo', 'Cammino dello Zelota', 'Personalizzata'],
      keyFeatures: 'Ira (dimezza i danni fisici subiti e aumenta i danni in mischia), Difesa Senza Armatura (10 + DES + COS), Padronanza d\'Arma.'
    },
    {
      id: 'ladro',
      name: 'Ladro',
      difficulty: 'Facile (Ideale neofiti)',
      beginnerPitch: 'Agile, furtivo e pieno di risorse: eccelle nelle abilità e nei colpi precisi.',
      hitDie: 8,
      primary: 'Destrezza',
      abilityPriority: ['des', 'cos', 'int', 'sag', 'car', 'for'],
      saves: ['des', 'int'],
      skillCount: 4,
      skillChoices: ['acrobazia', 'atletica', 'inganno', 'intuizione', 'intimidire', 'indagare', 'percezione', 'persuasione', 'rapidita_mano', 'furtivita'],
      defaultSkills: ['furtivita', 'percezione', 'indagare', 'acrobazia'],
      armorProf: 'Leggere',
      weaponProf: 'Semplici, Da guerra Leggere o Accurate',
      defaultArmorId: 'cuoio',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Pugnale', damage: '1d4 perforante', ability: 'finesse', properties: 'Accurata, Leggera, Lancio', mastery: 'Taglio Rapido (Nick)', proficient: true },
        { name: 'Arco Corto', damage: '1d6 perforante', ability: 'des', properties: 'Munizioni (24/96 m)', mastery: 'Disturbare (Vex)', proficient: true }
      ],
      hasWeaponMastery: true,
      casterType: 'none',
      castingAbility: null,
      subclasses: ['Lama dell\'Anima', 'Assassino', 'Furfante', 'Mistificatore Arcano', 'Personalizzata'],
      keyFeatures: 'Attacco Furtivo (+1d6 danni extra se hai vantaggio o un alleato vicino), Maestria (2 abilità raddoppiate), Gergo Ladresco, Padronanza d\'Arma.'
    },
    {
      id: 'paladino',
      name: 'Paladino',
      difficulty: 'Media (Mischia + cure)',
      beginnerPitch: 'Cavaliere giurato con armatura pesante, tocco guaritore e primi incantesimi.',
      hitDie: 10,
      primary: 'Forza e Carisma',
      abilityPriority: ['for', 'car', 'cos', 'sag', 'des', 'int'],
      saves: ['sag', 'car'],
      skillCount: 2,
      skillChoices: ['atletica', 'intuizione', 'intimidire', 'medicina', 'persuasione', 'religione'],
      defaultSkills: ['persuasione', 'religione'],
      armorProf: 'Tutte le armature, Scudi',
      weaponProf: 'Semplici, Da guerra',
      defaultArmorId: 'cotta_maglia',
      defaultShield: true,
      defaultWeapons: [
        { name: 'Martello da Guerra', damage: '1d8 contundente', ability: 'for', properties: 'Versatile (1d10)', mastery: 'Spingere (Push)', proficient: true },
        { name: 'Giavellotto', damage: '1d6 perforante', ability: 'for', properties: 'Lancio (9/36 m)', mastery: 'Rallentare (Slow)', proficient: true }
      ],
      hasWeaponMastery: true,
      casterType: 'half',
      castingAbility: 'car',
      defaultCantrips: '',
      defaultSpells: 'Liv 1: Benedizione, Guarire Ferite, Scudo della Fede',
      subclasses: ['Giuramento di Devozione', 'Giuramento di Gloria', 'Giuramento degli Antichi', 'Giuramento di Vendetta', 'Personalizzata'],
      keyFeatures: 'Imposizione delle Mani (riserva di cure tattiche), Incantesimi dal Liv. 1 (2024!), Padronanza d\'Arma.'
    },
    {
      id: 'ranger',
      name: 'Ranger',
      difficulty: 'Media (Esploratore + arco)',
      beginnerPitch: 'Esploratore e cacciatore di frontiera: letale a distanza e con magia naturale.',
      hitDie: 10,
      primary: 'Destrezza e Saggezza',
      abilityPriority: ['des', 'sag', 'cos', 'int', 'for', 'car'],
      saves: ['for', 'des'],
      skillCount: 3,
      skillChoices: ['addestrare_animali', 'atletica', 'intuizione', 'indagare', 'natura', 'percezione', 'furtivita', 'sopravvivenza'],
      defaultSkills: ['percezione', 'sopravvivenza', 'furtivita'],
      armorProf: 'Leggere, Medie, Scudi',
      weaponProf: 'Semplici, Da guerra',
      defaultArmorId: 'cuoio_borchiato',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Arco Lungo', damage: '1d8 perforante', ability: 'des', properties: 'Munizioni (45/180 m)', mastery: 'Rallentare (Slow)', proficient: true },
        { name: 'Spada Corta', damage: '1d6 perforante', ability: 'finesse', properties: 'Accurata, Leggera', mastery: 'Disturbare (Vex)', proficient: true }
      ],
      hasWeaponMastery: true,
      casterType: 'half',
      castingAbility: 'sag',
      defaultCantrips: '',
      defaultSpells: 'Liv 1: Marchio del Cacciatore (sempre pronto), Bacche Benefiche, Parlare con gli Animali',
      subclasses: ['Cacciatore', 'Signore delle Bestie', 'Viandante Fatato', 'Cacciatore delle Tenebre', 'Personalizzata'],
      keyFeatures: 'Nemico Prescelto (Marchio del Cacciatore gratuito), Incantesimi dal Liv. 1 (2024!), Padronanza d\'Arma.'
    },
    {
      id: 'chierico',
      name: 'Chierico',
      difficulty: 'Media (Cure + magia divina)',
      beginnerPitch: 'Guida spirituale con armatura e scudo: cura gli alleati e lancia miracoli.',
      hitDie: 8,
      primary: 'Saggezza',
      abilityPriority: ['sag', 'cos', 'for', 'des', 'car', 'int'],
      saves: ['sag', 'car'],
      skillCount: 2,
      skillChoices: ['storia', 'intuizione', 'medicina', 'persuasione', 'religione'],
      defaultSkills: ['intuizione', 'medicina'],
      armorProf: 'Leggere, Medie, Scudi',
      weaponProf: 'Semplici',
      defaultArmorId: 'corazza_scaglie',
      defaultShield: true,
      defaultWeapons: [
        { name: 'Mazza', damage: '1d6 contundente', ability: 'for', properties: 'Semplice', mastery: '', proficient: true }
      ],
      hasWeaponMastery: false,
      casterType: 'full',
      castingAbility: 'sag',
      defaultCantrips: 'Fiamma Sacra, Guida, Taumaturgia',
      defaultSpells: 'Liv 1: Benedizione, Guarire Ferite, Parola Guaritrice, Dardo Guidato',
      subclasses: ['Dominio della Vita', 'Dominio della Luce', 'Dominio dell\'Inganno', 'Dominio della Guerra', 'Personalizzata'],
      keyFeatures: 'Ordine Divino (Protettore o Taumaturgo), Incantesimi Divini completi.'
    },
    {
      id: 'bardo',
      name: 'Bardo',
      difficulty: 'Media (Supporto + carisma)',
      beginnerPitch: 'Artista e narratore capace di ispirare il gruppo, persuadere chiunque e lanciare magie.',
      hitDie: 8,
      primary: 'Carisma',
      abilityPriority: ['car', 'des', 'cos', 'sag', 'int', 'for'],
      saves: ['des', 'car'],
      skillCount: 3,
      skillChoices: SKILLS.map(function (s) { return s.id; }),
      defaultSkills: ['persuasione', 'intrattenere', 'inganno'],
      armorProf: 'Leggere',
      weaponProf: 'Semplici',
      defaultArmorId: 'cuoio',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Pugnale', damage: '1d4 perforante', ability: 'finesse', properties: 'Accurata, Leggera', mastery: '', proficient: true }
      ],
      hasWeaponMastery: false,
      casterType: 'full',
      castingAbility: 'car',
      defaultCantrips: 'Beffa Crudele, Prestidigitazione',
      defaultSpells: 'Liv 1: Parola Guaritrice, Sussurri Dissonanti, Charme su Persone, Luminescenza',
      subclasses: ['Collegio della Sapienza', 'Collegio del Valore', 'Collegio del Fascino', 'Collegio della Danza', 'Personalizzata'],
      keyFeatures: 'Ispirazione Bardica (d6 da regalare agli alleati per aiutarli nei tiri!), Incantesimi Arcani.'
    },
    {
      id: 'monaco',
      name: 'Monaco',
      difficulty: 'Media (Arti marziali)',
      beginnerPitch: 'Combattente agile a mani nude: velocissimo, schiva e colpisce a raffica.',
      hitDie: 8,
      primary: 'Destrezza e Saggezza',
      abilityPriority: ['des', 'sag', 'cos', 'for', 'int', 'car'],
      saves: ['for', 'des'],
      skillCount: 2,
      skillChoices: ['acrobazia', 'atletica', 'storia', 'intuizione', 'religione', 'furtivita'],
      defaultSkills: ['acrobazia', 'furtivita'],
      armorProf: 'Nessuna (10 + DES + SAG)',
      weaponProf: 'Semplici, Da guerra Leggere',
      defaultArmorId: 'unarmored_monk',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Colpo Senz\'Armi', damage: '1d6 contundente', ability: 'finesse', properties: 'Arti Marziali', mastery: '', proficient: true },
        { name: 'Bastone Ferrato', damage: '1d6 contundente', ability: 'finesse', properties: 'Versatile (1d8)', mastery: '', proficient: true }
      ],
      hasWeaponMastery: false,
      casterType: 'none',
      castingAbility: null,
      subclasses: ['Guerriero della Mano Aperta', 'Guerriero dell\'Ombra', 'Guerriero della Misericordia', 'Guerriero degli Elementi', 'Personalizzata'],
      keyFeatures: 'Arti Marziali (colpo bonus senz\'armi 1d6 in 2024!), Difesa Senza Armatura.'
    },
    {
      id: 'druido',
      name: 'Druido',
      difficulty: 'Media-Avanzata (Magia natura)',
      beginnerPitch: 'Custode della natura selvatica: manipola elementi, cura e invoca forze primordiali.',
      hitDie: 8,
      primary: 'Saggezza',
      abilityPriority: ['sag', 'cos', 'des', 'int', 'car', 'for'],
      saves: ['int', 'sag'],
      skillCount: 2,
      skillChoices: ['arcano', 'addestrare_animali', 'intuizione', 'medicina', 'natura', 'percezione', 'religione', 'sopravvivenza'],
      defaultSkills: ['natura', 'percezione'],
      armorProf: 'Leggere, Scudi',
      weaponProf: 'Semplici',
      defaultArmorId: 'cuoio',
      defaultShield: true,
      defaultWeapons: [
        { name: 'Bastone Ferrato', damage: '1d6 contundente', ability: 'for', properties: 'Versatile (1d8)', mastery: '', proficient: true }
      ],
      hasWeaponMastery: false,
      casterType: 'full',
      castingAbility: 'sag',
      defaultCantrips: 'Artificio Druidico, Prodursi Fiamma',
      defaultSpells: 'Liv 1: Intralciare, Parola Guaritrice, Parlare con gli Animali, Onda Tonante',
      subclasses: ['Circolo della Terra', 'Circolo della Luna', 'Circolo del Mare', 'Circolo delle Stelle', 'Personalizzata'],
      keyFeatures: 'Druidico, Ordine Primordiale (Mago o Custode), Incantesimi Primevi.'
    },
    {
      id: 'stregone',
      name: 'Stregone',
      difficulty: 'Media-Avanzata (Magia innata)',
      beginnerPitch: 'La magia scorre nel tuo sangue: pochi incantesimi ma esplosivi e istintivi.',
      hitDie: 6,
      primary: 'Carisma',
      abilityPriority: ['car', 'cos', 'des', 'sag', 'int', 'for'],
      saves: ['cos', 'car'],
      skillCount: 2,
      skillChoices: ['arcano', 'inganno', 'intuizione', 'intimidire', 'persuasione', 'religione'],
      defaultSkills: ['arcano', 'persuasione'],
      armorProf: 'Nessuna',
      weaponProf: 'Semplici',
      defaultArmorId: 'none',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Pugnale', damage: '1d4 perforante', ability: 'finesse', properties: 'Accurata, Lancio', mastery: '', proficient: true }
      ],
      hasWeaponMastery: false,
      casterType: 'full',
      castingAbility: 'car',
      defaultCantrips: 'Dardo di Fuoco, Luce, Mano Magica, Prestidigitazione',
      defaultSpells: 'Liv 1: Scudo, Dardo Incantato',
      subclasses: ['Stregoneria Draconica', 'Magia Selvaggia', 'Stregoneria Aberrante', 'Stregoneria Meccanica', 'Personalizzata'],
      keyFeatures: 'Stregoneria Innata (liv. 1: +1 CD e vantaggio agli attacchi magici per 1 minuto).'
    },
    {
      id: 'warlock',
      name: 'Warlock',
      difficulty: 'Media-Avanzata (Patto arcano)',
      beginnerPitch: 'Potere oscuro o fatato concesso da un Patrono misterioso e il raggio arcano più affidabile del gioco.',
      hitDie: 8,
      primary: 'Carisma',
      abilityPriority: ['car', 'cos', 'des', 'sag', 'int', 'for'],
      saves: ['sag', 'car'],
      skillCount: 2,
      skillChoices: ['arcano', 'inganno', 'storia', 'intimidire', 'indagare', 'natura', 'religione'],
      defaultSkills: ['arcano', 'inganno'],
      armorProf: 'Leggere',
      weaponProf: 'Semplici',
      defaultArmorId: 'cuoio',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Pugnale', damage: '1d4 perforante', ability: 'finesse', properties: 'Accurata, Leggera', mastery: '', proficient: true }
      ],
      hasWeaponMastery: false,
      casterType: 'pact',
      castingAbility: 'car',
      defaultCantrips: 'Deflagrazione Occulta, Illusione Minore',
      defaultSpells: 'Liv 1: Sortilegio (Hex), Armatura di Agathys',
      subclasses: ['Patrono Fatato', 'Patrono Immondo', 'Patrono Grande Antico', 'Patrono Celeste', 'Personalizzata'],
      keyFeatures: 'Suppliche Occulte dal Liv. 1, Magia del Patto (ricarica gli slot anche a Riposo Breve).'
    },
    {
      id: 'mago',
      name: 'Mago',
      difficulty: 'Avanzata (Tanti incantesimi)',
      beginnerPitch: 'Genio dello studio arcano: fragile fisicamente, ma ha un incantesimo per ogni situazione.',
      hitDie: 6,
      primary: 'Intelligenza',
      abilityPriority: ['int', 'cos', 'des', 'sag', 'car', 'for'],
      saves: ['int', 'sag'],
      skillCount: 2,
      skillChoices: ['arcano', 'storia', 'intuizione', 'indagare', 'medicina', 'religione'],
      defaultSkills: ['arcano', 'indagare'],
      armorProf: 'Nessuna',
      weaponProf: 'Semplici',
      defaultArmorId: 'none',
      defaultShield: false,
      defaultWeapons: [
        { name: 'Bastone Ferrato', damage: '1d6 contundente', ability: 'for', properties: 'Versatile', mastery: '', proficient: true }
      ],
      hasWeaponMastery: false,
      casterType: 'full',
      castingAbility: 'int',
      defaultCantrips: 'Dardo di Fuoco, Luce, Mano Magica',
      defaultSpells: 'Liv 1: Scudo, Armatura Magica, Dardo Incantato, Individuazione del Magico',
      subclasses: ['Invocatore', 'Abiuratore', 'Divinatore', 'Illusionista', 'Personalizzata'],
      keyFeatures: 'Recupero Arcano (recupera slot a Riposo Breve), Adepto Rituale.'
    },
    {
      id: 'custom',
      name: 'Classe Personalizzata / Homebrew',
      difficulty: 'Solo Esperto',
      beginnerPitch: 'Definisci una classe personalizzata con il Master.',
      hitDie: 8,
      primary: 'A scelta',
      abilityPriority: ['for', 'cos', 'des', 'sag', 'car', 'int'],
      saves: ['for', 'cos'],
      skillCount: 2,
      skillChoices: SKILLS.map(function (s) { return s.id; }),
      defaultSkills: ['atletica', 'percezione'],
      armorProf: 'A scelta',
      weaponProf: 'A scelta',
      defaultArmorId: 'none',
      defaultShield: false,
      defaultWeapons: [],
      hasWeaponMastery: true,
      casterType: 'full',
      castingAbility: 'int',
      subclasses: ['Personalizzata'],
      keyFeatures: 'Imposta dado vita, tiri salvezza, competenze e privilegi liberamente.',
      expertOnly: true
    }
  ];

  var ORIGIN_FEATS = [
    { id: 'allerta', name: 'Allerta', summary: 'Aggiungi il Bonus di Competenza all\'Iniziativa; puoi scambiare iniziativa con un alleato.', effectKey: 'alert' },
    { id: 'artigiano', name: 'Artigiano', summary: 'Competenza in 3 Strumenti da Artigiano; 20% di sconto sugli acquisti.' },
    { id: 'guaritore', name: 'Guaritore', summary: 'Con una borsa da guaritore curi i compagni in modo più efficace.' },
    { id: 'fortunato', name: 'Fortunato', summary: 'Punti Fortuna per ritirare tiri importanti o far ritirare un nemico.' },
    { id: 'iniziato_magia', name: 'Iniziato alla Magia', summary: 'Conosci 2 trucchetti extra e 1 incantesimo di 1° livello gratis 1 volta al giorno.', grantsMagic: true },
    { id: 'musicista', name: 'Musicista', summary: 'Competenza in 3 strumenti musicali; dopo i riposi ispiri gli alleati.' },
    { id: 'aggressore_selvaggio', name: 'Aggressore Selvaggio', summary: 'Una volta per turno puoi tirare due volte i dadi danno di un\'arma e scegliere il migliore.' },
    { id: 'abile', name: 'Abile', summary: 'Ottieni competenza in 3 abilità o strumenti extra.' },
    { id: 'rissoso_taverna', name: 'Rissoso da Taverna', summary: 'Pugni migliorati (1d4 + FOR) e competenza con armi improvvisate.' },
    { id: 'robusto', name: 'Robusto', summary: 'I tuoi Punti Ferita massimi aumentano di +2 per ogni livello.', hpPerLevelBonus: 2 },
    { id: 'custom', name: 'Talento Personalizzato', summary: 'Descrivi il talento scelto o concordato con il Master.' }
  ];

  var BACKGROUNDS = [
    { id: 'soldato', name: 'Soldato', shortDesc: 'Addestrato tra ranghi, marce e campi di battaglia.', abilities: ['for', 'des', 'cos'], featId: 'aggressore_selvaggio', skills: ['atletica', 'intimidire'], tool: 'Set da Gioco', gear: 'Lancia, arco corto + 20 frecce, borsa da guaritore, 14 mo' },
    { id: 'guardia', name: 'Guardia', shortDesc: 'Ex sentinella cittadina o pattuglia di confine, occhio sempre attento.', abilities: ['for', 'int', 'sag'], featId: 'allerta', skills: ['atletica', 'percezione'], tool: 'Set da Gioco', gear: 'Lancia, lanterna schermabile, manette, 12 mo' },
    { id: 'guida', name: 'Guida', shortDesc: 'Conosci i sentieri selvaggi e sai sopravvivere lontano dalle città.', abilities: ['des', 'cos', 'sag'], featId: 'iniziato_magia', skills: ['furtivita', 'sopravvivenza'], tool: 'Strumenti da Cartografo', gear: 'Arco corto, strumenti da cartografo, tenda, giaciglio, 3 mo' },
    { id: 'accolito', name: 'Accolito', shortDesc: 'Cresciuto al servizio di un tempio o di un antico ordine.', abilities: ['int', 'sag', 'car'], featId: 'iniziato_magia', skills: ['intuizione', 'religione'], tool: 'Scorte da Calligrafo', gear: 'Simbolo sacro, libro di preghiere, vesti comuni, 8 mo' },
    { id: 'criminale', name: 'Criminale', shortDesc: 'Passato nei vicoli ombrosi tra scassi, favori e fughe rapide.', abilities: ['des', 'cos', 'int'], featId: 'allerta', skills: ['rapidita_mano', 'furtivita'], tool: 'Arnesi da Scasso', gear: '2 pugnali, arnesi da scasso, piede di porco, 16 mo' },
    { id: 'saggio', name: 'Saggio', shortDesc: 'Studioso curioso tra biblioteche, pergamene e misteri.', abilities: ['cos', 'int', 'sag'], featId: 'iniziato_magia', skills: ['arcano', 'storia'], tool: 'Scorte da Calligrafo', gear: 'Bastone ferrato, scorte da calligrafo, libro di storia, 8 mo' },
    { id: 'nobile', name: 'Nobile', shortDesc: 'Cresciuto tra etichetta, casate influenti e intrighi di corte.', abilities: ['for', 'int', 'car'], featId: 'abile', skills: ['storia', 'persuasione'], tool: 'Set da Gioco', gear: 'Abiti pregiati, sigillo di casata, profumo, 29 mo' },
    { id: 'contadino', name: 'Contadino', shortDesc: 'Vita semplice, lavoro duro e tempra d\'acciaio.', abilities: ['for', 'cos', 'sag'], featId: 'robusto', skills: ['addestrare_animali', 'natura'], tool: 'Attrezzi da Falegname', gear: 'Pala, borsa da guaritore, pentola di ferro, 30 mo' },
    { id: 'intrattenitore', name: 'Intrattenitore', shortDesc: 'Artista girovago abituato a piazze, taverne e applausi.', abilities: ['for', 'des', 'car'], featId: 'musicista', skills: ['acrobazia', 'intrattenere'], tool: 'Strumento Musicale', gear: 'Strumento musicale, costumi di scena, specchio, 11 mo' },
    { id: 'mercante', name: 'Mercante', shortDesc: 'Abile trattatore di carovane, rotte e affari.', abilities: ['cos', 'int', 'car'], featId: 'fortunato', skills: ['addestrare_animali', 'persuasione'], tool: 'Strumenti da Navigatore', gear: 'Strumenti da navigatore, borse da viaggio, 22 mo' },
    { id: 'eremita', name: 'Eremita', shortDesc: 'Anni di solitudine lontano dal mondo tra riflessione e silenzio.', abilities: ['cos', 'sag', 'car'], featId: 'guaritore', skills: ['medicina', 'religione'], tool: 'Borsa da Erborista', gear: 'Borsa da erborista, lampada, olio, diario, 16 mo' },
    { id: 'marinaio', name: 'Marinaio', shortDesc: 'Uomo o donna di mare tra tempeste, porti e taverne.', abilities: ['for', 'des', 'sag'], featId: 'rissoso_taverna', skills: ['acrobazia', 'percezione'], tool: 'Strumenti da Navigatore', gear: 'Pugnale, corda, strumenti da navigatore, 20 mo' },
    { id: 'artigiano', name: 'Artigiano', shortDesc: 'Maestro di bottega abile a costruire, riparare e valutare.', abilities: ['for', 'des', 'int'], featId: 'artigiano', skills: ['indagare', 'persuasione'], tool: 'Strumenti da Artigiano', gear: 'Strumenti da artigiano, abiti da viaggio, 32 mo' },
    { id: 'ciarlatano', name: 'Ciarlatano', shortDesc: 'Maestro di raggiri, identità false e battuta pronta.', abilities: ['des', 'cos', 'car'], featId: 'abile', skills: ['inganno', 'rapidita_mano'], tool: 'Trucchi da Camuffamento', gear: 'Trucchi da camuffamento, abiti pregiati, 15 mo' },
    { id: 'scriba', name: 'Scriba', shortDesc: 'Archivista preciso abituato a decifrare mappe e documenti.', abilities: ['des', 'int', 'sag'], featId: 'abile', skills: ['indagare', 'percezione'], tool: 'Scorte da Calligrafo', gear: 'Scorte da calligrafo, lampada, olio, pergamene, 23 mo' },
    { id: 'monello', name: 'Monello', shortDesc: 'Cresciuto per strada, agile e sveglio a cogliere ogni occasione.', abilities: ['des', 'sag', 'car'], featId: 'fortunato', skills: ['intuizione', 'furtivita'], tool: 'Arnesi da Scasso', gear: '2 pugnali, arnesi da scasso, abiti semplici, 18 mo' },
    { id: 'custom', name: 'Background Personalizzato', shortDesc: 'Solo per chi vuole inventare un passato su misura con il Master.', abilities: ['for', 'des', 'cos', 'int', 'sag', 'car'], featId: 'custom', skills: [], tool: 'A scelta', gear: 'Equipaggiamento concordato con il Master', expertOnly: true }
  ];

  var ARMORS = [
    { id: 'none', name: 'Nessuna armatura (10 + DES)', type: 'none', baseAc: 10, maxDex: 99, stealthDisadv: false, minStr: 0 },
    { id: 'unarmored_barb', name: 'Difesa Senza Armatura — Barbaro (10 + DES + COS)', type: 'unarmored_barb', baseAc: 10, maxDex: 99, stealthDisadv: false, minStr: 0 },
    { id: 'unarmored_monk', name: 'Difesa Senza Armatura — Monaco (10 + DES + SAG)', type: 'unarmored_monk', baseAc: 10, maxDex: 99, stealthDisadv: false, minStr: 0 },
    { id: 'cuoio', name: 'Cuoio (CA 11 + DES)', type: 'light', baseAc: 11, maxDex: 99, stealthDisadv: false, minStr: 0 },
    { id: 'cuoio_borchiato', name: 'Cuoio Borchiato (CA 12 + DES)', type: 'light', baseAc: 12, maxDex: 99, stealthDisadv: false, minStr: 0 },
    { id: 'pelle', name: 'Armatura di Pelle (CA 12 + DES max 2)', type: 'medium', baseAc: 12, maxDex: 2, stealthDisadv: false, minStr: 0 },
    { id: 'giaco_maglia', name: 'Giaco di Maglia (CA 13 + DES max 2)', type: 'medium', baseAc: 13, maxDex: 2, stealthDisadv: false, minStr: 0 },
    { id: 'corazza_scaglie', name: 'Corazza a Scaglie (CA 14 + DES max 2, svant. Furtività)', type: 'medium', baseAc: 14, maxDex: 2, stealthDisadv: true, minStr: 0 },
    { id: 'corazza_piastre', name: 'Corazza di Piastre (CA 14 + DES max 2)', type: 'medium', baseAc: 14, maxDex: 2, stealthDisadv: false, minStr: 0 },
    { id: 'mezza_armatura', name: 'Mezza Armatura (CA 15 + DES max 2, svant. Furtività)', type: 'medium', baseAc: 15, maxDex: 2, stealthDisadv: true, minStr: 0 },
    { id: 'cotta_maglia', name: 'Cotta di Maglia (CA 16, FOR 13, svant. Furtività)', type: 'heavy', baseAc: 16, maxDex: 0, stealthDisadv: true, minStr: 13 },
    { id: 'armatura_completa', name: 'Armatura Completa (CA 18, FOR 15, svant. Furtività)', type: 'heavy', baseAc: 18, maxDex: 0, stealthDisadv: true, minStr: 15 }
  ];

  var WEAPON_PRESETS = [
    { name: 'Pugnale', damage: '1d4 perforante', ability: 'finesse', properties: 'Accurata, Leggera, Lancio (6/18 m)', mastery: 'Taglio Rapido (Nick)' },
    { name: 'Spada Corta', damage: '1d6 perforante', ability: 'finesse', properties: 'Accurata, Leggera', mastery: 'Disturbare (Vex)' },
    { name: 'Stocco', damage: '1d8 perforante', ability: 'finesse', properties: 'Accurata', mastery: 'Disturbare (Vex)' },
    { name: 'Spada Lunga', damage: '1d8 tagliente (1d10 a 2 mani)', ability: 'for', properties: 'Versatile', mastery: 'Indebolire (Sap)' },
    { name: 'Spadone', damage: '2d6 tagliente', ability: 'for', properties: 'Pesante, A due mani', mastery: 'Sfiorare (Graze)' },
    { name: 'Ascia Bipenne', damage: '1d12 tagliente', ability: 'for', properties: 'Pesante, A due mani', mastery: 'Fendere (Cleave)' },
    { name: 'Ascia da Guerra', damage: '1d8 tagliente (1d10 a 2 mani)', ability: 'for', properties: 'Versatile', mastery: 'Sbilanciare (Topple)' },
    { name: 'Martello da Guerra', damage: '1d8 contundente (1d10 a 2 mani)', ability: 'for', properties: 'Versatile', mastery: 'Spingere (Push)' },
    { name: 'Lancia', damage: '1d6 perforante (1d8 a 2 mani)', ability: 'for', properties: 'Lancio (6/18 m), Versatile', mastery: 'Indebolire (Sap)' },
    { name: 'Mazza', damage: '1d6 contundente', ability: 'for', properties: 'Semplice', mastery: 'Indebolire (Sap)' },
    { name: 'Bastone Ferrato', damage: '1d6 contundente (1d8 a 2 mani)', ability: 'for', properties: 'Versatile', mastery: 'Sbilanciare (Topple)' },
    { name: 'Giavellotto', damage: '1d6 perforante', ability: 'for', properties: 'Lancio (9/36 m)', mastery: 'Rallentare (Slow)' },
    { name: 'Arco Corto', damage: '1d6 perforante', ability: 'des', properties: 'Munizioni (24/96 m), A due mani', mastery: 'Disturbare (Vex)' },
    { name: 'Arco Lungo', damage: '1d8 perforante', ability: 'des', properties: 'Munizioni (45/180 m), Pesante', mastery: 'Rallentare (Slow)' },
    { name: 'Balestra Leggera', damage: '1d8 perforante', ability: 'des', properties: 'Munizioni (24/96 m), Ricarica', mastery: 'Rallentare (Slow)' }
  ];

  var FULL_CASTER_SLOTS = {
    1: { 1: 2 }, 2: { 1: 3 }, 3: { 1: 4, 2: 2 }, 4: { 1: 4, 2: 3 }, 5: { 1: 4, 2: 3, 3: 2 },
    6: { 1: 4, 2: 3, 3: 3 }, 7: { 1: 4, 2: 3, 3: 3, 4: 1 }, 8: { 1: 4, 2: 3, 3: 3, 4: 2 },
    9: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 }, 10: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 },
    11: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1 }, 12: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1 },
    13: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1 }, 14: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1 },
    15: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1 }, 16: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1 },
    17: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1, 9: 1 }, 18: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 1, 7: 1, 8: 1, 9: 1 },
    19: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 1, 8: 1, 9: 1 }, 20: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 1, 9: 1 }
  };

  var HALF_CASTER_SLOTS = {
    1: { 1: 2 }, 2: { 1: 2 }, 3: { 1: 3 }, 4: { 1: 3 }, 5: { 1: 4, 2: 2 },
    6: { 1: 4, 2: 2 }, 7: { 1: 4, 2: 3 }, 8: { 1: 4, 2: 3 }, 9: { 1: 4, 2: 3, 3: 2 },
    10: { 1: 4, 2: 3, 3: 2 }, 11: { 1: 4, 2: 3, 3: 3 }, 12: { 1: 4, 2: 3, 3: 3 },
    13: { 1: 4, 2: 3, 3: 3, 4: 1 }, 14: { 1: 4, 2: 3, 3: 3, 4: 1 }, 15: { 1: 4, 2: 3, 3: 3, 4: 2 },
    16: { 1: 4, 2: 3, 3: 3, 4: 2 }, 17: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 }, 18: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 },
    19: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 }, 20: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 }
  };

  var PACT_SLOTS = {
    1: { count: 1, level: 1 }, 2: { count: 2, level: 1 }, 3: { count: 2, level: 2 },
    4: { count: 2, level: 2 }, 5: { count: 2, level: 3 }, 6: { count: 2, level: 3 },
    7: { count: 2, level: 4 }, 8: { count: 2, level: 4 }, 9: { count: 2, level: 5 },
    10: { count: 2, level: 5 }, 11: { count: 3, level: 5 }, 12: { count: 3, level: 5 },
    13: { count: 3, level: 5 }, 14: { count: 3, level: 5 }, 15: { count: 3, level: 5 },
    16: { count: 3, level: 5 }, 17: { count: 4, level: 5 }, 18: { count: 4, level: 5 },
    19: { count: 4, level: 5 }, 20: { count: 4, level: 5 }
  };

  // 16 Temi Mescolati (6 fantasy positivi + 10 sottili di tensione, in ordine alternato naturale)
  var CALIBRATION_THEMES = [
    { id: 'taverne_compagnia', kind: 'positive', label: 'Taverne vivaci, feste e dialoghi brillanti', desc: 'Brindisi, gare di bevute, mercati affollati e battute con i compagni.' },
    { id: 'oscurita_isolamento', kind: 'tension', label: 'Esplorazione al buio o separati dal gruppo', desc: 'Torce che tremolano, caverne senza luce o momenti in solitaria.' },
    { id: 'enigmi_tesori', kind: 'positive', label: 'Enigmi antichi, mappe e caccia ai tesori', desc: 'Stanze segrete, indovinelli su porte di pietra e reliquie dimenticate.' },
    { id: 'spazi_stretti', kind: 'tension', label: 'Passaggi segreti angusti e sotterranei chiusi', desc: 'Cunicoli stretti, catacombe antiche o porte sigillate alle spalle.' },
    { id: 'eroismo_epico', kind: 'positive', label: 'Momenti eroici, duelli e grandi imprese', desc: 'Cariche gloriose, salvare innocenti e sconfiggere mostri leggendari.' },
    { id: 'insetti_ragni', kind: 'tension', label: 'Ragnatele, sciami e creature striscianti', desc: 'Boschi infestati, ragni giganti o piccoli sciami nelle rovine.' },
    { id: 'magia_meraviglia', kind: 'positive', label: 'Magia meravigliosa e incontri fatati', desc: 'Boschi incantati, biblioteche volanti, portali e creature straordinarie.' },
    { id: 'essere_osservati', kind: 'tension', label: 'Sensazione di essere seguiti o osservati', desc: 'Ombre che si muovono tra gli alberi, passi dietro di voi o sguardi invisibili.' },
    { id: 'acque_profonde', kind: 'tension', label: 'Viaggi per mare, nebbia e abissi profondi', desc: 'Navigare nella bruma, relitti sommersi o acque scure senza fondo.' },
    { id: 'legami_animali', kind: 'positive', label: 'Compagni animali, mentori e amicizie sincere', desc: 'Legami profondi con animali fedeli, alleati leali o famiglie adottive.' },
    { id: 'mente_alterata', kind: 'tension', label: 'Illusioni, sogni vividi e dubbi sui propri sensi', desc: 'Incantesimi che confondono la vista, echi o voci difficili da distinguere.' },
    { id: 'specchi_identita', kind: 'tension', label: 'Mutaforma, sosia e identità segrete', desc: 'Riflessi strani, doppelgänger o personaggi che nascondono il proprio vero volto.' },
    { id: 'indagini_misteri', kind: 'positive', label: 'Indagini cittadine e misteri da risolvere', desc: 'Raccogliere indizi, interrogare testimoni e scoprire chi c\'è dietro un intrigo.' },
    { id: 'tradimento_fiducia', kind: 'tension', label: 'Segreti, doppi giochi e fiducia messa alla prova', desc: 'PNG ambigui con doppi fini o dilemmi morali dentro il gruppo.' },
    { id: 'silenzi_suoni', kind: 'tension', label: 'Atmosfere sospese, silenzi e suoni improvvisi', desc: 'Vento tra le rovine, campane lontane o colpi dietro una porta chiusa.' },
    { id: 'pericolo_cari', kind: 'tension', label: 'Sorti in bilico per persone care o compagni', desc: 'Missioni di salvataggio dove un amico o un familiare rischia molto.' },
    { id: 'malattia_ferite', kind: 'tension', label: 'Veleni, maledizioni e ferite realistiche', desc: 'Descrizioni crude di ferite di battaglia, piaghe o veleni persistenti.' },
    { id: 'altezze_vertigini', kind: 'tension', label: 'Ponti sospesi, torri alte e strapiombi', desc: 'Scalate su scogliere ventose, passerelle strette o dirupi nella nebbia.' }
  ];

  var STORY_PROMPTS = {
    origins: [
      'Cresciuto in un piccolo villaggio di confine aiutando la famiglia in bottega.',
      'Orfano cresciuto tra i vicoli di una grande città portuale.',
      'Allievo ribelle di una vecchia accademia o di un ordine di cavalieri.'
    ],
    callToAdventure: [
      'Vuole guadagnare abbastanza oro da saldare un debito di famiglia.',
      'Sta cercando una persona cara partita mesi fa e mai tornata.',
      'Vuole dimostrare al mondo (e a sé stesso) di valere qualcosa.'
    ],
    happyMemory: [
      'Le feste di raccolto d\'autunno con musica, sidro caldo e lanterne accese.',
      'Il giorno in cui ha ricevuto la sua prima arma o il suo primo libro di magie.',
      'Una notte serena attorno al fuoco con un vecchio amico fidato.'
    ]
  };

  var PORTRAIT_TRAIT_CHIPS = [
    { id: 'scar_face', label: 'Cicatrice sul volto', en: 'visible scar across the face' },
    { id: 'tattoos_runic', label: 'Tatuaggi runici / tribali', en: 'intricate runic and tribal tattoos' },
    { id: 'eyepatch', label: 'Benda su un occhio', en: 'wearing a leather eyepatch' },
    { id: 'heterochromia', label: 'Occhi di colore diverso', en: 'heterochromia eyes of two different colors' },
    { id: 'freckles', label: 'Lentiggini', en: 'natural freckles on face' },
    { id: 'braided_beard', label: 'Barba intrecciata', en: 'long braided beard' },
    { id: 'white_hair', label: 'Capelli bianchi / argentei', en: 'striking silver white hair' },
    { id: 'glasses_monocle', label: 'Occhiali / monocolo', en: 'wearing brass spectacles or monocle' },
    { id: 'earrings', label: 'Orecchini o piercing', en: 'gold and silver earrings and piercings' },
    { id: 'hooded_cloak', label: 'Cappuccio / mantello logoro', en: 'wearing a weathered hooded travel cloak' },
    { id: 'amulet', label: 'Amuleto o medaglione', en: 'ornate ancient amulet around the neck' },
    { id: 'scar_neck_hand', label: 'Cicatrice su collo o mano', en: 'visible battle scars on neck and hands' }
  ];

  var ALIGNMENTS = [
    'Legale Buono', 'Neutrale Buono', 'Caotico Buono',
    'Legale Neutrale', 'Neutrale Puro', 'Caotico Neutrale',
    'Legale Malvagio', 'Neutrale Malvagio', 'Caotico Malvagio',
    'Da definire in gioco'
  ];

  FE.DATA = {
    ABILITIES: ABILITIES,
    GLOSSARY: GLOSSARY,
    SKILLS: SKILLS,
    SPECIES: SPECIES,
    CLASSES: CLASSES,
    ORIGIN_FEATS: ORIGIN_FEATS,
    BACKGROUNDS: BACKGROUNDS,
    ARMORS: ARMORS,
    WEAPON_PRESETS: WEAPON_PRESETS,
    FULL_CASTER_SLOTS: FULL_CASTER_SLOTS,
    HALF_CASTER_SLOTS: HALF_CASTER_SLOTS,
    PACT_SLOTS: PACT_SLOTS,
    CALIBRATION_THEMES: CALIBRATION_THEMES,
    STORY_PROMPTS: STORY_PROMPTS,
    PORTRAIT_TRAIT_CHIPS: PORTRAIT_TRAIT_CHIPS,
    ALIGNMENTS: ALIGNMENTS
  };
})(window);
