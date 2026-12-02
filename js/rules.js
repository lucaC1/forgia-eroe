/* ==========================================================================
   Forgia dell'Eroe — Motore di Calcolo D&D 5e (2024) + Auto-Build Neofiti
   ========================================================================== */

(function (global) {
  'use strict';

  var FE = (global.ForgiaEroe = global.ForgiaEroe || {});
  var STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

  function abilityMod(score) {
    var n = Number(score);
    if (!Number.isFinite(n)) n = 10;
    return Math.floor((n - 10) / 2);
  }

  function formatMod(mod) {
    var n = Number(mod) || 0;
    return n >= 0 ? '+' + n : String(n);
  }

  function proficiencyBonus(level) {
    var lvl = Math.max(1, Math.min(20, Number(level) || 1));
    return Math.ceil(lvl / 4) + 1;
  }

  function roll4d6DropLowest() {
    var results = [];
    for (var i = 0; i < 6; i++) {
      var rolls = [];
      for (var d = 0; d < 4; d++) {
        rolls.push(Math.floor(Math.random() * 6) + 1);
      }
      var minVal = Math.min.apply(null, rolls);
      var dropIdx = rolls.indexOf(minVal);
      var sum = rolls.reduce(function (acc, v) { return acc + v; }, 0) - minVal;
      results.push({ rolls: rolls, droppedIndex: dropIdx, dropped: minVal, total: sum });
    }
    results.sort(function (a, b) { return b.total - a.total; });
    return results;
  }

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function computeBackgroundBonuses(abilitiesState) {
    var bonus = { for: 0, des: 0, cos: 0, int: 0, sag: 0, car: 0 };
    if (abilitiesState.bgMode === '1-1-1') {
      var arr = Array.isArray(abilitiesState.bgTriple) ? abilitiesState.bgTriple : [];
      arr.slice(0, 3).forEach(function (id) {
        if (bonus[id] !== undefined) bonus[id] += 1;
      });
    } else {
      if (abilitiesState.bgPlus2 && bonus[abilitiesState.bgPlus2] !== undefined) {
        bonus[abilitiesState.bgPlus2] += 2;
      }
      if (
        abilitiesState.bgPlus1 &&
        abilitiesState.bgPlus1 !== abilitiesState.bgPlus2 &&
        bonus[abilitiesState.bgPlus1] !== undefined
      ) {
        bonus[abilitiesState.bgPlus1] += 1;
      }
    }
    return bonus;
  }

  /**
   * Auto-configura caratteristiche, competenze, equipaggiamento e magie di Livello 1
   * in base a Specie, Classe e Background scelti (usato da modalità Guidata e bottone Auto in Semplice).
   */
  function applyQuickBuild(state, options) {
    var opts = options || {};
    var cl = findById(FE.DATA.CLASSES, state.build.classId) || FE.DATA.CLASSES[0];
    var bg = findById(FE.DATA.BACKGROUNDS, state.build.backgroundId) || FE.DATA.BACKGROUNDS[0];

    // 1. Serie Standard ordinata secondo la priorità della classe
    var prio = cl.abilityPriority || ['for', 'cos', 'des', 'sag', 'car', 'int'];
    prio.forEach(function (abId, idx) {
      state.abilities.base[abId] = STANDARD_ARRAY[idx] !== undefined ? STANDARD_ARRAY[idx] : 10;
    });
    state.abilities.method = 'standard';

    // 2. Bonus Background (+2 / +1 sulle 2 caratteristiche del background più utili alla classe)
    var bgPool = (bg.abilities && bg.abilities.length >= 2) ? bg.abilities.slice() : prio.slice(0, 3);
    bgPool.sort(function (a, b) {
      return prio.indexOf(a) - prio.indexOf(b);
    });
    state.abilities.bgMode = '2-1';
    state.abilities.bgPlus2 = bgPool[0] || prio[0];
    state.abilities.bgPlus1 = bgPool[1] || prio[1];
    state.abilities.bgTriple = bgPool.slice(0, 3);

    if (opts.onlyAbilities) return;

    // 3. Classe, Dado Vita, Salvezze, Talento Origine
    state.build.hitDie = cl.hitDie;
    state.build.originFeatId = bg.featId || 'allerta';
    state.combat.saveProficiencies = cl.saves.slice();

    // 4. Abilità (Background + Classe, evitando sovrapposizioni)
    var newSkills = {};
    (bg.skills || []).forEach(function (skId) { newSkills[skId] = 1; });
    var addedFromClass = 0;
    var needed = cl.skillCount || 2;
    var candidates = (cl.defaultSkills || []).concat(cl.skillChoices || []);
    for (var i = 0; i < candidates.length && addedFromClass < needed; i++) {
      var sk = candidates[i];
      if (!newSkills[sk]) {
        newSkills[sk] = 1;
        addedFromClass++;
      }
    }
    if (state.identity.speciesId === 'umano' && !newSkills.percezione) {
      newSkills.percezione = 1;
    } else if (state.identity.speciesId === 'umano' && !newSkills.intuizione) {
      newSkills.intuizione = 1;
    }
    if (cl.id === 'ladro') {
      if (newSkills.furtivita) newSkills.furtivita = 2;
      if (newSkills.percezione) newSkills.percezione = 2;
    }
    state.combat.skills = newSkills;
    state.combat.tools = bg.tool || 'Nessuno';

    // 5. Difesa & Armi
    state.combat.hpMode = 'auto';
    state.combat.armorId = cl.defaultArmorId || 'none';
    state.combat.shield = Boolean(cl.defaultShield);
    state.gear.weapons = (cl.defaultWeapons || []).map(function (w) {
      return Object.assign({}, w);
    });
    state.gear.features = cl.keyFeatures || '';
    state.gear.inventory = 'Zaino da avventuriero, razioni, torce, corda, otre. ' + (bg.gear || '');

    // 6. Magia Livello 1
    state.magic.enabled = cl.casterType !== 'none' || bg.featId === 'iniziato_magia';
    if (cl.castingAbility) {
      state.magic.castingAbility = cl.castingAbility;
    }
    state.magic.cantrips = cl.defaultCantrips || (bg.featId === 'iniziato_magia' ? 'Luce, Guida' : '');
    state.magic.spells = cl.defaultSpells || (bg.featId === 'iniziato_magia' ? 'Liv 1 (1/giorno): Dardo Incantato o Guarire Ferite' : '');
  }

  function computeCharacter(state) {
    var data = FE.DATA;
    var level = Math.max(1, Math.min(20, Number(state.identity.level) || 1));
    var pb = proficiencyBonus(level);

    var speciesObj = findById(data.SPECIES, state.identity.speciesId);
    var classObj = findById(data.CLASSES, state.build.classId);
    var bgObj = findById(data.BACKGROUNDS, state.build.backgroundId);
    var featObj = findById(data.ORIGIN_FEATS, state.build.originFeatId);

    var bgBonuses = computeBackgroundBonuses(state.abilities);
    var scores = {};
    var mods = {};
    data.ABILITIES.forEach(function (ab) {
      var baseVal = Number(state.abilities.base[ab.id]);
      if (!Number.isFinite(baseVal)) baseVal = 10;
      var miscVal = Number(state.abilities.miscBonus[ab.id]) || 0;
      var total = Math.max(1, Math.min(30, baseVal + bgBonuses[ab.id] + miscVal));
      scores[ab.id] = total;
      mods[ab.id] = abilityMod(total);
    });

    var saves = {};
    var saveProfs = Array.isArray(state.combat.saveProficiencies) ? state.combat.saveProficiencies : [];
    data.ABILITIES.forEach(function (ab) {
      var proficient = saveProfs.indexOf(ab.id) !== -1;
      saves[ab.id] = {
        proficient: proficient,
        bonus: mods[ab.id] + (proficient ? pb : 0)
      };
    });

    var skills = {};
    var skillMap = state.combat.skills || {};
    data.SKILLS.forEach(function (sk) {
      var profLevel = Number(skillMap[sk.id]) || 0;
      var bonus = mods[sk.ability] + profLevel * pb;
      if (profLevel === 0 && state.build.classId === 'bardo' && level >= 2) {
        bonus += Math.floor(pb / 2);
      }
      skills[sk.id] = {
        name: sk.name,
        ability: sk.ability,
        profLevel: profLevel,
        bonus: bonus
      };
    });

    var hitDie = Number(state.build.hitDie) || (classObj ? classObj.hitDie : 8);
    var avgPerLevel = Math.floor(hitDie / 2) + 1;
    var hpFirst = Math.max(1, hitDie + mods.cos);
    var hpLater = level > 1 ? (level - 1) * Math.max(1, avgPerLevel + mods.cos) : 0;

    var speciesHpBonus = speciesObj && speciesObj.hpPerLevelBonus ? speciesObj.hpPerLevelBonus * level : 0;
    var featHpBonus = 0;
    if (featObj && featObj.hpPerLevelBonus) featHpBonus += featObj.hpPerLevelBonus * level;
    if (state.build.extraFeat && state.build.extraFeat.toLowerCase().indexOf('robusto') !== -1) featHpBonus += 2 * level;

    var autoHp = Math.max(level, hpFirst + hpLater + speciesHpBonus + featHpBonus);
    var maxHp = state.combat.hpMode === 'manual' && Number(state.combat.hpManual) > 0
      ? Number(state.combat.hpManual)
      : autoHp;

    var armorObj = findById(data.ARMORS, state.combat.armorId) || data.ARMORS[0];
    var dexContribution = mods.des;
    if (armorObj.maxDex !== undefined && armorObj.maxDex !== null) {
      dexContribution = Math.min(mods.des, armorObj.maxDex);
    }
    var ac = armorObj.baseAc + dexContribution;
    if (armorObj.type === 'unarmored_barb') ac = 10 + mods.des + mods.cos;
    else if (armorObj.type === 'unarmored_monk') ac = 10 + mods.des + mods.sag;
    if (state.combat.shield) ac += 2;
    ac += Number(state.combat.acBonus) || 0;

    var hasAlert = state.build.originFeatId === 'allerta' ||
      (state.build.extraFeat && state.build.extraFeat.toLowerCase().indexOf('allerta') !== -1);
    var initiative = mods.des + (hasAlert ? pb : 0) + (Number(state.combat.initiativeBonus) || 0);
    var passivePerception = 10 + (skills.percezione ? skills.percezione.bonus : mods.sag);

    var weapons = Array.isArray(state.gear.weapons) ? state.gear.weapons : [];
    var attacks = weapons.map(function (w) {
      var abKey = w.ability || 'for';
      if (abKey === 'finesse') abKey = mods.des >= mods.for ? 'des' : 'for';
      var abMod = mods[abKey] !== undefined ? mods[abKey] : mods.for;
      var atk = abMod + (w.proficient !== false ? pb : 0);
      var dmgSuffix = abMod === 0 ? '' : (abMod > 0 ? ' + ' + abMod : ' - ' + Math.abs(abMod));
      return {
        name: w.name || 'Arma',
        attackBonus: atk,
        damageDisplay: (w.damage || '1d6') + dmgSuffix,
        mastery: w.mastery || '',
        properties: w.properties || ''
      };
    });

    var casterType = classObj ? classObj.casterType : 'none';
    var magicEnabled = Boolean(state.magic.enabled || (casterType && casterType !== 'none') || (featObj && featObj.grantsMagic));
    var castAb = state.magic.castingAbility || (classObj && classObj.castingAbility) || 'int';
    var castMod = mods[castAb] !== undefined ? mods[castAb] : 0;

    var slots = {};
    var pact = null;
    if (casterType === 'full') slots = data.FULL_CASTER_SLOTS[level] || {};
    else if (casterType === 'half') slots = data.HALF_CASTER_SLOTS[level] || {};
    else if (casterType === 'pact') pact = data.PACT_SLOTS[level] || { count: 1, level: 1 };

    var speciesLabel = state.identity.speciesId === 'custom'
      ? (state.identity.customSpecies || 'Personalizzata')
      : (speciesObj ? speciesObj.name : 'Da scegliere');

    var classLabel = state.build.classId === 'custom'
      ? (state.build.customClass || 'Personalizzata')
      : (classObj ? classObj.name : 'Da scegliere');

    var bgLabel = state.build.backgroundId === 'custom'
      ? (state.build.customBackground || 'Personalizzato')
      : (bgObj ? bgObj.name : 'Da scegliere');

    var featLabel = state.build.originFeatId === 'custom'
      ? (state.build.customOriginFeat || 'Personalizzato')
      : (featObj ? featObj.name : 'Da scegliere');

    return {
      level: level,
      proficiencyBonus: pb,
      speciesLabel: speciesLabel,
      classLabel: classLabel,
      backgroundLabel: bgLabel,
      originFeatLabel: featLabel,
      hitDie: hitDie,
      bgBonuses: bgBonuses,
      scores: scores,
      mods: mods,
      saves: saves,
      skills: skills,
      autoHp: autoHp,
      maxHp: maxHp,
      ac: ac,
      armorName: armorObj.name,
      stealthDisadv: Boolean(armorObj.stealthDisadv),
      initiative: initiative,
      hasAlert: Boolean(hasAlert),
      passivePerception: passivePerception,
      attacks: attacks,
      spellcasting: {
        enabled: magicEnabled,
        casterType: casterType,
        castingAbility: castAb,
        dc: 8 + pb + castMod,
        attackBonus: pb + castMod,
        slots: slots,
        pact: pact
      }
    };
  }

  FE.RULES = {
    STANDARD_ARRAY: STANDARD_ARRAY,
    abilityMod: abilityMod,
    formatMod: formatMod,
    proficiencyBonus: proficiencyBonus,
    roll4d6DropLowest: roll4d6DropLowest,
    computeBackgroundBonuses: computeBackgroundBonuses,
    applyQuickBuild: applyQuickBuild,
    computeCharacter: computeCharacter,
    findById: findById
  };
})(window);
