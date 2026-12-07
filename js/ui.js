/* ==========================================================================
   Forgia dell'Eroe — UI 3 Modalità (100% Guidata / Semplice / Esperto)
   ========================================================================== */

(function (global) {
  'use strict';

  var FE = (global.ForgiaEroe = global.ForgiaEroe || {});
  var state = null;
  var toastTimer = null;
  var aiLoading = false;
  var cloudSending = false;
  var mobileSummaryOpen = false;

  var MODE_META = {
    guided: {
      label: 'Modalità 100% Guidata',
      steps: [
        { id: 1, label: 'Chi sei & Ritratto' },
        { id: 2, label: 'Eroe & Passato' },
        { id: 3, label: 'La tua Storia' },
        { id: 4, label: 'Gusti & Invio' }
      ]
    },
    simple: {
      label: 'Modalità Semplice',
      steps: [
        { id: 1, label: 'Identità & Ritratto' },
        { id: 2, label: 'Classe & Passato' },
        { id: 3, label: 'Caratteristiche' },
        { id: 4, label: 'Difesa & Abilità' },
        { id: 5, label: 'Zaino & Storia' },
        { id: 6, label: 'Gusti & Invio' }
      ]
    },
    expert: {
      label: 'Modalità Esperto',
      steps: [
        { id: 1, label: 'Identità & Specie' },
        { id: 2, label: 'Classe & Talenti' },
        { id: 3, label: 'Caratteristiche' },
        { id: 4, label: 'Abilità & Difesa' },
        { id: 5, label: 'Armi & Magia' },
        { id: 6, label: 'Storia & Animo' },
        { id: 7, label: 'Tavolo & Invio' }
      ]
    }
  };

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function tip(keyOrText) {
    var text = FE.DATA.GLOSSARY[keyOrText] || keyOrText;
    return '<span class="help-tip" tabindex="0" role="button" aria-label="Spiegazione">?<span class="help-bubble">' + esc(text) + '</span></span>';
  }

  function showToast(msg) {
    var el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 3400);
  }

  function setByPath(obj, path, value) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function getSteps() {
    var mode = state.ui.mode || 'guided';
    return MODE_META[mode].steps;
  }

  function isBeginnerMode() {
    return state.ui.mode === 'guided' || state.ui.mode === 'simple';
  }

  function enforceLevelRule() {
    var cfg = FE.STATE.getConfig();
    if (isBeginnerMode() && cfg.lockLevelForBeginners) {
      state.identity.level = Number(cfg.defaultLevel) || 1;
    }
  }

  function saveAndRefreshSide() {
    FE.STATE.saveDraft(state);
    renderSummary();
    renderPrintSheet();
  }

  function renderWelcome() {
    var el = document.getElementById('welcome-screen');
    if (!el) return;
    var cfg = FE.STATE.getConfig();
    var hasDraft = Boolean(state.identity.characterName || state.identity.playerName);

    el.innerHTML =
      '<div class="parchment-panel">' +
        '<div class="mode-hero">' +
          '<span class="step-kicker">Benvenuto al Tavolo</span>' +
          '<h1>Crea il tuo Avventuriero D&amp;D</h1>' +
          '<p class="section-intro" style="border:none;margin-bottom:0;">Scegli quanto vuoi entrare nel dettaglio tecnico. <strong>Non puoi sbagliare</strong>: la tua scheda sarà pronta al Livello ' + esc(cfg.defaultLevel || 1) + ' e potrai cambiare modalità quando vuoi senza perdere i dati.</p>' +
          (hasDraft ? '<p style="font-size:0.85rem;color:var(--crimson);"><strong>Bozza trovata:</strong> ' + esc(state.identity.characterName || 'Eroe') + ' (' + esc(state.identity.playerName || 'Giocatore') + ')</p>' : '') +
        '</div>' +
        '<div class="mode-grid">' +
          '<div class="mode-card is-featured">' +
            '<div>' +
              '<span class="badge badge-crimson">Consigliata per chi inizia</span>' +
              '<h3>1. 100% Guidata</h3>' +
              '<p style="font-size:0.86rem;color:var(--ink-soft);">Zero formule o numeri complicati. Scegli chi sei, la tua classe e la tua storia: tutto il resto si calcola da solo.</p>' +
              '<ul class="mode-list">' +
                '<li>Solo 4 passi veloci</li>' +
                '<li>Statistiche, armi e magie pronte al Liv. ' + esc(cfg.defaultLevel || 1) + '</li>' +
                '<li>Ritratto personalizzato o generato con AI</li>' +
              '</ul>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" data-pick-mode="guided">Inizia 100% Guidata &rarr;</button>' +
          '</div>' +

          '<div class="mode-card">' +
            '<div>' +
              '<span class="badge badge-gold">Per neofiti curiosi</span>' +
              '<h3>2. Modalità Semplice</h3>' +
              '<p style="font-size:0.86rem;color:var(--ink-soft);">Personalizzi i punteggi, l\'armatura e le abilità con guide chiare e spiegazioni su ogni termine.</p>' +
              '<ul class="mode-list">' +
                '<li>6 passi con riepilogo iniziale</li>' +
                '<li>Solo distribuzione classica facile + tasto "Auto"</li>' +
                '<li>Nascoste le regole opzionali avanzate</li>' +
              '</ul>' +
            '</div>' +
            '<button type="button" class="btn btn-gold" data-pick-mode="simple">Scegli Semplice &rarr;</button>' +
          '</div>' +

          '<div class="mode-card">' +
            '<div>' +
              '<span class="badge">Per giocatori navigati</span>' +
              '<h3>3. Modalità Esperto</h3>' +
              '<p style="font-size:0.86rem;color:var(--ink-soft);">Controllo completo sulle regole D&amp;D 5e (2024): talenti, sottoclassi, tiri 4d6, armi e voci personalizzate.</p>' +
              '<ul class="mode-list">' +
                '<li>7 passi completi D&amp;D 2024</li>' +
                '<li>Livello impostabile (1–20) e homebrew</li>' +
                '<li>Padronanze d\'arma, maestrie e incantesimi</li>' +
              '</ul>' +
            '</div>' +
            '<button type="button" class="btn" data-pick-mode="expert">Scegli Esperto &rarr;</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderHeaderState() {
    var ind = document.getElementById('mode-indicator');
    var chg = document.getElementById('btn-change-mode');
    if (state.ui.mode && MODE_META[state.ui.mode]) {
      if (ind) {
        ind.style.display = 'inline-flex';
        ind.textContent = MODE_META[state.ui.mode].label;
      }
      if (chg) chg.style.display = 'inline-flex';
    } else {
      if (ind) ind.style.display = 'none';
      if (chg) chg.style.display = 'none';
    }
  }

  function renderStepper() {
    var el = document.getElementById('stepper-bar');
    if (!el) return;
    var steps = getSteps();
    el.innerHTML = steps.map(function (st) {
      var active = state.ui.currentStep === st.id ? 'is-active' : '';
      var done = state.ui.currentStep > st.id ? 'is-done' : '';
      return (
        '<button type="button" class="step-pill ' + active + ' ' + done + '" data-step-goto="' + st.id + '">' +
          '<span class="step-pill-num">Passo ' + st.id + '</span>' +
          '<span class="step-pill-label">' + esc(st.label) + '</span>' +
        '</button>'
      );
    }).join('');
    var activeBtn = el.querySelector('.step-pill.is-active');
    if (activeBtn && activeBtn.scrollIntoView && global.innerWidth <= 768) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  function renderMobileSummaryBar(c) {
    var bar = document.getElementById('mobile-summary-bar');
    if (!bar) return;
    var R = FE.RULES;
    var nameDisplay = state.identity.characterName || 'Nuovo Eroe';
    var thumb = state.identity.portraitDataUrl
      ? '<img src="' + state.identity.portraitDataUrl + '" alt="Ritratto" class="mobile-summary-thumb" data-action="zoom-portrait">'
      : '';
    var hasWorker = Boolean(FE.STATE.getWorkerBaseUrl());

    var drawerHtml = '';
    if (mobileSummaryOpen) {
      var abGrid = FE.DATA.ABILITIES.map(function (ab) {
        return '<div class="summary-mini-ab"><span>' + ab.abbr + '</span><strong>' + c.scores[ab.id] + ' (' + R.formatMod(c.mods[ab.id]) + ')</strong></div>';
      }).join('');
      drawerHtml =
        '<div class="mobile-summary-drawer">' +
          '<div class="summary-mini-abilities">' + abGrid + '</div>' +
          '<div class="summary-list" style="margin-bottom:0.65rem;">' +
            '<div><strong>' + esc(c.speciesLabel) + ' • ' + esc(c.classLabel) + ' Liv. ' + c.level + '</strong> (' + esc(c.backgroundLabel) + ')</div>' +
            '<div><strong>Percezione Passiva:</strong> ' + c.passivePerception + ' • <strong>PB:</strong> ' + R.formatMod(c.proficiencyBonus) + '</div>' +
            (c.attacks.length ? '<div><strong>Arma:</strong> ' + esc(c.attacks[0].name) + ' (' + R.formatMod(c.attacks[0].attackBonus) + ', ' + esc(c.attacks[0].damageDisplay) + ')</div>' : '') +
            (c.spellcasting.enabled ? '<div><strong>Magia:</strong> CD ' + c.spellcasting.dc + ' / Att. ' + R.formatMod(c.spellcasting.attackBonus) + '</div>' : '') +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">' +
            (hasWorker
              ? '<button type="button" class="btn btn-primary btn-sm" data-action="submit-cloud" ' + (cloudSending ? 'disabled' : '') + '>' + (cloudSending ? 'Invio...' : 'Invia al Master') + '</button>'
              : '<button type="button" class="btn btn-primary btn-sm" data-action="export-json">Scarica .json</button>') +
            '<button type="button" class="btn btn-sm" data-action="print-pdf">PDF Scheda</button>' +
          '</div>' +
        '</div>';
    }

    bar.innerHTML =
      '<div class="mobile-summary-strip">' +
        '<div class="mobile-summary-id">' +
          thumb +
          '<div style="min-width:0;">' +
            '<div class="mobile-summary-name">' + esc(nameDisplay) + '</div>' +
            '<div class="mobile-summary-kpis">PF ' + c.maxHp + ' • CA ' + c.ac + ' • Iniz ' + R.formatMod(c.initiative) + '</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-gold btn-sm" style="min-height:34px;padding:0.25rem 0.65rem;" data-action="toggle-mobile-summary">' + (mobileSummaryOpen ? 'Chiudi ▴' : 'Scheda ▾') + '</button>' +
      '</div>' +
      drawerHtml;
  }

  function renderSummary() {
    var el = document.getElementById('summary-card');
    var c = FE.RULES.computeCharacter(state);
    renderMobileSummaryBar(c);
    if (!el) return;
    var R = FE.RULES;

    var abHtml = FE.DATA.ABILITIES.map(function (ab) {
      return (
        '<div class="summary-mini-ab">' +
          '<span>' + ab.abbr + '</span>' +
          '<strong>' + c.scores[ab.id] + ' (' + R.formatMod(c.mods[ab.id]) + ')</strong>' +
        '</div>'
      );
    }).join('');

    var portraitThumb = state.identity.portraitDataUrl
      ? '<img src="' + state.identity.portraitDataUrl + '" alt="Ritratto PG" class="sidebar-portrait" data-action="zoom-portrait" title="Clicca per ingrandire">'
      : '';

    var nameDisplay = state.identity.characterName || 'Nuovo Avventuriero';
    var subDisplay = c.speciesLabel + ' • ' + c.classLabel + ' Liv. ' + c.level;
    var hasWorker = Boolean(FE.STATE.getWorkerBaseUrl());

    el.innerHTML =
      '<div style="display:flex;align-items:center;gap:0.65rem;margin-bottom:0.75rem;">' +
        portraitThumb +
        '<div style="min-width:0;flex:1;">' +
          '<div class="subcard-title" style="margin-bottom:0.15rem;">' +
            '<span style="overflow:hidden;text-overflow:ellipsis;">' + esc(nameDisplay) + '</span>' +
            '<span class="badge badge-gold">PB ' + R.formatMod(c.proficiencyBonus) + '</span>' +
          '</div>' +
          '<div style="font-size:0.82rem;color:var(--ink-soft);">' + esc(subDisplay) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="summary-stat-grid">' +
        '<div class="summary-stat"><div class="summary-stat-val">' + c.maxHp + '</div><div class="summary-stat-lbl">PF ' + tip('pf') + '</div></div>' +
        '<div class="summary-stat"><div class="summary-stat-val">' + c.ac + '</div><div class="summary-stat-lbl">CA ' + tip('ca') + '</div></div>' +
        '<div class="summary-stat"><div class="summary-stat-val">' + R.formatMod(c.initiative) + '</div><div class="summary-stat-lbl">Iniz. ' + tip('iniziativa') + '</div></div>' +
      '</div>' +
      '<div class="summary-mini-abilities">' + abHtml + '</div>' +
      '<div class="summary-list">' +
        '<div><strong>Percezione Passiva ' + tip('percezione_passiva') + ':</strong> ' + c.passivePerception + '</div>' +
        '<div><strong>Passato (Background):</strong> ' + esc(c.backgroundLabel) + '</div>' +
        '<div><strong>Velocità:</strong> ' + esc(state.identity.speed || '9 m') + '</div>' +
        (c.attacks.length ? '<div><strong>Arma principale:</strong> ' + esc(c.attacks[0].name) + ' (' + R.formatMod(c.attacks[0].attackBonus) + ', ' + esc(c.attacks[0].damageDisplay) + ')</div>' : '') +
        (c.spellcasting.enabled
          ? '<div><strong>Magia ' + tip('incantesimi') + ':</strong> CD ' + c.spellcasting.dc + ' / Att. ' + R.formatMod(c.spellcasting.attackBonus) + '</div>'
          : '') +
      '</div>' +
      '<hr style="border:none;border-top:1px solid rgba(168,123,45,0.3);margin:0.85rem 0;">' +
      '<div style="display:flex;flex-direction:column;gap:0.45rem;">' +
        (hasWorker
          ? '<button type="button" class="btn btn-primary btn-sm" data-action="submit-cloud" ' + (cloudSending ? 'disabled' : '') + '>' + (cloudSending ? 'Invio in corso...' : 'Salva &amp; Invia al Master') + '</button>'
          : '<button type="button" class="btn btn-primary btn-sm" data-action="export-json">Scarica Scheda (.json)</button>') +
        '<button type="button" class="btn btn-sm" data-action="print-pdf">Stampa / Salva PDF Scheda</button>' +
      '</div>' +
      '<p style="font-size:0.73rem;color:var(--ink-muted);margin:0.5rem 0 0 0;">Bozza salvata automaticamente su questo dispositivo.</p>';
  }

  function renderDistinctiveMarksBlock() {
    var selected = Array.isArray(state.identity.distinctiveMarks) ? state.identity.distinctiveMarks : [];
    var chips = FE.DATA.PORTRAIT_TRAIT_CHIPS.map(function (t) {
      var active = selected.indexOf(t.id) !== -1 ? 'is-selected' : '';
      return '<button type="button" class="trait-chip ' + active + '" data-toggle-mark="' + t.id + '">' + esc(t.label) + '</button>';
    }).join('');

    return (
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Dettagli Personali &amp; Segni Particolari</span><span class="badge badge-gold">Usati anche per il Ritratto AI</span></div>' +
        '<p style="font-size:0.83rem;color:var(--ink-soft);margin-bottom:0.55rem;">Seleziona uno o più dettagli fisici distintivi (cicatrici, tatuaggi, accessori) o aggiungine altri a mano:</p>' +
        '<div class="trait-chip-grid">' + chips + '</div>' +
        '<div class="field"><label>Altri segni particolari (facoltativo)</label><input type="text" data-bind="identity.distinctiveMarksNote" value="' + esc(state.identity.distinctiveMarksNote) + '" placeholder="Es. Tatuaggio di un corvo sul collo, cicatrice sulla mano destra, anello d\'argento..."></div>' +
      '</div>'
    );
  }

  function renderPortraitBlock() {
    var cfg = FE.STATE.getConfig();
    var hasImg = Boolean(state.identity.portraitDataUrl);
    var hasWorker = Boolean(FE.STATE.getWorkerBaseUrl());
    var aiNote = hasWorker
      ? 'Puoi caricare una tua immagine oppure generarla automaticamente con l\'AI in base a specie, classe, aspetto e dettagli scelti sopra.'
      : 'Carica un\'immagine dal tuo dispositivo (oppure attiva la generazione AI quando il Master pubblica il collegamento online).';

    return (
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Ritratto del Personaggio (Facoltativo)</span><span class="badge">Upload o AI</span></div>' +
        '<div class="portrait-panel">' +
          '<div class="portrait-frame">' +
            (hasImg
              ? '<img src="' + state.identity.portraitDataUrl + '" alt="Ritratto del personaggio" data-action="zoom-portrait" title="Clicca per ingrandire">'
              : '<div class="portrait-placeholder">Nessun ritratto<br>ancora scelto</div>') +
          '</div>' +
          '<div style="flex:1 1 240px;">' +
            '<p style="font-size:0.84rem;color:var(--ink-soft);margin-bottom:0.75rem;">' + aiNote + '</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' +
              '<button type="button" class="btn btn-sm" data-action="pick-portrait">Carica tua immagine</button>' +
              (cfg.enableAiPortrait
                ? '<button type="button" class="btn btn-gold btn-sm" data-action="generate-portrait" ' + (aiLoading ? 'disabled' : '') + '>' + (aiLoading ? 'Generazione AI in corso...' : 'Genera Ritratto AI') + '</button>'
                : '') +
              (hasImg ? '<button type="button" class="btn btn-sm" data-action="zoom-portrait">Ingrandisci</button>' : '') +
              (hasImg ? '<button type="button" class="btn btn-sm" data-action="download-portrait">Scarica JPG</button>' : '') +
              (hasImg ? '<button type="button" class="btn btn-sm btn-danger-outline" data-action="clear-portrait">Rimuovi</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderIdentityAndSpeciesStep(allowCustomAndLevel) {
    var speciesList = allowCustomAndLevel ? FE.DATA.SPECIES : FE.DATA.SPECIES.filter(function (s) { return !s.expertOnly; });
    var speciesObj = FE.RULES.findById(FE.DATA.SPECIES, state.identity.speciesId);

    var cards = speciesList.map(function (sp) {
      var sel = state.identity.speciesId === sp.id ? 'is-selected' : '';
      return (
        '<button type="button" class="choice-card ' + sel + '" data-select-species="' + sp.id + '">' +
          '<span class="choice-card-title">' + esc(sp.name) + '</span>' +
          '<span class="choice-card-meta">' + esc(sp.shortDesc) + '</span>' +
        '</button>'
      );
    }).join('');

    var lineageField = '';
    if (speciesObj && speciesObj.lineages && speciesObj.lineages.length) {
      var opts = speciesObj.lineages.map(function (lin) {
        return '<option value="' + esc(lin) + '" ' + (state.identity.speciesLineage === lin ? 'selected' : '') + '>' + esc(lin) + '</option>';
      }).join('');
      lineageField = '<div class="field"><label>Variante / Stirpe</label><select data-bind="identity.speciesLineage">' + opts + '</select></div>';
    } else if (allowCustomAndLevel) {
      lineageField = '<div class="field"><label>Specie Personalizzata</label><input type="text" data-bind="identity.customSpecies" value="' + esc(state.identity.customSpecies) + '" placeholder="Es. Mezzelfo, Genasi..."></div>';
    }

    var alignOpts = FE.DATA.ALIGNMENTS.map(function (al) {
      return '<option value="' + esc(al) + '" ' + (state.identity.alignment === al ? 'selected' : '') + '>' + esc(al) + '</option>';
    }).join('');

    return (
      '<div class="step-overview"><strong>Cosa fai qui:</strong> Dai un nome al tuo eroe, scegli il suo aspetto o un ritratto e decidi a quale popolo fantasy appartiene.</div>' +
      '<div class="form-grid">' +
        '<div class="field"><label>Il tuo nome (Giocatore)</label><input type="text" data-bind="identity.playerName" value="' + esc(state.identity.playerName) + '" placeholder="Es. Marco"></div>' +
        '<div class="field"><label>Nome del Personaggio</label><input type="text" data-bind="identity.characterName" value="' + esc(state.identity.characterName) + '" placeholder="Es. Kaelen Ventofreddo"></div>' +
        '<div class="field"><label>Pronomi / Età</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:0.45rem;"><input type="text" data-bind="identity.pronouns" value="' + esc(state.identity.pronouns) + '" placeholder="Es. Lui / Lei"><input type="text" data-bind="identity.age" value="' + esc(state.identity.age) + '" placeholder="Es. 25 anni"></div></div>' +
        (allowCustomAndLevel
          ? '<div class="field"><label>Livello (1–20)</label><input type="number" min="1" max="20" data-bind-num="identity.level" value="' + esc(state.identity.level) + '"></div>'
          : '<div class="field"><label>Livello Iniziale</label><input type="text" value="Livello ' + esc(state.identity.level) + ' (impostato dal Master)" disabled></div>') +
        '<div class="field"><label>Carattere morale (Allineamento) ' + tip('Orientamento morale indicativo del personaggio: buono, neutrale o più egoista.') + '</label><select data-bind="identity.alignment">' + alignOpts + '</select></div>' +
        '<div class="field"><label>Idea in una frase</label><input type="text" data-bind="identity.concept" value="' + esc(state.identity.concept) + '" placeholder="Es. Ex esploratore curioso in cerca di avventura"></div>' +
        '<div class="field field-full"><label>Aspetto fisico (corporatura, occhi, capelli, vestiti)</label><textarea data-bind="identity.appearance" placeholder="Capelli, occhi, vestiti, arma o mantello che porta con sé...">' + esc(state.identity.appearance) + '</textarea></div>' +
      '</div>' +
      renderDistinctiveMarksBlock() +
      renderPortraitBlock() +
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Scegli la Specie (Popolo)</span><span class="badge">D&amp;D 2024</span></div>' +
        '<div class="choice-grid">' + cards + '</div>' +
        '<div class="form-grid">' +
          lineageField +
          '<div class="field"><label>Taglia &amp; Velocità</label><input type="text" value="' + esc(state.identity.size + ' • ' + state.identity.speed) + '" disabled></div>' +
        '</div>' +
        (speciesObj ? '<ul style="margin:0.35rem 0 0 1.1rem;font-size:0.84rem;color:var(--ink-soft);">' + speciesObj.traits.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      '</div>'
    );
  }

  function renderClassAndBgStep(isGuided, isExpert) {
    var classList = isExpert ? FE.DATA.CLASSES : FE.DATA.CLASSES.filter(function (c) { return !c.expertOnly; });
    var bgList = isExpert ? FE.DATA.BACKGROUNDS : FE.DATA.BACKGROUNDS.filter(function (b) { return !b.expertOnly; });
    var classObj = FE.RULES.findById(FE.DATA.CLASSES, state.build.classId);
    var bgObj = FE.RULES.findById(FE.DATA.BACKGROUNDS, state.build.backgroundId);
    var featObj = FE.RULES.findById(FE.DATA.ORIGIN_FEATS, state.build.originFeatId);

    var classCards = classList.map(function (cl) {
      var sel = state.build.classId === cl.id ? 'is-selected' : '';
      return (
        '<button type="button" class="choice-card ' + sel + '" data-select-class="' + cl.id + '">' +
          '<span class="choice-card-title">' + esc(cl.name) + '</span>' +
          '<span class="choice-card-meta"><strong>' + esc(cl.difficulty) + '</strong><br>' + esc(cl.beginnerPitch) + '</span>' +
        '</button>'
      );
    }).join('');

    var bgCards = bgList.map(function (bg) {
      var sel = state.build.backgroundId === bg.id ? 'is-selected' : '';
      return (
        '<button type="button" class="choice-card ' + sel + '" data-select-bg="' + bg.id + '">' +
          '<span class="choice-card-title">' + esc(bg.name) + '</span>' +
          '<span class="choice-card-meta">' + esc(bg.shortDesc) + '</span>' +
        '</button>'
      );
    }).join('');

    var overviewTxt = isGuided
      ? 'Scegli il ruolo in squadra (Classe) e cosa faceva prima il tuo personaggio (Passato). Punteggi, armi, armatura e incantesimi si compilano in automatico!'
      : 'Scegli Classe e Passato (Background). Le classi segnalate come "Facile" sono le più immediate se è la tua prima partita.';

    var expertExtra = '';
    if (isExpert) {
      var subclassOptions = (classObj ? classObj.subclasses : ['Personalizzata']).map(function (sc) {
        return '<option value="' + esc(sc) + '" ' + (state.build.subclass === sc ? 'selected' : '') + '>' + esc(sc) + '</option>';
      }).join('');
      var featOpts = FE.DATA.ORIGIN_FEATS.map(function (ft) {
        return '<option value="' + ft.id + '" ' + (state.build.originFeatId === ft.id ? 'selected' : '') + '>' + esc(ft.name) + '</option>';
      }).join('');
      expertExtra =
        '<div class="subcard">' +
          '<div class="subcard-title"><span>Opzioni Esperto: Sottoclasse, Dado Vita &amp; Talenti</span></div>' +
          '<div class="form-grid">' +
            (state.build.classId === 'custom'
              ? '<div class="field"><label>Nome Classe Personalizzata</label><input type="text" data-bind="build.customClass" value="' + esc(state.build.customClass) + '"></div>'
              : '<div class="field"><label>Sottoclasse (attiva dal liv. 3)</label><select data-bind="build.subclass">' + subclassOptions + '</select></div>') +
            '<div class="field"><label>Dado Vita</label><input type="number" min="4" max="20" step="2" data-bind-num="build.hitDie" value="' + esc(state.build.hitDie) + '"></div>' +
            '<div class="field"><label>Talento di Origine</label><select data-bind="build.originFeatId">' + featOpts + '</select></div>' +
            '<div class="field"><label>Talenti Extra</label><input type="text" data-bind="build.extraFeat" value="' + esc(state.build.extraFeat) + '" placeholder="Es. Allerta, Fortunato..."></div>' +
          '</div>' +
          (featObj ? '<div style="font-size:0.83rem;color:var(--ink-soft);"><strong>Talento:</strong> ' + esc(featObj.summary) + '</div>' : '') +
        '</div>';
    }

    return (
      '<div class="step-overview"><strong>Cosa fai qui:</strong> ' + overviewTxt + '</div>' +
      '<div class="subcard">' +
        '<div class="subcard-title"><span>1. Scegli la Classe (Il tuo ruolo nel gruppo)</span></div>' +
        '<div class="choice-grid">' + classCards + '</div>' +
        (classObj ? '<div class="info-banner" style="margin-bottom:0;"><strong>Cosa sai fare:</strong> ' + esc(classObj.keyFeatures) + '</div>' : '') +
      '</div>' +
      '<div class="subcard">' +
        '<div class="subcard-title"><span>2. Scegli il Passato (Background)</span>' + (!isGuided ? '<button type="button" class="btn btn-sm" data-action="apply-quick-build">Imposta build consigliata per questa Classe</button>' : '') + '</div>' +
        '<div class="choice-grid">' + bgCards + '</div>' +
        (bgObj ? '<div style="font-size:0.84rem;color:var(--ink-soft);"><strong>Ti dona competenza in:</strong> ' + bgObj.skills.map(function (id) { var s = FE.RULES.findById(FE.DATA.SKILLS, id); return s ? s.name : id; }).join(', ') + ' • <strong>Strumento:</strong> ' + esc(bgObj.tool) + '</div>' : '') +
      '</div>' +
      expertExtra +
      (isGuided ? '<div class="green-banner" style="margin-bottom:0;"><strong>Tutto pronto!</strong> Abbiamo già assegnato al posto tuo Punti Ferita, Armatura, Armi, Abilità e gli eventuali Incantesimi di Livello 1 (li vedi nel riquadro a lato).</div>' : '')
    );
  }

  function renderAbilitiesStep(isExpert) {
    var c = FE.RULES.computeCharacter(state);
    var R = FE.RULES;
    var bgObj = R.findById(FE.DATA.BACKGROUNDS, state.build.backgroundId);
    var allowedBg = state.abilities.bgUnlockAll || !bgObj || bgObj.id === 'custom'
      ? FE.DATA.ABILITIES.map(function (a) { return a.id; })
      : bgObj.abilities;

    var methodControls = '';
    if (isExpert) {
      var method = state.abilities.method;
      methodControls =
        '<div class="tab-row">' +
          '<button type="button" class="tab-btn ' + (method === 'standard' ? 'is-active' : '') + '" data-ability-method="standard">Serie Standard (15,14,13,12,10,8)</button>' +
          '<button type="button" class="tab-btn ' + (method === 'roll' ? 'is-active' : '') + '" data-ability-method="roll">Tira 4d6 (scarta il minore)</button>' +
          '<button type="button" class="tab-btn ' + (method === 'manual' ? 'is-active' : '') + '" data-ability-method="manual">Manuale</button>' +
        '</div>';
      if (method === 'roll') {
        var chips = (state.abilities.rolledPool || []).map(function (r) {
          var dice = r.rolls.map(function (d, idx) {
            return idx === r.droppedIndex ? '<span class="roll-dropped">' + d + '</span>' : String(d);
          }).join('+');
          return '<span class="roll-chip"><strong>' + r.total + '</strong> <small>(' + dice + ')</small></span>';
        }).join(' ');
        methodControls +=
          '<div class="gold-banner" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;">' +
            '<div>' + (chips || 'Tira 6 set da 4d6 (il più basso viene scartato).') + '</div>' +
            '<button type="button" class="btn btn-gold btn-sm" data-action="roll-4d6">Tira 4d6 &amp; Assegna</button>' +
          '</div>';
      }
    }

    var abilityBoxes = FE.DATA.ABILITIES.map(function (ab) {
      var isSuggested = allowedBg.indexOf(ab.id) !== -1;
      var baseVal = Number(state.abilities.base[ab.id]) || 10;
      var bgB = c.bgBonuses[ab.id] || 0;

      var inputHtml = '';
      if (!isExpert) {
        var stdOpts = R.STANDARD_ARRAY.map(function (val) {
          return '<option value="' + val + '" ' + (baseVal === val ? 'selected' : '') + '>' + val + '</option>';
        }).join('');
        inputHtml = '<select data-swap-std="' + ab.id + '" style="text-align:center;padding:0.28rem;">' + stdOpts + '</select>';
      } else {
        inputHtml = '<input type="number" min="3" max="20" style="text-align:center;padding:0.28rem;" data-bind-num="abilities.base.' + ab.id + '" value="' + baseVal + '">';
      }

      return (
        '<div class="ability-box ' + (isSuggested ? 'is-bg-suggested' : '') + '">' +
          '<span class="ability-abbr">' + ab.abbr + ' ' + tip(ab.help) + '</span>' +
          '<div class="ability-total">' + c.scores[ab.id] + '</div>' +
          '<span class="ability-mod">' + R.formatMod(c.mods[ab.id]) + '</span>' +
          '<div style="width:100%;margin-top:0.2rem;">' + inputHtml + '</div>' +
          '<span class="ability-breakdown">Base ' + baseVal + (bgB ? ' +' + bgB + ' BG' : '') + '</span>' +
        '</div>'
      );
    }).join('');

    var bgSelectHtml = '';
    if (state.abilities.bgMode === '2-1') {
      var opts2 = allowedBg.map(function (id) {
        var ab = R.findById(FE.DATA.ABILITIES, id);
        return '<option value="' + id + '" ' + (state.abilities.bgPlus2 === id ? 'selected' : '') + '>' + ab.name + ' (' + ab.abbr + ')</option>';
      }).join('');
      var opts1 = allowedBg.filter(function (id) { return id !== state.abilities.bgPlus2; }).map(function (id) {
        var ab = R.findById(FE.DATA.ABILITIES, id);
        return '<option value="' + id + '" ' + (state.abilities.bgPlus1 === id ? 'selected' : '') + '>' + ab.name + ' (' + ab.abbr + ')</option>';
      }).join('');
      bgSelectHtml =
        '<div class="form-grid">' +
          '<div class="field"><label>Bonus +2</label><select data-bind="abilities.bgPlus2">' + opts2 + '</select></div>' +
          '<div class="field"><label>Bonus +1</label><select data-bind="abilities.bgPlus1">' + opts1 + '</select></div>' +
        '</div>';
    } else {
      var checks = allowedBg.map(function (id) {
        var ab = R.findById(FE.DATA.ABILITIES, id);
        var checked = (state.abilities.bgTriple || []).indexOf(id) !== -1;
        return '<label style="display:inline-flex;align-items:center;gap:0.35rem;margin-right:0.85rem;cursor:pointer;"><input type="checkbox" data-bg-triple="' + id + '" ' + (checked ? 'checked' : '') + '> +1 ' + ab.abbr + '</label>';
      }).join('');
      bgSelectHtml = '<div>Scegli fino a 3 caratteristiche per il +1: <div style="margin-top:0.35rem;">' + checks + '</div></div>';
    }

    return (
      '<div class="step-overview"><strong>Cosa fai qui:</strong> Distribuisci i 6 punteggi classici (<strong>15, 14, 13, 12, 10, 8</strong>) sulle caratteristiche del tuo eroe. Se hai dubbi, clicca il bottone qui sotto per distribuirli automaticamente in base alla tua Classe!</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.85rem;">' +
        '<span style="font-size:0.84rem;color:var(--ink-soft);">Passa su <strong>(?)</strong> per sapere a cosa serve ogni caratteristica.</span>' +
        '<button type="button" class="btn btn-gold btn-sm" data-action="auto-abilities">Distribuisci in automatico per la mia Classe</button>' +
      '</div>' +
      methodControls +
      '<div class="abilities-grid">' + abilityBoxes + '</div>' +
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Bonus del tuo Passato (+2 / +1 oppure +1 / +1 / +1)</span>' +
          (isExpert ? '<label style="font-size:0.78rem;font-weight:600;display:flex;align-items:center;gap:0.3rem;"><input type="checkbox" data-bind-bool="abilities.bgUnlockAll" ' + (state.abilities.bgUnlockAll ? 'checked' : '') + '> Sblocca tutte</label>' : '') +
        '</div>' +
        '<div class="tab-row">' +
          '<button type="button" class="tab-btn ' + (state.abilities.bgMode === '2-1' ? 'is-active' : '') + '" data-bg-mode="2-1">+2 / +1</button>' +
          '<button type="button" class="tab-btn ' + (state.abilities.bgMode === '1-1-1' ? 'is-active' : '') + '" data-bg-mode="1-1-1">+1 / +1 / +1</button>' +
        '</div>' +
        bgSelectHtml +
      '</div>'
    );
  }

  function renderDefenseAndSkillsStep(isExpert) {
    var c = FE.RULES.computeCharacter(state);
    var R = FE.RULES;
    var classObj = R.findById(FE.DATA.CLASSES, state.build.classId);

    var armorOpts = FE.DATA.ARMORS.map(function (ar) {
      return '<option value="' + ar.id + '" ' + (state.combat.armorId === ar.id ? 'selected' : '') + '>' + esc(ar.name) + '</option>';
    }).join('');

    var skillRows = FE.DATA.SKILLS.map(function (sk) {
      var s = c.skills[sk.id];
      var cls = s.profLevel === 2 ? 'is-exp' : (s.profLevel === 1 ? 'is-prof' : '');
      var dot = s.profLevel === 2 ? 'M' : (s.profLevel === 1 ? '✓' : '');
      var isClassSkill = classObj && classObj.skillChoices.indexOf(sk.id) !== -1;
      return (
        '<button type="button" class="skill-row ' + cls + '" data-cycle-skill="' + sk.id + '">' +
          '<span class="skill-left">' +
            '<span class="prof-dot">' + dot + '</span>' +
            '<span>' + esc(sk.name) + ' <small style="color:var(--ink-muted);">(' + sk.ability.toUpperCase() + (isClassSkill ? ' • consigliata' : '') + ')</small> ' + tip(sk.help) + '</span>' +
          '</span>' +
          '<span class="skill-bonus">' + R.formatMod(s.bonus) + '</span>' +
        '</button>'
      );
    }).join('');

    var saveSection = '';
    if (isExpert) {
      var saveChecks = FE.DATA.ABILITIES.map(function (ab) {
        var prof = c.saves[ab.id].proficient;
        return '<button type="button" class="skill-row ' + (prof ? 'is-prof' : '') + '" data-toggle-save="' + ab.id + '"><span class="skill-left"><span class="prof-dot">' + (prof ? '✓' : '') + '</span> ' + esc(ab.name) + '</span><span class="skill-bonus">' + R.formatMod(c.saves[ab.id].bonus) + '</span></button>';
      }).join('');
      saveSection = '<div class="subcard"><div class="subcard-title"><span>Tiri Salvezza ' + tip('ts') + '</span></div><div class="skills-grid">' + saveChecks + '</div></div>';
    }

    return (
      '<div class="step-overview"><strong>Cosa fai qui:</strong> Scegli che armatura indossi e in quali abilità il tuo personaggio è addestrato (contrassegnate con <strong>✓</strong>).</div>' +
      '<div class="form-grid">' +
        '<div class="subcard">' +
          '<div class="subcard-title"><span>Punti Ferita (Salute) ' + tip('pf') + '</span><span class="badge badge-crimson">Max: ' + c.maxHp + '</span></div>' +
          (isExpert
            ? '<div class="tab-row"><button type="button" class="tab-btn ' + (state.combat.hpMode === 'auto' ? 'is-active' : '') + '" data-hp-mode="auto">Automatico</button><button type="button" class="tab-btn ' + (state.combat.hpMode === 'manual' ? 'is-active' : '') + '" data-hp-mode="manual">Manuale</button></div>' +
              (state.combat.hpMode === 'manual' ? '<input type="number" min="1" data-bind-num="combat.hpManual" value="' + esc(state.combat.hpManual || c.autoHp) + '">' : '')
            : '<p style="font-size:0.84rem;color:var(--ink-soft);margin:0;">Calcolati automaticamente al Livello ' + c.level + ' dal Dado Vita (d' + c.hitDie + ') più il tuo modificatore di Costituzione (' + R.formatMod(c.mods.cos) + ').</p>') +
        '</div>' +
        '<div class="subcard">' +
          '<div class="subcard-title"><span>Armatura &amp; Difesa ' + tip('ca') + '</span><span class="badge badge-gold">CA ' + c.ac + '</span></div>' +
          '<div class="field" style="margin-bottom:0.6rem;"><label>Armatura</label><select data-bind="combat.armorId">' + armorOpts + '</select></div>' +
          '<label style="display:flex;align-items:center;gap:0.4rem;font-size:0.86rem;cursor:pointer;"><input type="checkbox" data-bind-bool="combat.shield" ' + (state.combat.shield ? 'checked' : '') + '> Impugna uno Scudo (+2 CA)</label>' +
          (c.stealthDisadv ? '<div style="margin-top:0.45rem;font-size:0.78rem;color:var(--crimson);">Questa armatura è rumorosa: svantaggio in Furtività.</div>' : '') +
        '</div>' +
      '</div>' +
      saveSection +
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Abilità del Personaggio</span><span class="badge">Clicca per attivare ✓</span></div>' +
        '<div class="skills-grid">' + skillRows + '</div>' +
      '</div>'
    );
  }

  function renderGearAndMagicBlock(isExpert) {
    var c = FE.RULES.computeCharacter(state);
    var R = FE.RULES;

    var presetOpts = FE.DATA.WEAPON_PRESETS.map(function (wp, idx) {
      return '<option value="' + idx + '">' + esc(wp.name) + ' (' + esc(wp.damage) + ')</option>';
    }).join('');

    var weaponListHtml = state.gear.weapons.map(function (w, idx) {
      var atk = c.attacks[idx];
      return (
        '<div class="weapon-item">' +
          '<input type="text" value="' + esc(w.name) + '" data-weapon-idx="' + idx + '" data-weapon-field="name" placeholder="Arma">' +
          '<input type="text" value="' + esc(w.damage) + '" data-weapon-idx="' + idx + '" data-weapon-field="damage" placeholder="1d8 tagliente">' +
          '<input type="text" value="' + esc(w.mastery) + '" data-weapon-idx="' + idx + '" data-weapon-field="mastery" placeholder="Padronanza">' +
          '<div style="font-size:0.8rem;color:var(--ink-soft);"><strong>' + (atk ? R.formatMod(atk.attackBonus) : '+0') + '</strong> • ' + esc(atk ? atk.damageDisplay : '') + '</div>' +
          '<button type="button" class="btn btn-sm btn-danger-outline" data-remove-weapon="' + idx + '">Rimuovi</button>' +
        '</div>'
      );
    }).join('');

    var castAbOpts = ['int', 'sag', 'car'].map(function (abId) {
      var ab = R.findById(FE.DATA.ABILITIES, abId);
      return '<option value="' + abId + '" ' + (c.spellcasting.castingAbility === abId ? 'selected' : '') + '>' + ab.name + '</option>';
    }).join('');

    return (
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Armi ' + tip('padronanza') + '</span></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">' +
          '<select id="weapon-preset-select" style="flex:1 1 240px;">' + presetOpts + '</select>' +
          '<button type="button" class="btn btn-gold btn-sm" data-action="add-preset-weapon">+ Aggiungi Arma</button>' +
          (isExpert ? '<button type="button" class="btn btn-sm" data-action="add-custom-weapon">+ Arma Vuota</button>' : '') +
        '</div>' +
        '<div class="weapons-list">' + (weaponListHtml || '<p style="font-size:0.84rem;color:var(--ink-muted);margin:0;">Nessuna arma.</p>') + '</div>' +
      '</div>' +
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Equipaggiamento &amp; Oggetto Caro</span></div>' +
        '<div class="form-grid">' +
          '<div class="field field-full"><label>Oggetto caro / portafortuna che porta sempre con sé</label><input type="text" data-bind="gear.cherishedItem" value="' + esc(state.gear.cherishedItem) + '" placeholder="Es. Un vecchio orologio fermo, una sciarpa cucita a mano, un dado fortunato..."></div>' +
          '<div class="field"><label>Zaino &amp; Oggetti</label><textarea data-bind="gear.inventory">' + esc(state.gear.inventory) + '</textarea></div>' +
          '<div class="field"><label>Capacità speciali</label><textarea data-bind="gear.features">' + esc(state.gear.features) + '</textarea></div>' +
        '</div>' +
      '</div>' +
      (c.spellcasting.enabled || isExpert
        ? '<div class="subcard">' +
            '<div class="subcard-title"><span>Magia &amp; Incantesimi ' + tip('incantesimi') + '</span>' +
              '<label style="font-size:0.8rem;font-weight:600;display:flex;align-items:center;gap:0.35rem;"><input type="checkbox" data-bind-bool="magic.enabled" ' + (c.spellcasting.enabled ? 'checked' : '') + '> Attiva</label>' +
            '</div>' +
            (c.spellcasting.enabled
              ? '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.7rem;"><span class="badge badge-crimson">CD ' + c.spellcasting.dc + '</span><span class="badge badge-crimson">Attacco ' + R.formatMod(c.spellcasting.attackBonus) + '</span></div>' +
                '<div class="form-grid">' +
                  '<div class="field"><label>Caratteristica Magica</label><select data-bind="magic.castingAbility">' + castAbOpts + '</select></div>' +
                  '<div class="field"><label>Trucchetti (a volontà)</label><input type="text" data-bind="magic.cantrips" value="' + esc(state.magic.cantrips) + '"></div>' +
                  '<div class="field field-full"><label>Incantesimi pronti</label><textarea data-bind="magic.spells">' + esc(state.magic.spells) + '</textarea></div>' +
                '</div>'
              : '<p style="font-size:0.84rem;color:var(--ink-muted);margin:0;">Nessun incantesimo attivo per questa classe.</p>') +
          '</div>'
        : '')
    );
  }

  function renderPromptChips(targetPath, promptList) {
    if (!promptList || !promptList.length) return '';
    return (
      '<div class="prompt-chips">' +
        promptList.map(function (txt) {
          return '<button type="button" class="prompt-chip" data-fill-target="' + targetPath + '" data-fill-text="' + esc(txt) + '">💡 ' + esc(txt) + '</button>';
        }).join('') +
      '</div>'
    );
  }

  function renderStoryStep(isCompact) {
    return (
      '<div class="step-overview"><strong>Cosa fai qui:</strong> Racconta chi è il tuo personaggio prima che inizi l\'avventura. Se sei a corto di idee puoi cliccare sugli spunti 💡 sotto le caselle!</div>' +
      '<div class="subcard">' +
        '<div class="subcard-title"><span>Origini, Affetti &amp; Momenti Felici</span></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label>Da dove viene? (Origini)</label><textarea data-bind="story.origins" placeholder="Villaggio, famiglia, mestiere precedente...">' + esc(state.story.origins) + '</textarea>' + renderPromptChips('story.origins', FE.DATA.STORY_PROMPTS.origins) + '</div>' +
          '<div class="field"><label>Perché parte per questa avventura?</label><textarea data-bind="story.callToAdventure" placeholder="Cosa cerca o spera di ottenere?">' + esc(state.story.callToAdventure) + '</textarea>' + renderPromptChips('story.callToAdventure', FE.DATA.STORY_PROMPTS.callToAdventure) + '</div>' +
          '<div class="field"><label>Un bel ricordo o momento felice del passato</label><textarea data-bind="story.happyMemory" placeholder="Una festa, un traguardo, una persona che lo faceva ridere...">' + esc(state.story.happyMemory) + '</textarea>' + renderPromptChips('story.happyMemory', FE.DATA.STORY_PROMPTS.happyMemory) + '</div>' +
          '<div class="field"><label>Cosa lo mette sempre di buon umore?</label><input type="text" data-bind="story.goodMood" value="' + esc(state.story.goodMood) + '" placeholder="Es. Buon cibo, una canzone da taverna, aiutare un amico"></div>' +
          '<div class="field"><label>Una persona cara nel mondo (per il Master)</label><input type="text" data-bind="story.lovedOnes" value="' + esc(state.story.lovedOnes) + '" placeholder="Es. La sorella minore Elena, un vecchio maestro..."></div>' +
          '<div class="field"><label>Un suo oggetto portafortuna o caro</label><input type="text" data-bind="gear.cherishedItem" value="' + esc(state.gear.cherishedItem) + '" placeholder="Es. Un vecchio medaglione, una lettera, un dado d\'osso"></div>' +
        '</div>' +
      '</div>' +

      '<div class="subcard">' +
        '<div class="subcard-title"><span>Carattere &amp; Sfumature Personali</span></div>' +
        '<div class="form-grid">' +
          (!isCompact
            ? '<div class="field"><label>Tratti caratteriali</label><textarea data-bind="story.personalityTraits">' + esc(state.story.personalityTraits) + '</textarea></div>' +
              '<div class="field"><label>Ideali e valori</label><textarea data-bind="story.ideals">' + esc(state.story.ideals) + '</textarea></div>' +
              '<div class="field"><label>Legami</label><textarea data-bind="story.bonds">' + esc(state.story.bonds) + '</textarea></div>' +
              '<div class="field"><label>Difetti o piccole debolezze</label><textarea data-bind="story.flaws">' + esc(state.story.flaws) + '</textarea></div>'
            : '') +
          '<div class="field"><label>Un piccolo segreto che tiene per sé</label><textarea data-bind="story.secret" placeholder="Una bugia detta a fin di bene, un errore passato, qualcosa che nasconde...">' + esc(state.story.secret) + '</textarea></div>' +
          '<div class="field"><label>Una situazione o luogo che lo mette a disagio</label><textarea data-bind="story.uneasyPlace" placeholder="Es. Stanze chiuse, acque profonde, grandi folle, tempeste...">' + esc(state.story.uneasyPlace) + '</textarea></div>' +
          '<div class="field"><label>Cosa gli rovina il sonno al bivacco o cosa teme di perdere?</label><textarea data-bind="story.fearOfLoss" placeholder="La fiducia degli amici, un ricordo caro, la propria libertà...">' + esc(state.story.fearOfLoss) + '</textarea></div>' +
          '<div class="field"><label>Come reagisce davanti a qualcosa di strano o imprevisto?</label><input type="text" data-bind="story.unexplainedReaction" value="' + esc(state.story.unexplainedReaction) + '" placeholder="Es. Fa battute per spezzare la tensione / Estrae subito l\'arma / Osserva in silenzio">' + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderFinalCalibrationStep() {
    var c = FE.RULES.computeCharacter(state);
    var R = FE.RULES;
    var cal = state.tableCalibration;
    var hasWorker = Boolean(FE.STATE.getWorkerBaseUrl());

    var themeRows = FE.DATA.CALIBRATION_THEMES.map(function (th) {
      var val = (cal.themes && cal.themes[th.id]) || 'neutral';
      return (
        '<div class="theme-row">' +
          '<div class="theme-info">' +
            '<div class="theme-name">' + esc(th.label) + '</div>' +
            '<div class="theme-desc">' + esc(th.desc) + '</div>' +
          '</div>' +
          '<div class="theme-options">' +
            '<button type="button" class="tri-btn is-love ' + (val === 'love' ? 'is-active' : '') + '" data-theme-id="' + th.id + '" data-theme-val="love">Adoro!</button>' +
            '<button type="button" class="tri-btn is-neutral ' + (val === 'neutral' ? 'is-active' : '') + '" data-theme-id="' + th.id + '" data-theme-val="neutral">Indifferente</button>' +
            '<button type="button" class="tri-btn is-thrill ' + (val === 'thrill' ? 'is-active' : '') + '" data-theme-id="' + th.id + '" data-theme-val="thrill">Da brividi (ma ok!)</button>' +
            '<button type="button" class="tri-btn is-limit ' + (val === 'limit' ? 'is-active' : '') + '" data-theme-id="' + th.id + '" data-theme-val="limit">Meglio evitare</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="step-overview"><strong>Ultimo passo!</strong> Aiuta il Master a calibrare lo stile dell\'avventura sui gusti di tutto il tavolo (cosa ti diverte di più e cosa preferisci evitare). Questa parte resta privata per il Master e non finisce nella scheda stampata.</div>' +

      '<div class="subcard">' +
        '<div class="subcard-title"><span>I tuoi Gusti di Giocatore (Solo per il Master)</span><span class="badge">Privata</span></div>' +
        '<div class="form-grid">' +
          '<div class="field">' +
            '<label>Che tipo di partita ti diverte di più?</label>' +
            '<select data-bind="tableCalibration.playStyle">' +
              '<option value="ruolo" ' + (cal.playStyle === 'ruolo' ? 'selected' : '') + '>Dialoghi, interpretazione &amp; misteri</option>' +
              '<option value="equilibrato" ' + (cal.playStyle === 'equilibrato' ? 'selected' : '') + '>Un mix equilibrato di tutto</option>' +
              '<option value="tattico" ' + (cal.playStyle === 'tattico' ? 'selected' : '') + '>Azione, sfide &amp; combattimenti</option>' +
            '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label>Intensità drammatica gradita: <strong>' + esc(cal.intensity) + ' / 5</strong></label>' +
            '<input type="range" min="1" max="5" step="1" data-bind-num="tableCalibration.intensity" value="' + esc(cal.intensity) + '">' +
            '<span class="field-hint">1 = leggera e scanzonata • 5 = intensa e immersiva</span>' +
          '</div>' +
        '</div>' +
        '<p style="font-size:0.84rem;color:var(--ink-soft);margin-bottom:0.65rem;">Segna a colpo d\'occhio quali ingredienti fantasy ti piacciono, quali ti danno quel sano brivido d\'avventura e quali preferisci tenere fuori:</p>' +
        '<div class="theme-matrix">' + themeRows + '</div>' +
        '<div class="form-grid" style="margin-top:0.9rem;">' +
          '<div class="field"><label>Film, serie o videogiochi fantasy/avventura che adori</label><textarea data-bind="tableCalibration.favoriteMedia" placeholder="Es. Il Signore degli Anelli, Baldur\'s Gate 3, Witcher, Princess Mononoke...">' + esc(cal.favoriteMedia) + '</textarea></div>' +
          '<div class="field"><label>Una scena o atmosfera che ti colpisce molto (facoltativo)</label><textarea data-bind="tableCalibration.memorableScene" placeholder="Es. Una taverna accogliente prima del viaggio, oppure un bosco nella nebbia dove non vedi chi parla...">' + esc(cal.memorableScene) + '</textarea></div>' +
          '<div class="field field-full"><label>Altre note o cose da evitare per il Master (facoltativo)</label><textarea data-bind="tableCalibration.privateNotes" placeholder="Qualsiasi richiesta di comfort o idea che vuoi condividere solo con il DM">' + esc(cal.privateNotes) + '</textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="subcard">' +
        '<div class="subcard-title"><span>Salvataggio &amp; Consegna al Master</span><span class="badge badge-green">Pronto</span></div>' +
        '<div class="gold-banner">' +
          '<strong>' + esc(state.identity.characterName || 'Personaggio senza nome') + '</strong> — ' +
          esc(c.speciesLabel) + ' ' + esc(c.classLabel) + ' (Liv. ' + c.level + ') • PF ' + c.maxHp + ', CA ' + c.ac + ', Iniziativa ' + R.formatMod(c.initiative) + '.' +
        '</div>' +
        (state.ui.cloudStatus ? '<div class="green-banner">' + esc(state.ui.cloudStatus) + '</div>' : '') +
        '<div style="display:flex;flex-wrap:wrap;gap:0.6rem;">' +
          (hasWorker
            ? '<button type="button" class="btn btn-primary" data-action="submit-cloud" ' + (cloudSending ? 'disabled' : '') + '>' + (cloudSending ? 'Invio in corso...' : '1. Salva &amp; Invia Automaticamente al Master') + '</button>'
            : '') +
          '<button type="button" class="btn ' + (hasWorker ? '' : 'btn-primary') + '" data-action="export-json">' + (hasWorker ? 'Scarica Copia Backup (.json)' : '1. Scarica Scheda per il Master (.json)') + '</button>' +
          '<button type="button" class="btn btn-gold" data-action="print-pdf">Stampa / Salva PDF Scheda</button>' +
          '<button type="button" class="btn" data-action="copy-summary">Copia Riepilogo</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderWizard() {
    var body = document.getElementById('wizard-content');
    if (!body) return;
    var mode = state.ui.mode || 'guided';
    var step = state.ui.currentStep;
    var steps = getSteps();
    var totalSteps = steps.length;
    var html = '';

    if (mode === 'guided') {
      if (step === 1) html = '<h2>Passo 1: Chi sei &amp; Ritratto</h2>' + renderIdentityAndSpeciesStep(false);
      else if (step === 2) html = '<h2>Passo 2: Eroe &amp; Passato</h2>' + renderClassAndBgStep(true, false);
      else if (step === 3) html = '<h2>Passo 3: La tua Storia</h2>' + renderStoryStep(true);
      else html = '<h2>Passo 4: Gusti di Gioco &amp; Invio</h2>' + renderFinalCalibrationStep();
    } else if (mode === 'simple') {
      if (step === 1) html = '<h2>Passo 1: Identità, Specie &amp; Ritratto</h2>' + renderIdentityAndSpeciesStep(false);
      else if (step === 2) html = '<h2>Passo 2: Classe &amp; Passato</h2>' + renderClassAndBgStep(false, false);
      else if (step === 3) html = '<h2>Passo 3: Caratteristiche (Serie Standard)</h2>' + renderAbilitiesStep(false);
      else if (step === 4) html = '<h2>Passo 4: Difesa, Salute &amp; Abilità</h2>' + renderDefenseAndSkillsStep(false);
      else if (step === 5) html = '<h2>Passo 5: Equipaggiamento &amp; Storia</h2>' + renderGearAndMagicBlock(false) + renderStoryStep(true);
      else html = '<h2>Passo 6: Gusti di Gioco &amp; Invio</h2>' + renderFinalCalibrationStep();
    } else {
      if (step === 1) html = '<h2>Passo 1: Identità &amp; Specie (2024)</h2>' + renderIdentityAndSpeciesStep(true);
      else if (step === 2) html = '<h2>Passo 2: Classe, Sottoclasse, Background &amp; Talenti</h2>' + renderClassAndBgStep(false, true);
      else if (step === 3) html = '<h2>Passo 3: Caratteristiche &amp; Bonus Background</h2>' + renderAbilitiesStep(true);
      else if (step === 4) html = '<h2>Passo 4: Punti Ferita, Difesa &amp; Abilità</h2>' + renderDefenseAndSkillsStep(true);
      else if (step === 5) html = '<h2>Passo 5: Armi, Equipaggiamento &amp; Magia</h2>' + renderGearAndMagicBlock(true);
      else if (step === 6) html = '<h2>Passo 6: Storia &amp; Profondità del PG</h2>' + renderStoryStep(false);
      else html = '<h2>Passo 7: Gusti di Tavolo &amp; Consegna</h2>' + renderFinalCalibrationStep();
    }

    var hasWorker = Boolean(FE.STATE.getWorkerBaseUrl());
    var finalBtn = hasWorker
      ? '<button type="button" class="btn btn-primary" data-action="submit-cloud">Salva &amp; Invia al Master</button>'
      : '<button type="button" class="btn btn-primary" data-action="export-json">Scarica .json per il Master</button>';

    var navHtml =
      '<div class="wizard-nav">' +
        '<button type="button" class="btn" data-action="prev-step" ' + (step <= 1 ? 'disabled' : '') + '>&larr; Passo Precedente</button>' +
        '<span style="font-size:0.84rem;color:var(--ink-muted);">Passo ' + step + ' di ' + totalSteps + '</span>' +
        (step < totalSteps ? '<button type="button" class="btn btn-primary" data-action="next-step">Passo Successivo &rarr;</button>' : finalBtn) +
      '</div>';

    body.innerHTML = html + navHtml;
  }

  function renderPrintSheet() {
    var el = document.getElementById('print-sheet');
    if (!el) return;
    var c = FE.RULES.computeCharacter(state);
    var R = FE.RULES;

    var abCells = FE.DATA.ABILITIES.map(function (ab) {
      return (
        '<div class="ps-ab-cell">' +
          '<div style="font-size:8pt;font-weight:700;">' + ab.abbr + '</div>' +
          '<div class="ps-ab-mod">' + R.formatMod(c.mods[ab.id]) + '</div>' +
          '<div style="font-size:8.5pt;">' + c.scores[ab.id] + ' (TS ' + R.formatMod(c.saves[ab.id].bonus) + (c.saves[ab.id].proficient ? '*' : '') + ')</div>' +
        '</div>'
      );
    }).join('');

    var skillItems = FE.DATA.SKILLS.map(function (sk) {
      var s = c.skills[sk.id];
      var mark = s.profLevel === 2 ? '◆ ' : (s.profLevel === 1 ? '● ' : '○ ');
      return '<li>' + mark + esc(sk.name) + ' (' + sk.ability.toUpperCase() + '): <strong>' + R.formatMod(s.bonus) + '</strong></li>';
    }).join('');

    var weaponRows = c.attacks.map(function (a) {
      return '<tr><td>' + esc(a.name) + '</td><td>' + R.formatMod(a.attackBonus) + '</td><td>' + esc(a.damageDisplay) + '</td><td>' + esc(a.mastery || a.properties) + '</td></tr>';
    }).join('');

    var portraitImg = state.identity.portraitDataUrl
      ? '<img src="' + state.identity.portraitDataUrl + '" class="ps-portrait" alt="Ritratto">'
      : '';

    var marks = FE.STATE.getDistinctiveMarksLabels(state.identity);
    var marksHtml = marks.length ? '<p style="font-size:8.5pt;margin:0 0 4pt 0;"><strong>Segni particolari:</strong> ' + esc(marks.join(', ')) + '</p>' : '';

    el.innerHTML =
      '<div class="ps-header">' +
        '<div class="ps-header-left">' +
          portraitImg +
          '<div>' +
            '<h1 class="ps-title">' + esc(state.identity.characterName || 'Personaggio D&D 2024') + '</h1>' +
            '<div class="ps-meta">' +
              esc(c.speciesLabel) + (state.identity.speciesLineage ? ' (' + esc(state.identity.speciesLineage) + ')' : '') + ' • ' +
              esc(c.classLabel) + (state.build.subclass && c.level >= 3 ? ' (' + esc(state.build.subclass) + ')' : '') + ' Liv. ' + c.level + ' • ' +
              'Background: ' + esc(c.backgroundLabel) + ' • Talento: ' + esc(c.originFeatLabel) +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ps-meta" style="text-align:right;">Giocatore: ' + esc(state.identity.playerName || '-') + '<br>Allineamento: ' + esc(state.identity.alignment) + '</div>' +
      '</div>' +
      '<div class="ps-stats-row">' +
        '<div class="ps-box"><strong>CA:</strong> ' + c.ac + '</div>' +
        '<div class="ps-box"><strong>PF Max:</strong> ' + c.maxHp + '</div>' +
        '<div class="ps-box"><strong>Iniziativa:</strong> ' + R.formatMod(c.initiative) + '</div>' +
        '<div class="ps-box"><strong>Velocità:</strong> ' + esc(state.identity.speed) + '</div>' +
        '<div class="ps-box"><strong>Perc. Passiva:</strong> ' + c.passivePerception + ' (PB ' + R.formatMod(c.proficiencyBonus) + ')</div>' +
      '</div>' +
      '<div class="ps-abilities">' + abCells + '</div>' +
      '<div class="ps-grid-2">' +
        '<div class="ps-box"><h3>Abilità (● comp. ◆ maestria)</h3><ul class="ps-list-compact" style="columns:2;list-style:none;padding-left:0;">' + skillItems + '</ul></div>' +
        '<div class="ps-box"><h3>Attacchi &amp; Armi</h3><table class="ps-table"><thead><tr><th>Arma</th><th>Att.</th><th>Danno</th><th>Note</th></tr></thead><tbody>' + (weaponRows || '<tr><td colspan="4">Nessuna arma</td></tr>') + '</tbody></table><div style="margin-top:6pt;font-size:8.5pt;"><strong>Lingue:</strong> ' + esc(state.combat.languages) + '<br><strong>Strumenti:</strong> ' + esc(state.combat.tools) + '</div></div>' +
      '</div>' +
      '<div class="ps-grid-2">' +
        '<div class="ps-box"><h3>Privilegi &amp; Equipaggiamento</h3><p style="font-size:8.5pt;margin:0 0 4pt 0;"><strong>Privilegi:</strong> ' + esc(state.gear.features || '-') + '</p><p style="font-size:8.5pt;margin:0 0 4pt 0;"><strong>Inventario:</strong> ' + esc(state.gear.inventory || '-') + '</p>' + (c.spellcasting.enabled ? '<p style="font-size:8.5pt;margin:0;"><strong>Magia (' + c.spellcasting.castingAbility.toUpperCase() + '):</strong> CD ' + c.spellcasting.dc + ', Att ' + R.formatMod(c.spellcasting.attackBonus) + '. Trucchetti: ' + esc(state.magic.cantrips || '-') + '. Incantesimi: ' + esc(state.magic.spells || '-') + '</p>' : '') + '</div>' +
        '<div class="ps-box"><h3>Storia &amp; Legami</h3>' + marksHtml + '<p style="font-size:8.5pt;margin:0 0 4pt 0;"><strong>Origini:</strong> ' + esc(state.story.origins || '-') + '</p><p style="font-size:8.5pt;margin:0;"><strong>Persone care / Legami:</strong> ' + esc(state.story.lovedOnes || state.story.bonds || '-') + '</p></div>' +
      '</div>';
  }

  function fullRender() {
    enforceLevelRule();
    renderHeaderState();
    var welcome = document.getElementById('welcome-screen');
    var wizardShell = document.getElementById('wizard-shell');
    if (!state.ui.mode) {
      if (welcome) welcome.style.display = 'block';
      if (wizardShell) wizardShell.style.display = 'none';
      renderWelcome();
      renderPrintSheet();
      return;
    }
    if (welcome) welcome.style.display = 'none';
    if (wizardShell) wizardShell.style.display = 'block';
    var maxStep = getSteps().length;
    if (state.ui.currentStep > maxStep) state.ui.currentStep = maxStep;
    renderStepper();
    renderWizard();
    renderSummary();
    renderPrintSheet();
  }

  function handleGlobalInput(e) {
    var t = e.target;
    if (t.dataset.swapStd) {
      var abKey = t.dataset.swapStd;
      var newVal = Number(t.value);
      var oldVal = Number(state.abilities.base[abKey]);
      var otherAb = Object.keys(state.abilities.base).find(function (k) {
        return k !== abKey && Number(state.abilities.base[k]) === newVal;
      });
      state.abilities.base[abKey] = newVal;
      if (otherAb) state.abilities.base[otherAb] = oldVal;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }
    if (t.dataset.bind) {
      setByPath(state, t.dataset.bind, t.value);
      saveAndRefreshSide();
      if (t.tagName === 'SELECT' && t.dataset.bind === 'abilities.bgPlus2') {
        if (state.abilities.bgPlus1 === t.value) {
          var bg = FE.RULES.findById(FE.DATA.BACKGROUNDS, state.build.backgroundId);
          var pool = state.abilities.bgUnlockAll || !bg ? FE.DATA.ABILITIES.map(function (a) { return a.id; }) : bg.abilities;
          var alt = pool.find(function (id) { return id !== t.value; });
          if (alt) state.abilities.bgPlus1 = alt;
        }
        fullRender();
      } else if (t.tagName === 'SELECT' && (t.dataset.bind === 'combat.armorId' || t.dataset.bind === 'build.originFeatId' || t.dataset.bind === 'magic.castingAbility')) {
        fullRender();
      }
      return;
    }
    if (t.dataset.bindNum) {
      var val = t.value === '' ? 0 : Number(t.value);
      setByPath(state, t.dataset.bindNum, val);
      saveAndRefreshSide();
      if (t.dataset.bindNum === 'tableCalibration.intensity') {
        var lbl = t.previousElementSibling;
        if (lbl) lbl.innerHTML = 'Intensità drammatica gradita: <strong>' + val + ' / 5</strong>';
      }
      return;
    }
    if (t.dataset.bindBool) {
      setByPath(state, t.dataset.bindBool, Boolean(t.checked));
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }
    if (t.dataset.bgTriple) {
      var abId = t.dataset.bgTriple;
      var arr = state.abilities.bgTriple || [];
      if (t.checked) {
        if (arr.indexOf(abId) === -1) {
          if (arr.length >= 3) {
            t.checked = false;
            showToast('Puoi selezionare al massimo 3 caratteristiche.');
            return;
          }
          arr.push(abId);
        }
      } else {
        arr = arr.filter(function (x) { return x !== abId; });
      }
      state.abilities.bgTriple = arr;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }
    if (t.dataset.weaponIdx !== undefined && t.dataset.weaponField) {
      var idx = Number(t.dataset.weaponIdx);
      if (state.gear.weapons[idx]) {
        state.gear.weapons[idx][t.dataset.weaponField] = t.value;
        saveAndRefreshSide();
      }
    }
  }

  function openPortraitLightbox() {
    if (!state.identity.portraitDataUrl) return;
    closePortraitLightbox();
    var overlay = document.createElement('div');
    overlay.id = 'portrait-lightbox';
    overlay.className = 'portrait-lightbox';
    overlay.innerHTML =
      '<div class="portrait-lightbox-card">' +
        '<img src="' + state.identity.portraitDataUrl + '" alt="Ritratto ingrandito">' +
        '<div style="display:flex;justify-content:center;gap:0.6rem;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-gold btn-sm" data-action="download-portrait">Scarica Ritratto (.jpg)</button>' +
          '<button type="button" class="btn btn-sm" data-action="close-lightbox">Chiudi</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
  }

  function closePortraitLightbox() {
    var old = document.getElementById('portrait-lightbox');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function downloadPortraitImage() {
    if (!state.identity.portraitDataUrl) return;
    var nameSlug = (state.identity.characterName || state.identity.playerName || 'eroe')
      .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'eroe';
    var a = document.createElement('a');
    a.href = state.identity.portraitDataUrl;
    a.download = 'ritratto_' + nameSlug + '.jpg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function handleGlobalClick(e) {
    var tipEl = e.target.closest('.help-tip');
    if (tipEl) {
      tipEl.classList.toggle('is-open');
      return;
    }
    document.querySelectorAll('.help-tip.is-open').forEach(function (x) { x.classList.remove('is-open'); });

    if (e.target.id === 'portrait-lightbox') {
      closePortraitLightbox();
      return;
    }

    var imgZoom = e.target.closest('img[data-action="zoom-portrait"]');
    if (imgZoom) {
      openPortraitLightbox();
      return;
    }

    var btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.toggleMark) {
      var markId = btn.dataset.toggleMark;
      var marks = Array.isArray(state.identity.distinctiveMarks) ? state.identity.distinctiveMarks.slice() : [];
      if (marks.indexOf(markId) !== -1) {
        marks = marks.filter(function (x) { return x !== markId; });
      } else {
        marks.push(markId);
      }
      state.identity.distinctiveMarks = marks;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.pickMode) {
      state.ui.mode = btn.dataset.pickMode;
      state.ui.currentStep = 1;
      if (state.ui.mode === 'guided') {
        FE.RULES.applyQuickBuild(state);
      }
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.stepGoto) {
      state.ui.currentStep = Number(btn.dataset.stepGoto);
      FE.STATE.saveDraft(state);
      fullRender();
      global.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (btn.dataset.selectSpecies) {
      var spId = btn.dataset.selectSpecies;
      var sp = FE.RULES.findById(FE.DATA.SPECIES, spId);
      state.identity.speciesId = spId;
      if (sp) {
        state.identity.size = sp.size;
        state.identity.speed = sp.speed;
        state.identity.speciesLineage = sp.lineages && sp.lineages.length ? sp.lineages[0] : '';
      }
      if (state.ui.mode === 'guided') FE.RULES.applyQuickBuild(state);
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.selectClass) {
      state.build.classId = btn.dataset.selectClass;
      var cl = FE.RULES.findById(FE.DATA.CLASSES, state.build.classId);
      if (cl) {
        state.build.subclass = cl.subclasses[0] || '';
        if (state.ui.mode === 'guided') {
          FE.RULES.applyQuickBuild(state);
        } else {
          state.build.hitDie = cl.hitDie;
          state.combat.saveProficiencies = cl.saves.slice();
          state.magic.enabled = cl.casterType !== 'none';
          if (cl.castingAbility) state.magic.castingAbility = cl.castingAbility;
        }
      }
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.selectBg) {
      state.build.backgroundId = btn.dataset.selectBg;
      if (state.ui.mode === 'guided') {
        FE.RULES.applyQuickBuild(state);
      } else {
        var bg = FE.RULES.findById(FE.DATA.BACKGROUNDS, state.build.backgroundId);
        if (bg) {
          state.build.originFeatId = bg.featId || 'custom';
          state.abilities.bgPlus2 = bg.abilities[0] || 'for';
          state.abilities.bgPlus1 = bg.abilities[1] || 'cos';
          state.abilities.bgTriple = bg.abilities.slice(0, 3);
        }
      }
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.fillTarget && btn.dataset.fillText) {
      setByPath(state, btn.dataset.fillTarget, btn.dataset.fillText);
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.abilityMethod) {
      state.abilities.method = btn.dataset.abilityMethod;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.bgMode) {
      state.abilities.bgMode = btn.dataset.bgMode;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.toggleSave) {
      var sId = btn.dataset.toggleSave;
      var list = state.combat.saveProficiencies || [];
      state.combat.saveProficiencies = list.indexOf(sId) !== -1 ? list.filter(function (x) { return x !== sId; }) : list.concat([sId]);
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.cycleSkill) {
      var skId = btn.dataset.cycleSkill;
      var curLv = Number(state.combat.skills[skId]) || 0;
      var maxMod = state.ui.mode === 'expert' ? 3 : 2;
      state.combat.skills[skId] = (curLv + 1) % maxMod;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.hpMode) {
      state.combat.hpMode = btn.dataset.hpMode;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.removeWeapon !== undefined) {
      state.gear.weapons.splice(Number(btn.dataset.removeWeapon), 1);
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    if (btn.dataset.themeId && btn.dataset.themeVal) {
      state.tableCalibration.themes[btn.dataset.themeId] = btn.dataset.themeVal;
      FE.STATE.saveDraft(state);
      fullRender();
      return;
    }

    var action = btn.dataset.action;
    if (!action) return;

    if (action === 'toggle-mobile-summary') {
      mobileSummaryOpen = !mobileSummaryOpen;
      renderMobileSummaryBar(FE.RULES.computeCharacter(state));
    } else if (action === 'change-mode') {
      state.ui.mode = null;
      FE.STATE.saveDraft(state);
      fullRender();
    } else if (action === 'prev-step' && state.ui.currentStep > 1) {
      state.ui.currentStep -= 1;
      FE.STATE.saveDraft(state);
      fullRender();
      global.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'next-step' && state.ui.currentStep < getSteps().length) {
      state.ui.currentStep += 1;
      FE.STATE.saveDraft(state);
      fullRender();
      global.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'apply-quick-build') {
      FE.RULES.applyQuickBuild(state);
      FE.STATE.saveDraft(state);
      fullRender();
      showToast('Build consigliata di Livello ' + state.identity.level + ' applicata!');
    } else if (action === 'auto-abilities') {
      FE.RULES.applyQuickBuild(state, { onlyAbilities: true });
      FE.STATE.saveDraft(state);
      fullRender();
      showToast('Punteggi distribuiti al meglio per la tua Classe!');
    } else if (action === 'roll-4d6') {
      var pool = FE.RULES.roll4d6DropLowest();
      state.abilities.rolledPool = pool;
      FE.DATA.ABILITIES.forEach(function (a, i) { state.abilities.base[a.id] = pool[i].total; });
      FE.STATE.saveDraft(state);
      fullRender();
      showToast('Nuovi 6 punteggi tirati (4d6 scarta il minore)!');
    } else if (action === 'add-preset-weapon') {
      var sel = document.getElementById('weapon-preset-select');
      var preset = FE.DATA.WEAPON_PRESETS[sel ? Number(sel.value) : 0];
      if (preset) {
        state.gear.weapons.push(Object.assign({ proficient: true }, preset));
        FE.STATE.saveDraft(state);
        fullRender();
      }
    } else if (action === 'add-custom-weapon') {
      state.gear.weapons.push({ name: 'Arma Personalizzata', damage: '1d6', ability: 'for', properties: '', mastery: '', proficient: true });
      FE.STATE.saveDraft(state);
      fullRender();
    } else if (action === 'pick-portrait') {
      var pInp = document.getElementById('portrait-file-input');
      if (pInp) pInp.click();
    } else if (action === 'zoom-portrait') {
      openPortraitLightbox();
    } else if (action === 'close-lightbox') {
      closePortraitLightbox();
    } else if (action === 'download-portrait') {
      downloadPortraitImage();
    } else if (action === 'clear-portrait') {
      state.identity.portraitDataUrl = '';
      FE.STATE.saveDraft(state);
      fullRender();
    } else if (action === 'generate-portrait') {
      aiLoading = true;
      fullRender();
      FE.STATE.generateAiPortrait(state).then(function (dataUrl) {
        aiLoading = false;
        state.identity.portraitDataUrl = dataUrl;
        FE.STATE.saveDraft(state);
        fullRender();
        showToast('Ritratto AI generato con successo!');
      }).catch(function (err) {
        aiLoading = false;
        fullRender();
        showToast(err.message);
      });
    } else if (action === 'submit-cloud') {
      cloudSending = true;
      state.ui.cloudStatus = '';
      fullRender();
      FE.STATE.submitToCloud(state).then(function (res) {
        cloudSending = false;
        state.ui.cloudStatus = 'Scheda salvata e inviata al Master (' + res.fileName + ')! Puoi aggiornarla e reinviarla in qualsiasi momento.';
        FE.STATE.saveDraft(state);
        fullRender();
        showToast('Scheda inviata al Master su GitHub!');
      }).catch(function (err) {
        cloudSending = false;
        fullRender();
        showToast(err.message + ' Puoi comunque scaricare il file .json qui sotto.');
      });
    } else if (action === 'export-json') {
      var fname = FE.STATE.downloadJsonPackage(state);
      showToast('Scaricato ' + fname + '!');
    } else if (action === 'print-pdf') {
      renderPrintSheet();
      global.print();
    } else if (action === 'copy-summary') {
      var text = FE.STATE.buildPublicSummaryText(state);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('Riepilogo copiato negli appunti!');
        });
      }
    } else if (action === 'reset-all') {
      if (global.confirm('Vuoi azzerare la scheda attuale e ricominciare da capo?')) {
        state = FE.STATE.resetDraft();
        fullRender();
        showToast('Nuova scheda inizializzata.');
      }
    } else if (action === 'trigger-import') {
      var inp = document.getElementById('import-json-input');
      if (inp) inp.click();
    }
  }

  function init() {
    state = FE.STATE.loadDraft();
    fullRender();

    document.addEventListener('input', handleGlobalInput);
    document.addEventListener('change', handleGlobalInput);
    document.addEventListener('click', handleGlobalClick);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePortraitLightbox();
    });

    var portraitInp = document.getElementById('portrait-file-input');
    if (portraitInp) {
      portraitInp.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        FE.STATE.compressImageFile(file, 768).then(function (dataUrl) {
          state.identity.portraitDataUrl = dataUrl;
          FE.STATE.saveDraft(state);
          fullRender();
          showToast('Ritratto caricato e ottimizzato!');
        }).catch(function (err) {
          showToast(err.message);
        });
        portraitInp.value = '';
      });
    }

    var importInp = document.getElementById('import-json-input');
    if (importInp) {
      importInp.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          try {
            state = FE.STATE.importJsonPackage(ev.target.result);
            fullRender();
            showToast('Scheda caricata con successo!');
          } catch (err) {
            showToast('Errore: ' + err.message);
          }
          importInp.value = '';
        };
        reader.readAsText(file);
      });
    }

    if ('serviceWorker' in navigator && (global.location.protocol === 'https:' || global.location.hostname === 'localhost' || global.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
