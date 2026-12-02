/* ==========================================================================
   Forgia dell'Eroe — Configurazione del Dungeon Master
   ========================================================================== */

(function (global) {
  'use strict';

  global.ForgiaEroeConfig = {
    // Livello iniziale predefinito (per neofiti consigliato: 1)
    defaultLevel: 1,

    // Se true, nelle modalità "100% Guidata" e "Semplice" il livello resta bloccato a defaultLevel
    lockLevelForBeginners: true,

    // URL del tuo Cloudflare Worker per salvataggio automatico su GitHub e ritratti AI.
    // Esempio: 'https://forgia-eroe-bridge.tuonome.workers.dev'
    // Se vuoto (''), l'app funziona offline con download manuale .json e upload immagine.
    workerUrl: 'https://forgia-eroe-bridge.lucacaimi60.workers.dev',

    // Abilita il pulsante "Genera Ritratto AI" (richiede workerUrl configurato con Workers AI)
    enableAiPortrait: true
  };
})(window);
