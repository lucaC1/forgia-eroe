/* ==========================================================================
   Forgia dell'Eroe — Stato, Persistenza, Cloud GitHub/AI & Ritratti
   ========================================================================== */

(function (global) {
  'use strict';

  var FE = (global.ForgiaEroe = global.ForgiaEroe || {});
  var STORAGE_KEY = 'forgia_eroe_draft_v2';

  function getConfig() {
    return global.ForgiaEroeConfig || {
      defaultLevel: 1,
      lockLevelForBeginners: true,
      workerUrl: '',
      enableAiPortrait: true
    };
  }

  function createInitialState() {
    var cfg = getConfig();
    var defaultThemes = {};
    FE.DATA.CALIBRATION_THEMES.forEach(function (t) {
      defaultThemes[t.id] = 'neutral';
    });

    var state = {
      ui: {
        mode: null, // 'guided' | 'simple' | 'expert' | null (welcome)
        currentStep: 1,
        cloudStatus: ''
      },
      identity: {
        playerName: '',
        characterName: '',
        pronouns: '',
        age: '',
        level: Number(cfg.defaultLevel) || 1,
        speciesId: 'umano',
        speciesLineage: 'Versatile (Standard 2024)',
        customSpecies: '',
        size: 'Media',
        speed: '9 m (30 ft)',
        alignment: 'Neutrale Buono',
        appearance: '',
        distinctiveMarks: [],
        distinctiveMarksNote: '',
        concept: '',
        portraitDataUrl: ''
      },
      build: {
        classId: 'guerriero',
        customClass: '',
        subclass: 'Maestro di Battaglia',
        hitDie: 10,
        backgroundId: 'soldato',
        customBackground: '',
        originFeatId: 'aggressore_selvaggio',
        customOriginFeat: '',
        extraFeat: ''
      },
      abilities: {
        method: 'standard',
        base: { for: 15, des: 13, cos: 14, int: 8, sag: 12, car: 10 },
        bgMode: '2-1',
        bgPlus2: 'for',
        bgPlus1: 'cos',
        bgTriple: ['for', 'des', 'cos'],
        bgUnlockAll: false,
        miscBonus: { for: 0, des: 0, cos: 0, int: 0, sag: 0, car: 0 },
        rolledPool: []
      },
      combat: {
        hpMode: 'auto',
        hpManual: null,
        armorId: 'cotta_maglia',
        shield: true,
        acBonus: 0,
        initiativeBonus: 0,
        saveProficiencies: ['for', 'cos'],
        skills: { atletica: 1, intimidire: 1, percezione: 1, sopravvivenza: 1 },
        languages: 'Comune, più 2 lingue a scelta',
        tools: 'Set da Gioco'
      },
      gear: {
        weapons: [],
        coins: { mo: 14, ma: 0, mr: 0 },
        inventory: '',
        cherishedItem: '',
        features: ''
      },
      magic: {
        enabled: false,
        castingAbility: 'int',
        cantrips: '',
        spells: ''
      },
      story: {
        origins: '',
        callToAdventure: '',
        happyMemory: '',
        goodMood: '',
        personalityTraits: '',
        ideals: '',
        bonds: '',
        flaws: '',
        lovedOnes: '',
        secret: '',
        uneasyPlace: '',
        nightmareOrCamp: '',
        fearOfLoss: '',
        unexplainedReaction: ''
      },
      tableCalibration: {
        playStyle: 'equilibrato',
        intensity: 3,
        themes: defaultThemes,
        favoriteMedia: '',
        memorableScene: '',
        privateNotes: ''
      }
    };

    if (FE.RULES && FE.RULES.applyQuickBuild) {
      FE.RULES.applyQuickBuild(state);
    }
    return state;
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    Object.keys(source).forEach(function (key) {
      var val = source[key];
      if (Array.isArray(val)) {
        target[key] = val.slice();
      } else if (val && typeof val === 'object') {
        if (!target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) {
          target[key] = {};
        }
        deepMerge(target[key], val);
      } else if (val !== undefined) {
        target[key] = val;
      }
    });
    return target;
  }

  function loadDraft() {
    var base = createInitialState();
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      return deepMerge(base, parsed);
    } catch (err) {
      return base;
    }
  }

  function saveDraft(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {}
  }

  function resetDraft() {
    var fresh = createInitialState();
    saveDraft(fresh);
    return fresh;
  }

  function slugify(text) {
    return (text || 'eroe')
      .toString()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'eroe';
  }

  function buildExportPackage(state) {
    var rawClone = JSON.parse(JSON.stringify(state));
    var creationMode = state.ui.mode || 'guided';
    delete rawClone.ui;
    var computed = FE.RULES.computeCharacter(state);

    return {
      schemaVersion: '2.0',
      ruleset: 'dnd5e-2024',
      creationMode: creationMode,
      appName: 'Forgia dell\'Eroe',
      exportedAt: new Date().toISOString(),
      raw: rawClone,
      computed: computed
    };
  }

  function downloadJsonPackage(state) {
    var pkg = buildExportPackage(state);
    var filename = 'scheda_' + slugify(state.identity.characterName || state.identity.playerName) + '.json';
    var blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    return filename;
  }

  function importJsonPackage(jsonText) {
    var parsed = JSON.parse(jsonText);
    var raw = parsed && parsed.raw ? parsed.raw : parsed;
    if (!raw || !raw.identity || !raw.abilities) {
      throw new Error('Il file selezionato non è una scheda Forgia dell\'Eroe valida.');
    }
    var base = createInitialState();
    var merged = deepMerge(base, raw);
    merged.ui.mode = parsed.creationMode || 'simple';
    saveDraft(merged);
    return merged;
  }

  function compressImageFile(file, maxSize) {
    var limit = maxSize || 768;
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Impossibile leggere il file immagine.')); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { reject(new Error('Formato immagine non supportato.')); };
        img.onload = function () {
          var w = img.width;
          var h = img.height;
          if (w > limit || h > limit) {
            if (w >= h) {
              h = Math.round((h * limit) / w);
              w = limit;
            } else {
              w = Math.round((w * limit) / h);
              h = limit;
            }
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getDistinctiveMarksLabels(identity) {
    var ids = Array.isArray(identity.distinctiveMarks) ? identity.distinctiveMarks : [];
    var labels = [];
    ids.forEach(function (id) {
      var found = FE.DATA.PORTRAIT_TRAIT_CHIPS.find(function (t) { return t.id === id; });
      if (found) labels.push(found.label);
    });
    if (identity.distinctiveMarksNote && identity.distinctiveMarksNote.trim()) {
      labels.push(identity.distinctiveMarksNote.trim());
    }
    return labels;
  }

  function buildAiAppearanceText(identity) {
    var parts = [];
    if (identity.appearance && identity.appearance.trim()) {
      parts.push(identity.appearance.trim());
    }
    var ids = Array.isArray(identity.distinctiveMarks) ? identity.distinctiveMarks : [];
    ids.forEach(function (id) {
      var found = FE.DATA.PORTRAIT_TRAIT_CHIPS.find(function (t) { return t.id === id; });
      if (found) parts.push(found.en);
    });
    if (identity.distinctiveMarksNote && identity.distinctiveMarksNote.trim()) {
      parts.push('Distinctive personal marks: ' + identity.distinctiveMarksNote.trim());
    }
    return parts.join(', ');
  }

  function getWorkerBaseUrl() {
    var cfg = getConfig();
    return (cfg.workerUrl || '').trim().replace(/\/+$/, '');
  }

  function submitToCloud(state) {
    var base = getWorkerBaseUrl();
    if (!base) {
      return Promise.reject(new Error('Salvataggio online non ancora collegato dal Master.'));
    }
    var pkg = buildExportPackage(state);
    return fetch(base + '/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pkg)
    }).then(function (resp) {
      return resp.json().then(function (data) {
        if (!resp.ok || !data.ok) {
          throw new Error((data && data.error) || 'Errore durante l\'invio al Master.');
        }
        return data;
      });
    });
  }

  function generateAiPortrait(state) {
    var base = getWorkerBaseUrl();
    if (!base) {
      return Promise.reject(new Error('Generazione AI non configurata: carica una tua immagine oppure configura workerUrl in config.js.'));
    }
    var c = FE.RULES.computeCharacter(state);
    return fetch(base + '/api/generate-portrait', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        species: c.speciesLabel,
        lineage: state.identity.speciesLineage || '',
        className: c.classLabel,
        gender: state.identity.pronouns || '',
        age: state.identity.age || '',
        appearance: buildAiAppearanceText(state.identity),
        concept: state.identity.concept || ''
      })
    }).then(function (resp) {
      return resp.json().then(function (data) {
        if (!resp.ok || !data.ok || !data.imageDataUrl) {
          throw new Error((data && data.error) || 'Errore nella generazione del ritratto.');
        }
        return data.imageDataUrl;
      });
    });
  }

  function buildPublicSummaryText(state) {
    var c = FE.RULES.computeCharacter(state);
    var R = FE.RULES;
    var lines = [];
    lines.push('=== ' + (state.identity.characterName || 'Eroe Senza Nome') + ' ===');
    lines.push('Giocatore: ' + (state.identity.playerName || '-') + ' | Livello ' + c.level + ' (PB ' + R.formatMod(c.proficiencyBonus) + ')');
    lines.push(c.speciesLabel + (state.identity.speciesLineage ? ' (' + state.identity.speciesLineage + ')' : '') + ' — ' + c.classLabel + (state.build.subclass && c.level >= 3 ? ' (' + state.build.subclass + ')' : ''));
    lines.push('Passato (Background): ' + c.backgroundLabel + ' | Talento: ' + c.originFeatLabel);
    var marks = getDistinctiveMarksLabels(state.identity);
    if (marks.length) {
      lines.push('Segni particolari: ' + marks.join(', '));
    }
    lines.push('PF Max: ' + c.maxHp + ' | CA: ' + c.ac + ' | Iniziativa: ' + R.formatMod(c.initiative) + ' | Perc. Passiva: ' + c.passivePerception);
    lines.push('');
    lines.push('Caratteristiche:');
    FE.DATA.ABILITIES.forEach(function (ab) {
      lines.push('  ' + ab.abbr + ': ' + c.scores[ab.id] + ' (' + R.formatMod(c.mods[ab.id]) + ') [TS ' + R.formatMod(c.saves[ab.id].bonus) + (c.saves[ab.id].proficient ? '*' : '') + ']');
    });
    var profSkills = FE.DATA.SKILLS.filter(function (s) { return c.skills[s.id].profLevel > 0; }).map(function (s) {
      return s.name + ' ' + R.formatMod(c.skills[s.id].bonus) + (c.skills[s.id].profLevel === 2 ? ' (M)' : '');
    });
    lines.push('Abilità competenti: ' + (profSkills.length ? profSkills.join(', ') : 'Nessuna'));
    if (c.attacks.length) {
      lines.push('Attacchi: ' + c.attacks.map(function (a) {
        return a.name + ' (' + R.formatMod(a.attackBonus) + ' al colpire, ' + a.damageDisplay + (a.mastery ? ', ' + a.mastery : '') + ')';
      }).join(' | '));
    }
    if (c.spellcasting.enabled) {
      lines.push('Incantesimi (' + c.spellcasting.castingAbility.toUpperCase() + '): CD ' + c.spellcasting.dc + ', Attacco ' + R.formatMod(c.spellcasting.attackBonus));
    }
    if (state.story.origins || state.story.bonds) {
      lines.push('');
      lines.push('Storia: ' + (state.story.origins || '-'));
      lines.push('Legami: ' + (state.story.bonds || '-'));
    }
    return lines.join('\n');
  }

  FE.STATE = {
    getConfig: getConfig,
    getWorkerBaseUrl: getWorkerBaseUrl,
    createInitialState: createInitialState,
    loadDraft: loadDraft,
    saveDraft: saveDraft,
    resetDraft: resetDraft,
    buildExportPackage: buildExportPackage,
    downloadJsonPackage: downloadJsonPackage,
    importJsonPackage: importJsonPackage,
    compressImageFile: compressImageFile,
    getDistinctiveMarksLabels: getDistinctiveMarksLabels,
    submitToCloud: submitToCloud,
    generateAiPortrait: generateAiPortrait,
    buildPublicSummaryText: buildPublicSummaryText
  };
})(window);
