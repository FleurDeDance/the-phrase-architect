/* ==========================================================================
   The Phrase Architect — Main Application Engine (app.js)
   Fleur de Dance • Musicality Lab
   Modes: Phrase Pulse | Hit Hunter | Bridge to 1 | Track Lab
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'phrase-architect-state-v1';
  const BLUEPRINTS_KEY = 'phrase-architect-blueprints-v1';

  const P = window.PHRASE_PRESETS;
  const Audio = window.PhraseAudio;

  // --------------------------------------------------------------------------
  // 1. Application State
  // --------------------------------------------------------------------------
  const DEFAULT_STATE = {
    mode: 'pulse',           // 'pulse' | 'hunter' | 'bridge' | 'track'
    styleLens: 'wcs',        // 'wcs' | 'smooth' | 'latin' | 'country' | 'all'
    phraseId: '32',          // '16' | '32' | '48' | '64' | '24w'
    bpm: 92,
    groove: 'wcs-pocket',
    swing: true,
    bar4Lift: true,
    chimesEnabled: true,
    voiceMode: 'off',        // 'off' | 'events' | 'bars'
    masterVolume: 0.85,
    isMuted: false,
    grooveVolume: 0.82,
    cueVolume: 0.82,
    theme: 'dark',           // 'dark' | 'light'
    stageView: 'grid',       // 'grid' | 'runway'
    showGuide: true,         // Student Guide & Objectives panel open by default for new students
    projectorMode: false,

    // Phrase Pulse pins (1-based beat -> eventId)
    pinnedEvents: {
      1: 'freeze',
      17: 'half-time',
      31: 'suspend'
    },

    // Hit Hunter settings & dealt events
    difficulty: 'studio',    // 'guided' | 'studio' | 'improviser'
    autoDeal: true,
    hunterEvents: {},

    // Category & Safety filters
    filters: {
      punctuation: true,
      tempo: true,
      space: true,
      partner: true,
      elemental: false       // Elemental Deck Crossover toggle (OFF by default)
    },
    rowElements: [],          // Exactly 1 Element event ID assigned per 8-count row
    kneeSafe: false,

    // Bridge to 1 state
    puzzleIndex: 0,
    bridgeTitle: '',
    bridgePrompt: '',
    bridgeTargetEvent: 'sharp-hit',
    bridgeBlocks: [],        // [{ id, beats, label, kind, starter }]

    // Track Lab state
    trackMarkers: [],        // [{ id, timeSec, beatInPhrase, eventId }]
    trackMarkEventId: 'sharp-hit',
    trackPresetList: []
  };

  let state = loadSavedState();
  let currentBeat = 1;
  let currentPhraseNum = 0;
  let shuffleBag = [];
  let elementalBag = [];
  let editingBeat = null;
  let toastTimer = null;
  let lastTrackMarkerTriggeredId = null;
  let lastTrackWarnedMarkerId = null;

  // --------------------------------------------------------------------------
  // 2. DOM Element Cache
  // --------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);

  const dom = {
    body: document.body,
    modeTabs: document.querySelectorAll('.mode-tab'),
    styleLensSelect: $('styleLensSelect'),
    guideToggleBtn: $('guideToggleBtn'),
    howItWorksBtn: $('howItWorksBtn'),
    viewToggleBtn: $('viewToggleBtn'),
    viewToggleLabel: $('viewToggleLabel'),
    themeToggleBtn: $('themeToggleBtn'),
    themeToggleIcon: $('themeToggleIcon'),
    projectorBtn: $('projectorBtn'),
    drawerOpenBtn: $('drawerOpenBtn'),

    // Projector floating bar
    projectorBar: $('projectorBar'),
    projectorModeName: $('projectorModeName'),
    projectorBpm: $('projectorBpm'),
    projPlayBtn: $('projPlayBtn'),
    projRestartBtn: $('projRestartBtn'),
    projDealBtn: $('projDealBtn'),
    projSnapBtn: $('projSnapBtn'),
    projExitBtn: $('projExitBtn'),

    // Student Guide Card & Basics Modal
    studentGuideCard: $('studentGuideCard'),
    guideStepBadge: $('guideStepBadge'),
    guideTitle: $('guideTitle'),
    guideDesc: $('guideDesc'),
    guideObjective: $('guideObjective'),
    guideTip: $('guideTip'),
    guideStepsList: $('guideStepsList'),
    guideOpenBasicsBtn: $('guideOpenBasicsBtn'),
    guideCollapseBtn: $('guideCollapseBtn'),
    basicsModalBackdrop: $('basicsModalBackdrop'),
    basicsModalCloseBtn: $('basicsModalCloseBtn'),
    basicsGotItBtn: $('basicsGotItBtn'),

    // Hero Stage
    countPanel: $('countPanel'),
    phraseStructureTag: $('phraseStructureTag'),
    barBadge: $('barBadge'),
    giantCount: $('giantCount'),
    beatOfTotal: $('beatOfTotal'),
    barJobLine: $('barJobLine'),
    phraseProgressFill: $('phraseProgressFill'),

    teleprompterPanel: $('teleprompterPanel'),
    teleStatusPill: $('teleStatusPill'),
    teleCountdown: $('teleCountdown'),
    teleHeadline: $('teleHeadline'),
    teleCue: $('teleCue'),
    teleNextStrip: $('teleNextStrip'),
    teleNextDetail: $('teleNextDetail'),

    // Elemental Deck Crossover Live Banner
    elementalBanner: $('elementalBanner'),
    elemActiveIcon: $('elemActiveIcon'),
    elemActiveName: $('elemActiveName'),
    elemActiveQuality: $('elemActiveQuality'),
    elemActiveCue: $('elemActiveCue'),
    elemNextLabel: $('elemNextLabel'),
    elemShuffleBtn: $('elemShuffleBtn'),

    // Mode strips & workspaces
    stripPulse: $('stripPulse'),
    pulsePresetWarmupBtn: $('pulsePresetWarmupBtn'),
    pulseMajorOneBtn: $('pulseMajorOneBtn'),
    pulseClearBtn: $('pulseClearBtn'),

    stripHunter: $('stripHunter'),
    difficultyBtns: document.querySelectorAll('#difficultyGroup .seg-btn'),
    autoDealToggle: $('autoDealToggle'),
    hunterPartnerToggle: $('hunterPartnerToggle'),
    hunterElementalToggle: $('hunterElementalToggle'),
    dealPhraseBtn: $('dealPhraseBtn'),

    bridgeWorkspace: $('bridgeWorkspace'),
    bridgePuzzleTitle: $('bridgePuzzleTitle'),
    bridgePuzzlePrompt: $('bridgePuzzlePrompt'),
    bridgeNewPuzzleBtn: $('bridgeNewPuzzleBtn'),
    bridgeRandomPuzzleBtn: $('bridgeRandomPuzzleBtn'),
    bridgeClearUserBtn: $('bridgeClearUserBtn'),
    bridgeClearAllBtn: $('bridgeClearAllBtn'),
    bridgeEquationText: $('bridgeEquationText'),
    bridgeStatusBadge: $('bridgeStatusBadge'),
    bridgeBlocksTrack: $('bridgeBlocksTrack'),
    bridgeLensLabel: $('bridgeLensLabel'),
    bridgeSmartTip: $('bridgeSmartTip'),
    bridgePalette: $('bridgePalette'),

    trackWorkspace: $('trackWorkspace'),
    trackFileInput: $('trackFileInput'),
    presetTrackSelect: $('presetTrackSelect'),
    roomSyncBtn: $('roomSyncBtn'),
    exportSongMapBtn: $('exportSongMapBtn'),
    importSongMapInput: $('importSongMapInput'),
    trackNameLabel: $('trackNameLabel'),
    trackTimeLabel: $('trackTimeLabel'),
    trackScrubber: $('trackScrubber'),
    trackMarkersOverlay: $('trackMarkersOverlay'),
    trackSetOneBtn: $('trackSetOneBtn'),
    trackOffsetReadout: $('trackOffsetReadout'),
    trackMarkEventSelect: $('trackMarkEventSelect'),
    trackMarkHitBtn: $('trackMarkHitBtn'),
    trackMarkerList: $('trackMarkerList'),

    // Grid & Runway
    gridSection: $('gridSection'),
    gridHeading: $('gridHeading'),
    phraseLengthSelect: $('phraseLengthSelect'),
    phraseGrid: $('phraseGrid'),

    runwaySection: $('runwaySection'),
    runwayBarLabel: $('runwayBarLabel'),
    runwayElemStrip: $('runwayElemStrip'),
    runwayElemCurrent: $('runwayElemCurrent'),
    runwayElemNext: $('runwayElemNext'),
    runwayBeats: $('runwayBeats'),
    runwayElemMap: $('runwayElemMap'),
    runwayUpcomingList: $('runwayUpcomingList'),

    // Transport Bar
    playPauseBtn: $('playPauseBtn'),
    playPauseIcon: $('playPauseIcon'),
    playPauseText: $('playPauseText'),
    restartBtn: $('restartBtn'),
    bpmDownBtn: $('bpmDownBtn'),
    bpmUpBtn: $('bpmUpBtn'),
    bpmInput: $('bpmInput'),
    tapBpmBtn: $('tapBpmBtn'),
    snapOneBtn: $('snapOneBtn'),
    nudgeBackBtn: $('nudgeBackBtn'),
    nudgeFwdBtn: $('nudgeFwdBtn'),
    grooveQuickSelect: $('grooveQuickSelect'),
    feelBtns: document.querySelectorAll('#feelToggleGroup .seg-btn'),
    muteBtn: $('muteBtn'),
    masterVolSlider: $('masterVolSlider'),
    quickElementalBtn: $('quickElementalBtn'),
    quickElementalState: $('quickElementalState'),
    quickChimesBtn: $('quickChimesBtn'),
    quickVoiceBtn: $('quickVoiceBtn'),

    // Drawer
    drawerBackdrop: $('drawerBackdrop'),
    studioDrawer: $('studioDrawer'),
    drawerCloseBtn: $('drawerCloseBtn'),
    presetCardsList: $('presetCardsList'),
    swingToggle: $('swingToggle'),
    bar4LiftToggle: $('bar4LiftToggle'),
    voiceModeSelect: $('voiceModeSelect'),
    grooveVolSlider: $('grooveVolSlider'),
    cueVolSlider: $('cueVolSlider'),
    filterPunctuation: $('filterPunctuation'),
    filterTempo: $('filterTempo'),
    filterSpace: $('filterSpace'),
    filterPartner: $('filterPartner'),
    filterElemental: $('filterElemental'),
    kneeSafeToggle: $('kneeSafeToggle'),
    blueprintNameInput: $('blueprintNameInput'),
    saveBlueprintBtn: $('saveBlueprintBtn'),
    savedBlueprintsList: $('savedBlueprintsList'),
    exportStateBtn: $('exportStateBtn'),
    importStateInput: $('importStateInput'),

    // Pin Modal
    pinModalBackdrop: $('pinModalBackdrop'),
    pinModalTitle: $('pinModalTitle'),
    pinModalSub: $('pinModalSub'),
    pinModalBody: $('pinModalBody'),
    pinModalCloseBtn: $('pinModalCloseBtn'),
    pinClearBeatBtn: $('pinClearBeatBtn'),
    pinDoneBtn: $('pinDoneBtn'),

    toast: $('toast')
  };

  // --------------------------------------------------------------------------
  // 3. Persistence Helpers
  // --------------------------------------------------------------------------
  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...cloneDefaultState(),
        ...parsed,
        filters: { ...DEFAULT_STATE.filters, ...(parsed.filters || {}) },
        pinnedEvents: parsed.pinnedEvents || { ...DEFAULT_STATE.pinnedEvents },
        projectorMode: false // Always open in normal view
      };
    } catch {
      return cloneDefaultState();
    }
  }

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function saveState() {
    try {
      const toSave = {
        mode: state.mode,
        styleLens: state.styleLens,
        phraseId: state.phraseId,
        bpm: state.bpm,
        groove: state.groove,
        swing: state.swing,
        bar4Lift: state.bar4Lift,
        chimesEnabled: state.chimesEnabled,
        voiceMode: state.voiceMode,
        masterVolume: state.masterVolume,
        isMuted: state.isMuted,
        grooveVolume: state.grooveVolume,
        cueVolume: state.cueVolume,
        theme: state.theme,
        stageView: state.stageView,
        showGuide: state.showGuide,
        pinnedEvents: state.pinnedEvents,
        difficulty: state.difficulty,
        autoDeal: state.autoDeal,
        filters: state.filters,
        kneeSafe: state.kneeSafe,
        puzzleIndex: state.puzzleIndex
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // storage full or restricted
    }
  }

  function getSavedBlueprints() {
    try {
      return JSON.parse(localStorage.getItem(BLUEPRINTS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function setSavedBlueprints(list) {
    try {
      localStorage.setItem(BLUEPRINTS_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }

  // --------------------------------------------------------------------------
  // 4. Utility Helpers
  // --------------------------------------------------------------------------
  function getPhraseConfig() {
    return P.PHRASE_CONFIGS[state.phraseId] || P.PHRASE_CONFIGS['32'];
  }

  function getStyleLens() {
    return P.STYLE_LENSES[state.styleLens] || P.STYLE_LENSES.wcs;
  }

  function getEventColor(ev) {
    if (!ev) return '#14b8a6';
    if (ev.colorOverride) return ev.colorOverride;
    const cat = P.EVENT_CATEGORIES[ev.category];
    return cat ? cat.color : '#14b8a6';
  }

  function getEventCue(ev) {
    if (!ev) return '';
    return ev.cues[state.styleLens] || ev.cues.all || '';
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2200);
  }

  function syncAudioConfig() {
    const cfg = getPhraseConfig();
    Audio.setConfig({
      bpm: state.bpm,
      totalBeats: cfg.totalBeats,
      beatsPerRow: cfg.beatsPerRow,
      groove: state.groove,
      swing: state.swing,
      bar4Lift: state.bar4Lift,
      chimesEnabled: state.chimesEnabled,
      voiceEnabled: state.voiceMode !== 'off',
      masterVolume: state.masterVolume,
      isMuted: state.isMuted,
      grooveVolume: state.grooveVolume,
      cueVolume: state.cueVolume
    });
  }

  // Returns the active beat -> eventId map for the current mode
  function getActiveEventMap() {
    if (state.mode === 'pulse') return state.pinnedEvents || {};
    if (state.mode === 'hunter') return state.hunterEvents || {};
    if (state.mode === 'bridge') {
      return state.bridgeTargetEvent ? { 1: state.bridgeTargetEvent } : {};
    }
    if (state.mode === 'track') {
      // In Track Lab, map markers onto their beat-in-phrase for visual awareness
      const map = {};
      state.trackMarkers.forEach((m) => {
        if (m.beatInPhrase >= 1 && m.beatInPhrase <= getPhraseConfig().totalBeats) {
          map[m.beatInPhrase] = m.eventId;
        }
      });
      return map;
    }
    return {};
  }

  // --------------------------------------------------------------------------
  // 5. Hit Hunter Shuffle-Bag & Phrase Dealer
  // --------------------------------------------------------------------------
  function getEligibleEvents(includeElemental = false) {
    return P.EVENTS.filter((ev) => {
      if (ev.category === 'elemental') return includeElemental && state.filters.elemental;
      if (!state.filters[ev.category]) return false;
      if (state.kneeSafe && ev.kneeHeavy) return false;
      return true;
    });
  }

  function drawFromBag(pool, bagRef) {
    if (!pool.length) return P.EVENTS[0];
    if (bagRef.length === 0) {
      pool.forEach((ev) => bagRef.push(ev.id));
      for (let i = bagRef.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bagRef[i], bagRef[j]] = [bagRef[j], bagRef[i]];
      }
    }
    while (bagRef.length > 0) {
      const id = bagRef.pop();
      const found = pool.find((e) => e.id === id);
      if (found) return found;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function dealHunterPhrase({ preserveMajorOne = false } = {}) {
    const cfg = getPhraseConfig();
    const total = cfg.totalBeats;
    const rowLen = cfg.beatsPerRow;
    const regularPool = getEligibleEvents(false);
    const elemPool = P.EVENTS.filter((e) => e.category === 'elemental');

    const newMap = {};
    if (preserveMajorOne && state.hunterEvents[1]) {
      newMap[1] = state.hunterEvents[1];
    }

    // Determine candidate beats by difficulty tier
    let slots = [];
    let count = 2;

    if (state.difficulty === 'guided') {
      count = total >= 32 ? 2 : 1;
      for (let b = 1; b <= total; b += rowLen) slots.push(b);
      if (rowLen >= 8) {
        for (let b = 5; b <= total; b += rowLen) slots.push(b);
      }
    } else if (state.difficulty === 'studio') {
      count = total >= 32 ? 3 : 2;
      for (let b = 1; b <= total; b += 2) slots.push(b);
    } else {
      // Improviser: denser & surprise placements
      count = total >= 32 ? 4 : 2;
      for (let b = 1; b <= total; b += 1) slots.push(b);
    }

    // Keep Hit Hunter musical hits focused on rhythm/hits/partner while the Elemental Banner drives the full-phrase Elemental arc!
    // Ensure Major 1 often has a musical payoff unless preserved
    if (!preserveMajorOne && !newMap[1] && Math.random() < 0.72 && regularPool.length > 0) {
      newMap[1] = drawFromBag(regularPool, shuffleBag).id;
    }

    // Fill remaining musical hits with spacing so events don't collide awkwardly
    const minSpacing = state.difficulty === 'improviser' ? 3 : 5;
    let attempts = 0;
    while (Object.keys(newMap).length < count && attempts < 40 && regularPool.length > 0) {
      attempts++;
      const candidate = slots[Math.floor(Math.random() * slots.length)];
      if (preserveMajorOne && candidate <= 4) continue; // don't stomp early beats mid-phrase
      const tooClose = Object.keys(newMap).some((k) => {
        const existing = Number(k);
        const dist = Math.min(Math.abs(candidate - existing), total - Math.abs(candidate - existing));
        return dist < minSpacing;
      });
      if (!tooClose) {
        newMap[candidate] = drawFromBag(regularPool, shuffleBag).id;
      }
    }

    state.hunterEvents = newMap;
    renderPhraseGrid();
    renderRunway();
    updateTeleprompter(currentBeat, false);
  }

  // --------------------------------------------------------------------------
  // 5B. Elemental Deck Crossover Engine (Works Across ALL 4 Modes!)
  // --------------------------------------------------------------------------
  const ELEMENT_META = {
    'elem-earth':  { icon: '🪨', label: 'Earth',  quality: 'Heavy • Grounded • Bound',     color: '#c86d44' },
    'elem-water':  { icon: '🌊', label: 'Water',  quality: 'Flowing • Continuous • Curved', color: '#2b7a8c' },
    'elem-fire':   { icon: '🔥', label: 'Fire',   quality: 'Sudden • Sharp • Explosive',    color: '#d94e36' },
    'elem-air':    { icon: '💨', label: 'Air',    quality: 'Light • Buoyant • Suspended',   color: '#8db9d1' },
    'elem-aether': { icon: '✨', label: 'Aether', quality: 'Expansive • Still • Perimeter', color: '#7a68a6' }
  };

  // Assign exactly ONE distinct Element per 8-count row (never repeating back-to-back)
  function dealRowElements() {
    const cfg = getPhraseConfig();
    const elemPool = P.EVENTS.filter((e) => e.category === 'elemental');
    const rows = cfg.rows;
    const assigned = [];
    let prevId = null;

    for (let r = 0; r < rows; r++) {
      let pick = drawFromBag(elemPool, elementalBag);
      if (pick.id === prevId && elemPool.length > 1) {
        pick = drawFromBag(elemPool, elementalBag);
      }
      assigned.push(pick.id);
      prevId = pick.id;
    }
    state.rowElements = assigned;
  }

  function renderElementalBanner(beat1 = currentBeat, triggerAudio = false) {
    const enabled = Boolean(state.filters.elemental);
    dom.elementalBanner.classList.toggle('hidden', !enabled);
    if (!enabled) return;

    const cfg = getPhraseConfig();
    if (!state.rowElements || state.rowElements.length !== cfg.rows) {
      dealRowElements();
    }

    const rowIdx = Math.floor((beat1 - 1) / cfg.beatsPerRow);
    const beatInRow = ((beat1 - 1) % cfg.beatsPerRow) + 1;
    const activeId = state.rowElements[rowIdx] || 'elem-water';
    const activeEv = P.EVENT_MAP[activeId];
    const meta = ELEMENT_META[activeId] || ELEMENT_META['elem-water'];

    dom.elementalBanner.style.setProperty('--elem-color', meta.color);
    dom.elemActiveIcon.textContent = meta.icon;
    dom.elemActiveName.textContent = `${meta.label} (Eight ${rowIdx + 1})`;
    dom.elemActiveQuality.textContent = meta.quality;
    dom.elemActiveCue.textContent = activeEv ? getEventCue(activeEv) : meta.quality;

    // Next Eight preview (1 Element per 8-count)
    const nextRow = (rowIdx + 1) % cfg.rows;
    const nextId = state.rowElements[nextRow] || 'elem-fire';
    const nextMeta = ELEMENT_META[nextId] || ELEMENT_META['elem-fire'];
    dom.elemNextLabel.textContent = nextRow === 0
      ? `Next Major 1 → ${nextMeta.icon} ${nextMeta.label}`
      : `Eight ${nextRow + 1} → ${nextMeta.icon} ${nextMeta.label}`;

    // Play Elemental sound signature & optional voice right on Beat 1 of each Eight
    if (triggerAudio && Audio.isPlaying && beatInRow === 1 && activeEv) {
      Audio.playEventSound(activeEv.soundType);
      if (state.voiceMode !== 'off') {
        Audio.speak(activeEv.voice);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 6. Bridge to 1 (Pattern-to-Phrase Math Engine)
  // --------------------------------------------------------------------------
  function loadBridgePuzzle(index) {
    const puzzles = P.BRIDGE_PUZZLES;
    state.puzzleIndex = ((index % puzzles.length) + puzzles.length) % puzzles.length;
    const pz = puzzles[state.puzzleIndex];

    // Bridge puzzles are designed for 32-beat phrases by default
    if (state.phraseId !== '32' && state.phraseId !== '24w') {
      state.phraseId = '32';
      dom.phraseLengthSelect.value = '32';
      syncAudioConfig();
    }

    state.bridgeTitle = pz.title;
    state.bridgePrompt = pz.prompt;
    state.bridgeTargetEvent = pz.targetEvent || 'sharp-hit';
    state.bridgeBlocks = pz.starterBlocks.map((b, i) => ({
      id: `starter-${Date.now()}-${i}`,
      beats: b.beats,
      label: b.label,
      kind: b.kind || 'pattern',
      starter: true
    }));
    renderBridgeWorkspace();
    renderPhraseGrid();
    updateTeleprompter(currentBeat, false);
  }

  function generateRandomBridgePuzzle() {
    const total = getPhraseConfig().totalBeats;
    const lens = getStyleLens();
    const patterns = lens.bridgePalette.filter((b) => b.kind === 'pattern');
    const blocks = [];
    let sum = 0;
    const targetGap = [6, 8, 10, 12, 14][Math.floor(Math.random() * 5)];
    const maxStart = Math.max(6, total - targetGap);

    while (sum < maxStart) {
      const pick = patterns[Math.floor(Math.random() * patterns.length)] || { beats: 6, label: '6-Beat Pattern', examples: ['6-Beat Pattern'] };
      if (sum + pick.beats > total - 4) break;
      const exName = pick.examples[Math.floor(Math.random() * pick.examples.length)];
      blocks.push({
        id: `rand-${Date.now()}-${blocks.length}`,
        beats: pick.beats,
        label: exName,
        kind: 'pattern',
        starter: true
      });
      sum += pick.beats;
    }

    const rem = total - sum;
    const targetEvents = ['sharp-hit', 'freeze', 'shared-freeze', 'accent-melt', 'suspend'];
    state.bridgeTitle = `Random Bridge Challenge (${rem} Beats Left)`;
    state.bridgePrompt = `Starter sequence uses ${sum} of ${total} beats. Fill the remaining ${rem} beats to land cleanly on Major 1!`;
    state.bridgeTargetEvent = targetEvents[Math.floor(Math.random() * targetEvents.length)];
    state.bridgeBlocks = blocks;
    renderBridgeWorkspace();
    renderPhraseGrid();
    showToast(`New puzzle: ${rem} beats left to Major 1!`);
  }

  function addBridgeBlock(paletteItem) {
    const total = getPhraseConfig().totalBeats;
    const used = state.bridgeBlocks.reduce((acc, b) => acc + b.beats, 0);
    if (used + paletteItem.beats > total + 8) {
      showToast('Phrase is already over — remove a block first.');
      return;
    }
    const exName = paletteItem.examples[Math.floor(Math.random() * paletteItem.examples.length)];
    state.bridgeBlocks.push({
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      beats: paletteItem.beats,
      label: exName,
      kind: paletteItem.kind,
      starter: false
    });
    renderBridgeWorkspace();
    renderPhraseGrid();

    const newUsed = used + paletteItem.beats;
    if (newUsed === total) {
      Audio.playEventSound('freeze');
      showToast(`✓ ${total} / ${total} — Major 1 Locked!`);
    }
  }

  function removeBridgeBlock(blockId) {
    state.bridgeBlocks = state.bridgeBlocks.filter((b) => b.id !== blockId);
    renderBridgeWorkspace();
    renderPhraseGrid();
  }

  function getBridgeBlockAtBeat(beat1) {
    let cursor = 1;
    for (const blk of state.bridgeBlocks) {
      const start = cursor;
      const end = cursor + blk.beats - 1;
      if (beat1 >= start && beat1 <= end) {
        return { block: blk, start, end, beatInside: beat1 - start + 1 };
      }
      cursor = end + 1;
    }
    return null;
  }

  function renderBridgeWorkspace() {
    const total = getPhraseConfig().totalBeats;
    const lens = getStyleLens();
    dom.bridgePuzzleTitle.textContent = state.bridgeTitle || 'Custom Phrase Builder';
    dom.bridgePuzzlePrompt.textContent = state.bridgePrompt || `Stack pattern & extension blocks to equal ${total} beats cleanly.`;
    dom.bridgeLensLabel.textContent = lens.name;

    // Equation & status
    const sum = state.bridgeBlocks.reduce((acc, b) => acc + b.beats, 0);
    const rem = total - sum;
    const parts = state.bridgeBlocks.map((b) => b.beats);
    dom.bridgeEquationText.textContent = parts.length
      ? `${parts.join(' + ')} = ${sum} / ${total}`
      : `0 / ${total} beats`;

    dom.bridgeStatusBadge.classList.remove('solved', 'over');
    if (rem === 0) {
      dom.bridgeStatusBadge.textContent = `✓ ${total}/${total} — Major 1 Locked!`;
      dom.bridgeStatusBadge.classList.add('solved');
      dom.bridgeSmartTip.textContent = 'Press Play (Space) to dance your sequence live across the 32-beat grid!';
    } else if (rem > 0) {
      dom.bridgeStatusBadge.textContent = `${rem} beat${rem === 1 ? '' : 's'} left to Major 1`;
      // Smart coaching tip for remaining gap
      if (lens.extensionTips[rem]) {
        dom.bridgeSmartTip.textContent = `Idea: ${lens.extensionTips[rem][0]}`;
      } else if (rem === 10) {
        dom.bridgeSmartTip.textContent = '10-beat classic bridges: 6 + 4 Ext, or 8 + 2 Ext!';
      } else if (rem === 12) {
        dom.bridgeSmartTip.textContent = '12-beat bridges: 6 + 6, or 8 + 4 Ext!';
      } else if (rem === 14) {
        dom.bridgeSmartTip.textContent = '14-beat bridges: 8 + 6, or 6 + 6 + 2 Ext!';
      } else {
        dom.bridgeSmartTip.textContent = `Combine blocks to fill the remaining ${rem} beats cleanly.`;
      }
    } else {
      dom.bridgeStatusBadge.textContent = `Over by ${Math.abs(rem)} beat${Math.abs(rem) === 1 ? '' : 's'}`;
      dom.bridgeStatusBadge.classList.add('over');
      dom.bridgeSmartTip.textContent = 'Tap ✕ on a block above to trim back to an exact Major 1 landing.';
    }

    // Blocks visual track
    dom.bridgeBlocksTrack.innerHTML = '';
    let cursor = 1;
    state.bridgeBlocks.forEach((blk) => {
      const start = cursor;
      const end = cursor + blk.beats - 1;
      cursor = end + 1;

      const el = document.createElement('div');
      el.className = `pattern-block ${blk.starter ? 'starter' : ''} ${blk.kind === 'extension' ? 'extension' : ''}`;
      el.style.setProperty('--span', blk.beats);
      el.dataset.blockId = blk.id;
      el.innerHTML = `
        <div class="pattern-block-top">
          <span class="pattern-beats-pill">${blk.beats} ct</span>
          <button class="pattern-remove-btn" title="Remove block" aria-label="Remove ${blk.label}">✕</button>
        </div>
        <div class="pattern-name" title="${blk.label}">${blk.label}</div>
        <div class="pattern-range">Beats ${start}–${end}</div>
      `;
      el.querySelector('.pattern-remove-btn').addEventListener('click', () => removeBridgeBlock(blk.id));
      dom.bridgeBlocksTrack.appendChild(el);
    });

    if (rem > 0) {
      const gapEl = document.createElement('div');
      gapEl.className = 'gap-block';
      gapEl.style.setProperty('--span', Math.max(4, rem));
      gapEl.innerHTML = `<span>? ${rem} Beats Open</span><small>Beats ${cursor}–${total}</small>`;
      dom.bridgeBlocksTrack.appendChild(gapEl);
    }

    // Palette buttons
    dom.bridgePalette.innerHTML = '';
    lens.bridgePalette.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = `palette-btn ${item.kind === 'extension' ? 'ext' : ''}`;
      btn.innerHTML = `
        <span class="palette-num">+${item.beats}</span>
        <span class="palette-text">
          <strong>${item.label}</strong>
          <small>${item.sub}</small>
        </span>
      `;
      btn.addEventListener('click', () => addBridgeBlock(item));
      dom.bridgePalette.appendChild(btn);
    });
  }

  function highlightLiveBridgeBlock(beat1) {
    if (state.mode !== 'bridge') return;
    const hit = getBridgeBlockAtBeat(beat1);
    dom.bridgeBlocksTrack.querySelectorAll('.pattern-block').forEach((el) => {
      el.classList.toggle('is-live', Boolean(hit && el.dataset.blockId === hit.block.id));
    });
  }

  // --------------------------------------------------------------------------
  // 7. Track Lab (MP3 / Suno / Room Sync + Song Hit Map Recorder)
  // --------------------------------------------------------------------------
  async function loadStudioTracksManifest() {
    try {
      const res = await fetch('./audio/tracks.json', { cache: 'no-cache' });
      if (!res.ok) return;
      const data = await res.json();
      const tracks = Array.isArray(data.tracks) ? data.tracks : [];
      state.trackPresetList = tracks;
      dom.presetTrackSelect.innerHTML = '<option value="">— Studio Tracks (tracks.json) —</option>';
      tracks.forEach((tr, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${tr.title} (${tr.bpm || 92} BPM)${tr.enabled ? '' : ' [Drop MP3]'}`;
        dom.presetTrackSelect.appendChild(opt);
      });
    } catch {
      // Running via file:// or no tracks.json present
    }
  }

  function populateTrackMarkSelect() {
    dom.trackMarkEventSelect.innerHTML = '';
    P.EVENTS.forEach((ev) => {
      const opt = document.createElement('option');
      opt.value = ev.id;
      opt.textContent = `${ev.name} (${ev.shortName})`;
      if (ev.id === state.trackMarkEventId) opt.selected = true;
      dom.trackMarkEventSelect.appendChild(opt);
    });
  }

  function loadLocalAudioFile(file) {
    if (!file) return;
    if (Audio.isPlaying) togglePlay(false);
    const url = URL.createObjectURL(file);
    Audio.loadTrack(url, file.name, state.bpm, 0);
    Audio.setTrackModeActive(true);

    dom.trackNameLabel.textContent = `🎵 ${file.name}`;
    dom.trackScrubber.disabled = false;
    dom.trackScrubber.value = 0;
    dom.trackOffsetReadout.textContent = 'Downbeat Offset: 0.00s';
    state.trackMarkers = [];
    renderTrackMarkers();
    showToast(`Loaded "${file.name}" — press Play & tap 1 on Major 1!`);
  }

  function activateRoomMusicSync() {
    if (Audio.isPlaying) togglePlay(false);
    Audio.setTrackModeActive(false);
    state.groove = 'silent';
    dom.grooveQuickSelect.value = 'silent';
    syncAudioConfig();
    dom.trackNameLabel.textContent = '🎧 Room Music Sync (Visual Clock — use Tap BPM + Snap to 1 with Spotify/DJ)';
    dom.trackScrubber.disabled = true;
    dom.trackTimeLabel.textContent = 'LIVE SYNC';
    showToast('Room Music Sync active — Tap BPM (T) & hit Snap to 1 (1)!');
  }

  function markTrackHitNow() {
    const evId = dom.trackMarkEventSelect.value || 'sharp-hit';
    const timeSec = Audio.trackModeActive ? Number(Audio.getTrackCurrentTime().toFixed(2)) : 0;
    const marker = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timeSec,
      beatInPhrase: currentBeat,
      eventId: evId
    };
    state.trackMarkers.push(marker);
    state.trackMarkers.sort((a, b) => a.timeSec - b.timeSec || a.beatInPhrase - b.beatInPhrase);
    Audio.playEventSound(P.EVENT_MAP[evId]?.soundType || 'hit');
    renderTrackMarkers();
    renderPhraseGrid();
    showToast(`Marked ${P.EVENT_MAP[evId]?.name || 'Hit'} at ${Audio.trackModeActive ? formatTime(timeSec) : `Beat ${currentBeat}`}`);
  }

  function renderTrackMarkers() {
    dom.trackMarkerList.innerHTML = '';
    dom.trackMarkersOverlay.innerHTML = '';
    const dur = Audio.getTrackDuration();

    if (state.trackMarkers.length === 0) {
      dom.trackMarkerList.innerHTML = '<span class="empty-markers-hint">No song hit markers yet — load a track (or play room music) and tap <strong>Mark Hit Now (M)</strong> on drops &amp; breaks!</span>';
      return;
    }

    state.trackMarkers.forEach((m) => {
      const ev = P.EVENT_MAP[m.eventId] || P.EVENTS[0];
      const color = getEventColor(ev);

      // Scrubber pin dot
      if (dur > 0 && m.timeSec >= 0) {
        const pct = Math.min(100, Math.max(0, (m.timeSec / dur) * 100));
        const pin = document.createElement('span');
        pin.className = 'track-marker-pin';
        pin.style.left = `${pct}%`;
        pin.style.background = color;
        dom.trackMarkersOverlay.appendChild(pin);
      }

      // Clickable chip (jumps 4 beats before marker for practice!)
      const chip = document.createElement('span');
      chip.className = 'marker-chip';
      chip.style.borderColor = color;
      chip.innerHTML = `
        <span style="color:${color}">●</span>
        <span>${Audio.trackModeActive ? formatTime(m.timeSec) : `Beat ${m.beatInPhrase}`} • ${ev.shortName}</span>
        <button class="marker-chip-del" title="Remove marker">✕</button>
      `;
      chip.addEventListener('click', (e) => {
        if (e.target.classList.contains('marker-chip-del')) {
          state.trackMarkers = state.trackMarkers.filter((x) => x.id !== m.id);
          renderTrackMarkers();
          renderPhraseGrid();
          return;
        }
        if (Audio.trackModeActive && Audio.trackAudio) {
          const leadIn = (60 / state.bpm) * 4;
          Audio.seekTrack(Math.max(0, m.timeSec - leadIn));
          showToast(`Jumped 4 beats before ${ev.name}`);
        }
      });
      dom.trackMarkerList.appendChild(chip);
    });
  }

  function exportSongMap() {
    const payload = {
      app: 'The Phrase Architect',
      type: 'song-hit-map',
      version: 1,
      trackName: Audio.trackName || 'Room Sync Map',
      bpm: state.bpm,
      phraseId: state.phraseId,
      offsetSec: Audio.trackOffsetSec || 0,
      markers: state.trackMarkers
    };
    downloadJson(payload, `phrase-song-map-${Date.now()}.json`);
    showToast('Exported Song Hit Map JSON!');
  }

  function importSongMap(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (data.bpm) setBpm(data.bpm);
        if (data.phraseId && P.PHRASE_CONFIGS[data.phraseId]) setPhraseId(data.phraseId);
        if (typeof data.offsetSec === 'number') {
          Audio.trackOffsetSec = data.offsetSec;
          dom.trackOffsetReadout.textContent = `Downbeat Offset: ${data.offsetSec.toFixed(2)}s`;
        }
        if (Array.isArray(data.markers)) {
          state.trackMarkers = data.markers;
          renderTrackMarkers();
          renderPhraseGrid();
        }
        showToast(`Imported Song Map (${state.trackMarkers.length} markers)!`);
      } catch {
        showToast('Invalid Song Map JSON file.');
      }
    };
    reader.readAsText(file);
  }

  function checkTrackMarkersAtTime(tSec) {
    if (!Audio.trackModeActive || state.trackMarkers.length === 0) return;
    const beatDur = 60 / state.bpm;
    const lookaheadSec = beatDur * 4;

    for (const m of state.trackMarkers) {
      const diff = m.timeSec - tSec;
      const ev = P.EVENT_MAP[m.eventId];
      if (!ev) continue;

      if (diff > 0 && diff <= lookaheadSec && diff > lookaheadSec - 0.18 && lastTrackWarnedMarkerId !== m.id) {
        lastTrackWarnedMarkerId = m.id;
        Audio.playLookaheadCue();
        if (state.voiceMode !== 'off') Audio.speak(`Coming up, ${ev.voice}`);
      }
      if (Math.abs(diff) <= 0.12 && lastTrackMarkerTriggeredId !== m.id) {
        lastTrackMarkerTriggeredId = m.id;
        Audio.playEventSound(ev.soundType);
        showActiveEventOnTeleprompter(ev, `SONG HIT • ${formatTime(m.timeSec)}`);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 8. Rendering: 32-Beat Grid, Runway View & Live Teleprompter
  // --------------------------------------------------------------------------
  function renderPhraseGrid() {
    const cfg = getPhraseConfig();
    const lens = getStyleLens();
    const evMap = getActiveEventMap();

    dom.gridHeading.textContent = `${cfg.totalBeats}-Beat Phrase Architecture (${cfg.shortLabel})`;
    dom.phraseStructureTag.textContent = `${cfg.totalBeats}-Beat • ${cfg.shortLabel}`;
    dom.phraseGrid.innerHTML = '';

    // Pre-compute event span tinting
    const spanMap = {};
    Object.keys(evMap).forEach((k) => {
      const startBeat = Number(k);
      const ev = P.EVENT_MAP[evMap[k]];
      if (!ev) return;
      const color = getEventColor(ev);
      for (let d = 0; d < (ev.duration || 1); d++) {
        const b = ((startBeat - 1 + d) % cfg.totalBeats) + 1;
        if (!spanMap[b]) spanMap[b] = { color, isStart: d === 0, ev };
      }
    });

    // Bridge block colors by index
    const bridgePaletteColors = ['#14b8a6', '#eab308', '#a78bfa', '#38bdf8', '#fb7185', '#34d399'];

    for (let r = 0; r < cfg.rows; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'phrase-row';
      rowEl.style.setProperty('--cols', cfg.beatsPerRow);
      rowEl.dataset.rowIndex = r;

      const labelEl = document.createElement('div');
      labelEl.className = 'row-label';
      const jobText = lens.barJobs[r % lens.barJobs.length] || '';
      const rowElemId = state.filters.elemental ? state.rowElements[r] : null;
      const rowElemMeta = rowElemId ? ELEMENT_META[rowElemId] : null;
      if (rowElemMeta) {
        rowEl.classList.add('has-row-element');
        rowEl.style.setProperty('--row-elem-color', rowElemMeta.color);
        labelEl.classList.add('has-element');
        labelEl.style.setProperty('--row-elem-color', rowElemMeta.color);
      }
      labelEl.innerHTML = `
        <span class="row-num">${cfg.meter === 3 ? `Phrase ${r + 1}` : `Eight ${r + 1}`}</span>
        <span class="row-desc" title="${jobText}">${jobText}</span>
        ${rowElemMeta ? `<span class="row-elem-pill">${rowElemMeta.icon} ${rowElemMeta.label}</span>` : ''}
      `;
      rowEl.appendChild(labelEl);

      for (let c = 0; c < cfg.beatsPerRow; c++) {
        const absBeat = r * cfg.beatsPerRow + c + 1;
        const beatInRow = c + 1;
        const isMajorOne = absBeat === 1;
        const isRowOne = beatInRow === 1;
        const isLiftBeat = state.bar4Lift && absBeat > cfg.totalBeats - 4;

        const evId = evMap[absBeat];
        const ev = evId ? P.EVENT_MAP[evId] : null;
        const spanInfo = spanMap[absBeat];

        const cell = document.createElement('button');
        cell.className = 'beat-cell';
        cell.dataset.beat = absBeat;
        if (isMajorOne) cell.classList.add('major-one');
        if (isRowOne) cell.classList.add('row-one');
        if (isLiftBeat) cell.classList.add('bar-four-lift');
        if (absBeat === currentBeat) cell.classList.add('is-current');

        if (ev) {
          cell.classList.add('has-event');
          cell.style.setProperty('--ev-color', getEventColor(ev));
        } else if (spanInfo) {
          cell.classList.add('in-event-span');
          cell.style.setProperty('--ev-color', spanInfo.color);
        }

        // Bridge block underline indicator
        if (state.mode === 'bridge') {
          const bInfo = getBridgeBlockAtBeat(absBeat);
          if (bInfo) {
            const idx = state.bridgeBlocks.indexOf(bInfo.block);
            cell.classList.add('bridge-covered');
            cell.style.setProperty('--bridge-color', bridgePaletteColors[idx % bridgePaletteColors.length]);
          }
        }

        cell.innerHTML = `
          <div class="beat-top">
            <span class="beat-count">${beatInRow}</span>
            <span class="beat-abs">${isMajorOne ? '★1' : absBeat}</span>
          </div>
          ${ev ? `<span class="beat-event-tag">${ev.shortName}</span>` : ''}
        `;

        cell.addEventListener('click', () => openPinModal(absBeat));
        rowEl.appendChild(cell);
      }
      dom.phraseGrid.appendChild(rowEl);
    }
    updateActiveBeatHighlight(currentBeat);
  }

  function renderRunway() {
    const cfg = getPhraseConfig();
    const evMap = getActiveEventMap();
    const rowIdx = Math.floor((currentBeat - 1) / cfg.beatsPerRow);
    const startBeat = rowIdx * cfg.beatsPerRow + 1;
    const elemOn = Boolean(state.filters.elemental);

    dom.runwayBarLabel.textContent = (cfg.rowNames[rowIdx] || `Eight ${rowIdx + 1}`).toUpperCase();

    // Integrate 1-Element-per-8-Count directly into the Runway!
    dom.runwaySection.classList.toggle('has-element', elemOn);
    dom.runwayElemStrip.classList.toggle('hidden', !elemOn);
    dom.runwayElemMap.classList.toggle('hidden', !elemOn);

    if (elemOn) {
      if (!state.rowElements || state.rowElements.length !== cfg.rows) {
        dealRowElements();
      }
      const activeId = state.rowElements[rowIdx] || 'elem-water';
      const activeMeta = ELEMENT_META[activeId] || ELEMENT_META['elem-water'];
      const nextRow = (rowIdx + 1) % cfg.rows;
      const nextMeta = ELEMENT_META[state.rowElements[nextRow]] || ELEMENT_META['elem-fire'];

      dom.runwaySection.style.setProperty('--runway-elem-color', activeMeta.color);
      dom.runwayElemCurrent.textContent = `${activeMeta.icon} ${activeMeta.label.toUpperCase()} • ${activeMeta.quality}`;
      dom.runwayElemNext.textContent = nextRow === 0
        ? `Next Major 1 → ${nextMeta.icon} ${nextMeta.label}`
        : `Next Eight → ${nextMeta.icon} ${nextMeta.label}`;

      // 4-Eight (or N-Eight) Elemental Journey Map inside Runway
      dom.runwayElemMap.innerHTML = '';
      for (let r = 0; r < cfg.rows; r++) {
        const m = ELEMENT_META[state.rowElements[r]] || ELEMENT_META['elem-earth'];
        const slot = document.createElement('div');
        slot.className = `runway-elem-slot ${r === rowIdx ? 'active-eight' : ''}`;
        slot.style.setProperty('--slot-color', m.color);
        slot.innerHTML = `<span>${cfg.meter === 3 ? `P${r + 1}` : `Eight ${r + 1}`}</span><strong>${m.icon} ${m.label}</strong>`;
        dom.runwayElemMap.appendChild(slot);
      }
    }

    dom.runwayBeats.style.setProperty('--cols', cfg.beatsPerRow);
    dom.runwayBeats.innerHTML = '';

    for (let i = 0; i < cfg.beatsPerRow; i++) {
      const absBeat = startBeat + i;
      const ev = evMap[absBeat] ? P.EVENT_MAP[evMap[absBeat]] : null;
      const pill = document.createElement('div');
      pill.className = 'runway-pill';
      pill.dataset.beat = absBeat;
      if (absBeat === 1) pill.classList.add('major-one');
      if (absBeat === currentBeat) pill.classList.add('is-current');
      if (ev) {
        pill.classList.add('has-event');
        pill.style.setProperty('--ev-color', getEventColor(ev));
      }
      pill.innerHTML = `
        <span class="rw-num">${i + 1}</span>
        <span class="rw-tag">${ev ? ev.shortName : (absBeat === 1 ? 'MAJOR 1' : '')}</span>
      `;
      dom.runwayBeats.appendChild(pill);
    }

    // Upcoming events summary chips
    dom.runwayUpcomingList.innerHTML = '';
    const keys = Object.keys(evMap).map(Number).sort((a, b) => a - b);
    keys.forEach((b) => {
      const ev = P.EVENT_MAP[evMap[b]];
      if (!ev) return;
      const color = getEventColor(ev);
      const rNum = Math.floor((b - 1) / cfg.beatsPerRow) + 1;
      const bInRow = ((b - 1) % cfg.beatsPerRow) + 1;
      const chip = document.createElement('span');
      chip.className = 'runway-event-chip';
      chip.style.borderColor = color;
      chip.innerHTML = `<span style="color:${color}">●</span> Eight ${rNum} • Beat ${bInRow}: <strong>${ev.name}</strong>`;
      dom.runwayUpcomingList.appendChild(chip);
    });
  }

  function updateActiveBeatHighlight(beat1) {
    const cfg = getPhraseConfig();
    const lens = getStyleLens();
    const rowIdx = Math.floor((beat1 - 1) / cfg.beatsPerRow);
    const beatInRow = ((beat1 - 1) % cfg.beatsPerRow) + 1;
    const isMajorOne = beat1 === 1;
    const isRowOne = beatInRow === 1;

    // Count panel
    dom.giantCount.textContent = String(beatInRow);
    dom.beatOfTotal.textContent = `Beat ${beat1} / ${cfg.totalBeats}`;
    dom.barBadge.textContent = cfg.meter === 3
      ? `Phrase ${rowIdx + 1} of ${cfg.rows}`
      : `Eight ${rowIdx + 1} of ${cfg.rows}`;
    dom.barJobLine.textContent = lens.barJobs[rowIdx % lens.barJobs.length] || '';
    dom.phraseProgressFill.style.width = `${(beat1 / cfg.totalBeats) * 100}%`;

    dom.countPanel.classList.toggle('is-major-one', isMajorOne);
    dom.countPanel.classList.toggle('is-row-one', isRowOne);
    dom.countPanel.classList.remove('beat-pulse');
    void dom.countPanel.offsetWidth;
    dom.countPanel.classList.add('beat-pulse');

    // Highlight grid cell & row label
    dom.phraseGrid.querySelectorAll('.beat-cell.is-current').forEach((el) => el.classList.remove('is-current'));
    const activeCell = dom.phraseGrid.querySelector(`.beat-cell[data-beat="${beat1}"]`);
    if (activeCell) activeCell.classList.add('is-current');

    dom.phraseGrid.querySelectorAll('.row-label').forEach((el, i) => {
      el.classList.toggle('active-row', i === rowIdx);
    });

    if (state.stageView === 'runway') {
      renderRunway();
    }
    highlightLiveBridgeBlock(beat1);
  }

  function findActiveAndNextEvents(beat1) {
    const cfg = getPhraseConfig();
    const total = cfg.totalBeats;
    const evMap = getActiveEventMap();
    const keys = Object.keys(evMap).map(Number).sort((a, b) => a - b);

    let active = null;
    for (const startBeat of keys) {
      const ev = P.EVENT_MAP[evMap[startBeat]];
      if (!ev) continue;
      const dur = ev.duration || 1;
      const offset = (beat1 - startBeat + total) % total;
      if (offset < dur) {
        active = { ev, startBeat, beatsLeft: dur - offset, isStart: offset === 0 };
        break;
      }
    }

    let next = null;
    let bestDist = Infinity;
    for (const startBeat of keys) {
      const ev = P.EVENT_MAP[evMap[startBeat]];
      if (!ev) continue;
      let dist = (startBeat - beat1 + total) % total;
      if (dist === 0) dist = total;
      if (dist < bestDist) {
        bestDist = dist;
        next = { ev, startBeat, dist };
      }
    }
    return { active, next };
  }

  function showActiveEventOnTeleprompter(ev, statusLabel) {
    const color = getEventColor(ev);
    dom.teleprompterPanel.classList.remove('state-warning');
    dom.teleprompterPanel.classList.add('state-active');
    dom.teleprompterPanel.style.setProperty('--active-event-color', color);
    dom.teleStatusPill.textContent = statusLabel;
    dom.teleHeadline.textContent = ev.name;
    dom.teleCue.textContent = getEventCue(ev);
  }

  function updateTeleprompter(beat1, isLiveTick = true) {
    const cfg = getPhraseConfig();
    const { active, next } = findActiveAndNextEvents(beat1);
    const warnWindow = state.mode === 'hunter'
      ? (state.difficulty === 'guided' ? 8 : state.difficulty === 'improviser' ? 3 : 4)
      : 4;

    // Fire audio/voice cues only during live ticks
    if (isLiveTick && Audio.isPlaying) {
      if (active && active.isStart) {
        Audio.playEventSound(active.ev.soundType);
      }
      if (next && next.dist === warnWindow) {
        Audio.playLookaheadCue();
        if (state.voiceMode !== 'off') {
          const targetBeatInRow = ((next.startBeat - 1) % cfg.beatsPerRow) + 1;
          Audio.speak(`In ${warnWindow}, ${next.ev.voice} on ${targetBeatInRow}`);
        }
      } else if (state.voiceMode === 'bars' && ((beat1 - 1) % cfg.beatsPerRow === 0)) {
        const barNum = Math.floor((beat1 - 1) / cfg.beatsPerRow) + 1;
        if (beat1 === 1) {
          Audio.speak('Major One');
        } else if (barNum === cfg.rows) {
          Audio.speak('Final Eight');
        } else {
          Audio.speak(`Eight ${barNum}`);
        }
      }
    }

    // Bridge mode live block callout
    const bridgeHit = state.mode === 'bridge' ? getBridgeBlockAtBeat(beat1) : null;

    // Update Teleprompter UI
    dom.teleprompterPanel.classList.remove('state-warning', 'state-active');

    if (active) {
      const cat = P.EVENT_CATEGORIES[active.ev.category];
      showActiveEventOnTeleprompter(active.ev, `${cat ? cat.badge : 'EVENT'} • ACTIVE NOW`);
      dom.teleCountdown.textContent = active.beatsLeft > 1
        ? `Hold / ride for ${active.beatsLeft} beats`
        : 'Right on this beat!';
    } else if (next && next.dist <= warnWindow) {
      dom.teleprompterPanel.classList.add('state-warning');
      const rNum = Math.floor((next.startBeat - 1) / cfg.beatsPerRow) + 1;
      const bInRow = ((next.startBeat - 1) % cfg.beatsPerRow) + 1;
      dom.teleStatusPill.textContent = `GET READY • IN ${next.dist} BEAT${next.dist === 1 ? '' : 'S'}`;
      dom.teleCountdown.textContent = `Lands on Eight ${rNum}, Beat ${bInRow}`;
      dom.teleHeadline.textContent = `Prepare: ${next.ev.name}`;
      dom.teleCue.textContent = getEventCue(next.ev);
    } else if (bridgeHit) {
      dom.teleStatusPill.textContent = `PATTERN BLOCK • ${bridgeHit.block.beats} CT`;
      dom.teleCountdown.textContent = `Count ${bridgeHit.beatInside} of ${bridgeHit.block.beats} (Beats ${bridgeHit.start}–${bridgeHit.end})`;
      dom.teleHeadline.textContent = bridgeHit.block.label;
      dom.teleCue.textContent = `Ride this ${bridgeHit.block.beats}-beat block smoothly toward the Major 1 payoff.`;
    } else {
      const rowIdx = Math.floor((beat1 - 1) / cfg.beatsPerRow);
      const lens = getStyleLens();
      dom.teleStatusPill.textContent = Audio.isPlaying ? 'IN THE POCKET' : 'READY';
      dom.teleCountdown.textContent = Audio.isPlaying
        ? `${cfg.totalBeats - beat1 + 1} beats to next Major 1`
        : 'Press Space or Play to begin';
      dom.teleHeadline.textContent = `${cfg.meter === 3 ? 'Phrase' : 'Eight'} ${rowIdx + 1} — ${lens.shortName} Flow`;
      dom.teleCue.textContent = lens.barJobs[rowIdx % lens.barJobs.length] || 'Stay connected and listen for the Bar 4 lift.';
    }

    // UP NEXT footer strip
    if (next) {
      const rNum = Math.floor((next.startBeat - 1) / cfg.beatsPerRow) + 1;
      const bInRow = ((next.startBeat - 1) % cfg.beatsPerRow) + 1;
      const majorTag = next.startBeat === 1 ? ' (Major 1)' : '';
      dom.teleNextDetail.textContent = `In ${next.dist} beat${next.dist === 1 ? '' : 's'} → ${next.ev.name} on Eight ${rNum}, Beat ${bInRow}${majorTag}`;
    } else {
      dom.teleNextDetail.textContent = `No pinned events yet — tap any beat below to place a hit or switch to Hit Hunter.`;
    }
  }

  // --------------------------------------------------------------------------
  // 9. Beat Callback (Fired by Audio Engine)
  // --------------------------------------------------------------------------
  function handleBeatTick(beat1, phraseNum) {
    currentBeat = beat1;
    currentPhraseNum = phraseNum;

    // Deal fresh Elements (1 per Eight) on each new phrase cycle when Auto-Deal is ON
    if (state.filters.elemental && phraseNum > 0 && beat1 === 1 && state.autoDeal) {
      dealRowElements();
      renderPhraseGrid();
    }

    // Hit Hunter smart auto-deal: wait until Beat 3 of a new phrase so any Major 1 event executes cleanly!
    if (state.mode === 'hunter' && state.autoDeal && phraseNum > 0 && beat1 === 3) {
      dealHunterPhrase({ preserveMajorOne: false });
    }

    updateActiveBeatHighlight(beat1);
    updateTeleprompter(beat1, true);
    renderElementalBanner(beat1, true);
  }

  // --------------------------------------------------------------------------
  // 10. Pin Picker Modal (Tap Any Beat to Pin/Edit Event)
  // --------------------------------------------------------------------------
  function openPinModal(beat1) {
    if (state.mode === 'bridge') {
      // Allow choosing the Major 1 payoff event if clicking Beat 1
      if (beat1 !== 1) {
        showToast('In Bridge to 1, click Beat 1 to change the Major 1 target, or add pattern blocks above.');
        return;
      }
    }
    editingBeat = beat1;
    const cfg = getPhraseConfig();
    const rowIdx = Math.floor((beat1 - 1) / cfg.beatsPerRow);
    const beatInRow = ((beat1 - 1) % cfg.beatsPerRow) + 1;
    const currentEvId = getActiveEventMap()[beat1] || null;

    dom.pinModalTitle.textContent = `Pin Event on Beat ${beat1}`;
    dom.pinModalSub.textContent = `Eight ${rowIdx + 1} • Beat ${beatInRow}${beat1 === 1 ? ' (Major 1)' : ''}`;
    dom.pinModalBody.innerHTML = '';

    Object.values(P.EVENT_CATEGORIES).forEach((cat) => {
      const catEvents = P.EVENTS.filter((e) => e.category === cat.id);
      const wrap = document.createElement('div');
      wrap.innerHTML = `<div class="pin-cat-title" style="color:${cat.color}">${cat.name}</div>`;
      const grid = document.createElement('div');
      grid.className = 'pin-events-grid';

      catEvents.forEach((ev) => {
        const btn = document.createElement('button');
        btn.className = `pin-event-btn ${currentEvId === ev.id ? 'selected' : ''}`;
        btn.style.setProperty('--ev-color', getEventColor(ev));
        btn.innerHTML = `
          <strong>${ev.name}</strong>
          <small>${ev.duration} beat${ev.duration > 1 ? 's' : ''}${ev.kneeHeavy ? ' • Low' : ''}</small>
          <span class="pin-ev-cue">${getEventCue(ev)}</span>
        `;
        btn.addEventListener('click', () => {
          assignEventToBeat(beat1, ev.id);
          closePinModal();
        });
        grid.appendChild(btn);
      });

      wrap.appendChild(grid);
      dom.pinModalBody.appendChild(wrap);
    });

    dom.pinModalBackdrop.classList.remove('hidden');
  }

  function assignEventToBeat(beat1, evId) {
    if (state.mode === 'pulse') {
      if (evId) state.pinnedEvents[beat1] = evId;
      else delete state.pinnedEvents[beat1];
    } else if (state.mode === 'hunter') {
      if (evId) state.hunterEvents[beat1] = evId;
      else delete state.hunterEvents[beat1];
    } else if (state.mode === 'bridge' && beat1 === 1) {
      state.bridgeTargetEvent = evId || null;
    } else if (state.mode === 'track') {
      state.trackMarkers = state.trackMarkers.filter((m) => m.beatInPhrase !== beat1);
      if (evId) {
        state.trackMarkers.push({
          id: `m-${Date.now()}`,
          timeSec: Audio.trackModeActive ? Audio.getTrackCurrentTime() : 0,
          beatInPhrase: beat1,
          eventId: evId
        });
      }
      renderTrackMarkers();
    }
    saveState();
    renderPhraseGrid();
    renderRunway();
    updateTeleprompter(currentBeat, false);
  }

  function closePinModal() {
    editingBeat = null;
    dom.pinModalBackdrop.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // 11. Mode Switching, Controls & Presets
  // --------------------------------------------------------------------------
  function setMode(mode) {
    state.mode = mode;

    // Switching out of Track Lab returns to synth clock unless user stays in Track Lab
    if (mode !== 'track' && Audio.trackModeActive) {
      Audio.setTrackModeActive(false);
    } else if (mode === 'track' && Audio.trackAudio) {
      Audio.setTrackModeActive(true);
    }

    dom.modeTabs.forEach((tab) => {
      const isAct = tab.dataset.mode === mode;
      tab.classList.toggle('active', isAct);
      tab.setAttribute('aria-selected', String(isAct));
    });

    dom.stripPulse.classList.toggle('hidden', mode !== 'pulse');
    dom.stripHunter.classList.toggle('hidden', mode !== 'hunter');
    dom.bridgeWorkspace.classList.toggle('hidden', mode !== 'bridge');
    dom.trackWorkspace.classList.toggle('hidden', mode !== 'track');

    const modeLabels = {
      pulse: 'Phrase Pulse',
      hunter: 'Hit Hunter',
      bridge: 'Bridge to 1',
      track: 'Track Lab'
    };
    dom.projectorModeName.textContent = modeLabels[mode] || 'Phrase Pulse';

    if (mode === 'hunter' && Object.keys(state.hunterEvents).length === 0) {
      dealHunterPhrase();
    }
    if (mode === 'bridge' && state.bridgeBlocks.length === 0) {
      loadBridgePuzzle(state.puzzleIndex || 0);
    }
    if (mode === 'bridge') {
      renderBridgeWorkspace();
    }
    if (mode === 'track') {
      renderTrackMarkers();
    }

    renderGuideCard();
    renderElementalBanner(currentBeat, false);
    renderPhraseGrid();
    renderRunway();
    updateTeleprompter(currentBeat, false);
    saveState();
  }

  function renderGuideCard() {
    const g = P.MODE_GUIDES[state.mode] || P.MODE_GUIDES.pulse;
    dom.studentGuideCard.classList.toggle('hidden', !state.showGuide);
    dom.guideToggleBtn.classList.toggle('accent-gold', state.showGuide);
    dom.guideStepBadge.textContent = g.badge;
    dom.guideTitle.textContent = g.title;
    dom.guideDesc.textContent = g.description;
    dom.guideObjective.textContent = g.objective;
    dom.guideTip.textContent = `💡 Tip: ${g.beginnerTip}`;
    dom.guideStepsList.innerHTML = g.steps.map((s) => `<li>${s}</li>`).join('');
  }

  function setShowGuide(visible) {
    state.showGuide = Boolean(visible);
    renderGuideCard();
    saveState();
  }

  function openBasicsModal() {
    dom.basicsModalBackdrop.classList.remove('hidden');
  }

  function closeBasicsModal() {
    dom.basicsModalBackdrop.classList.add('hidden');
  }

  function setStyleLens(lensId, applyDefaults = false) {
    if (!P.STYLE_LENSES[lensId]) return;
    state.styleLens = lensId;
    dom.styleLensSelect.value = lensId;

    if (applyDefaults) {
      const lens = getStyleLens();
      setBpm(lens.defaultBpm);
      state.groove = lens.defaultGroove;
      dom.grooveQuickSelect.value = state.groove;
      syncAudioConfig();
    }

    renderBridgeWorkspace();
    renderElementalBanner(currentBeat, false);
    renderPhraseGrid();
    updateTeleprompter(currentBeat, false);
    saveState();
  }

  function setPhraseId(phraseId) {
    if (!P.PHRASE_CONFIGS[phraseId]) return;
    state.phraseId = phraseId;
    dom.phraseLengthSelect.value = phraseId;
    currentBeat = 1;
    syncAudioConfig();
    if (state.filters.elemental) dealRowElements();
    if (state.mode === 'hunter') dealHunterPhrase();
    if (state.mode === 'bridge') renderBridgeWorkspace();
    renderGuideCard();
    renderElementalBanner(currentBeat, false);
    renderPhraseGrid();
    renderRunway();
    updateTeleprompter(currentBeat, false);
    saveState();
  }

  function setBpm(val) {
    const clamped = Math.max(50, Math.min(180, Math.round(Number(val) || 92)));
    state.bpm = clamped;
    dom.bpmInput.value = clamped;
    dom.projectorBpm.textContent = clamped;
    syncAudioConfig();
    saveState();
  }

  function setElementalCrossover(enabled) {
    state.filters.elemental = Boolean(enabled);
    dom.filterElemental.checked = state.filters.elemental;
    dom.hunterElementalToggle.checked = state.filters.elemental;
    dom.quickElementalState.textContent = state.filters.elemental ? 'ON' : 'OFF';
    dom.quickElementalBtn.classList.toggle('elemental-on', state.filters.elemental);

    if (state.filters.elemental) {
      dealRowElements();
      const activeId = state.rowElements[Math.floor((currentBeat - 1) / getPhraseConfig().beatsPerRow)];
      const activeEv = P.EVENT_MAP[activeId];
      if (activeEv) Audio.playEventSound(activeEv.soundType);
    }
    if (state.mode === 'hunter') {
      dealHunterPhrase();
    }
    renderElementalBanner(currentBeat, false);
    renderPhraseGrid();
    renderRunway();
    saveState();
    showToast(state.filters.elemental
      ? '✦ Elemental Deck Crossover ON — shifts mapped across your phrase!'
      : 'Elemental Deck Crossover OFF');
  }

  function togglePlay(forceState = null) {
    const wantPlay = forceState !== null ? forceState : !Audio.isPlaying;
    if (wantPlay) {
      syncAudioConfig();
      Audio.start(currentBeat);
      dom.playPauseBtn.classList.add('playing');
      dom.playPauseIcon.textContent = '⏸';
      dom.playPauseText.textContent = 'Pause';
      dom.projPlayBtn.textContent = '⏸ Pause';
    } else {
      Audio.stop();
      dom.playPauseBtn.classList.remove('playing');
      dom.playPauseIcon.textContent = '▶';
      dom.playPauseText.textContent = 'Play';
      dom.projPlayBtn.textContent = '▶ Play';
      updateTeleprompter(currentBeat, false);
    }
  }

  function setTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    dom.body.classList.toggle('theme-light', state.theme === 'light');
    dom.body.classList.toggle('theme-dark', state.theme !== 'light');
    dom.themeToggleIcon.textContent = state.theme === 'light' ? '🌙' : '☀️';
    saveState();
  }

  function setStageView(view) {
    state.stageView = view === 'runway' ? 'runway' : 'grid';
    dom.gridSection.classList.toggle('hidden', state.stageView === 'runway');
    dom.runwaySection.classList.toggle('hidden', state.stageView !== 'runway');
    dom.viewToggleLabel.textContent = state.stageView === 'runway' ? '4×8 Grid' : 'Runway';
    if (state.stageView === 'runway') renderRunway();
    saveState();
  }

  function setProjectorMode(enabled) {
    state.projectorMode = Boolean(enabled);
    dom.body.classList.toggle('projector-mode', state.projectorMode);
    dom.projectorBar.setAttribute('aria-hidden', String(!state.projectorMode));
    if (state.projectorMode) {
      closeDrawer();
      showToast('Projector Mode ON — press P or Esc to exit');
    }
  }

  function openDrawer() {
    dom.drawerBackdrop.classList.remove('hidden');
    dom.studioDrawer.classList.remove('hidden');
    renderSavedBlueprints();
  }

  function closeDrawer() {
    dom.drawerBackdrop.classList.add('hidden');
    dom.studioDrawer.classList.add('hidden');
  }

  // Apply one of the Curated Studio Lesson Presets
  function applyStudioPreset(preset) {
    const c = preset.config;
    if (c.styleLens) setStyleLens(c.styleLens, false);
    if (c.phraseId) setPhraseId(c.phraseId);
    if (c.bpm) setBpm(c.bpm);
    if (c.groove) {
      state.groove = c.groove;
      dom.grooveQuickSelect.value = c.groove;
    }
    if (typeof c.swing === 'boolean') {
      setSwingFeel(c.swing, false);
    }
    if (typeof c.bar4Lift === 'boolean') {
      state.bar4Lift = c.bar4Lift;
      dom.bar4LiftToggle.checked = c.bar4Lift;
    }
    if (typeof c.partnerOn === 'boolean') {
      state.filters.partner = c.partnerOn;
      dom.filterPartner.checked = c.partnerOn;
      dom.hunterPartnerToggle.checked = c.partnerOn;
    }
    if (typeof c.elementalOn === 'boolean') {
      state.filters.elemental = c.elementalOn;
      dom.filterElemental.checked = c.elementalOn;
      dom.hunterElementalToggle.checked = c.elementalOn;
      dom.quickElementalState.textContent = c.elementalOn ? 'ON' : 'OFF';
      dom.quickElementalBtn.classList.toggle('elemental-on', c.elementalOn);
      if (c.elementalOn) dealRowElements();
    }
    if (c.difficulty) {
      state.difficulty = c.difficulty;
      dom.difficultyBtns.forEach((b) => b.classList.toggle('active', b.dataset.diff === c.difficulty));
    }
    if (c.pinnedEvents) {
      state.pinnedEvents = { ...c.pinnedEvents };
    }
    if (typeof c.puzzleIndex === 'number') {
      loadBridgePuzzle(c.puzzleIndex);
    }
    syncAudioConfig();
    setMode(c.mode || 'pulse');
    if (c.mode === 'hunter') dealHunterPhrase();
    closeDrawer();
    showToast(`Loaded preset: ${preset.name}`);
  }

  function renderPresetCards() {
    dom.presetCardsList.innerHTML = '';
    P.STUDIO_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.className = 'preset-card';
      btn.innerHTML = `<strong>${preset.name}</strong><span>${preset.desc}</span>`;
      btn.addEventListener('click', () => applyStudioPreset(preset));
      dom.presetCardsList.appendChild(btn);
    });
  }

  function renderSavedBlueprints() {
    const list = getSavedBlueprints();
    dom.savedBlueprintsList.innerHTML = '';
    if (list.length === 0) {
      dom.savedBlueprintsList.innerHTML = '<div class="empty-markers-hint">No saved blueprints yet.</div>';
      return;
    }
    list.forEach((bp, idx) => {
      const row = document.createElement('div');
      row.className = 'saved-bp-item';
      row.innerHTML = `
        <button class="load-btn" title="Load blueprint">${bp.name} <small style="color:var(--text-muted)">(${bp.bpm} BPM • ${bp.phraseId})</small></button>
        <button class="marker-chip-del" title="Delete">✕</button>
      `;
      row.querySelector('.load-btn').addEventListener('click', () => {
        state.pinnedEvents = { ...(bp.pinnedEvents || {}) };
        setPhraseId(bp.phraseId || '32');
        setStyleLens(bp.styleLens || 'wcs', false);
        setBpm(bp.bpm || 92);
        setMode('pulse');
        closeDrawer();
        showToast(`Loaded "${bp.name}"`);
      });
      row.querySelector('.marker-chip-del').addEventListener('click', () => {
        const next = list.filter((_, i) => i !== idx);
        setSavedBlueprints(next);
        renderSavedBlueprints();
      });
      dom.savedBlueprintsList.appendChild(row);
    });
  }

  function downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // --------------------------------------------------------------------------
  // 12. Event Listeners & Keyboard Shortcuts
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Audio callbacks
    Audio.onBeatCallback = handleBeatTick;
    Audio.onTrackTimeCallback = (t, dur) => {
      if (dur > 0) {
        dom.trackScrubber.max = String(dur);
        dom.trackScrubber.value = String(t);
        dom.trackTimeLabel.textContent = `${formatTime(t)} / ${formatTime(dur)}`;
      }
      checkTrackMarkersAtTime(t);
    };
    Audio.onTrackEndedCallback = () => togglePlay(false);

    // Mode tabs
    dom.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => setMode(tab.dataset.mode));
    });

    // Top bar controls
    dom.styleLensSelect.addEventListener('change', (e) => setStyleLens(e.target.value, true));
    dom.guideToggleBtn.addEventListener('click', () => setShowGuide(!state.showGuide));
    dom.howItWorksBtn.addEventListener('click', openBasicsModal);
    dom.guideOpenBasicsBtn.addEventListener('click', openBasicsModal);
    dom.guideCollapseBtn.addEventListener('click', () => setShowGuide(false));
    dom.basicsModalCloseBtn.addEventListener('click', closeBasicsModal);
    dom.basicsGotItBtn.addEventListener('click', closeBasicsModal);
    dom.basicsModalBackdrop.addEventListener('click', (e) => {
      if (e.target === dom.basicsModalBackdrop) closeBasicsModal();
    });
    dom.viewToggleBtn.addEventListener('click', () => setStageView(state.stageView === 'grid' ? 'runway' : 'grid'));
    dom.themeToggleBtn.addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
    dom.projectorBtn.addEventListener('click', () => setProjectorMode(!state.projectorMode));
    dom.drawerOpenBtn.addEventListener('click', openDrawer);
    dom.drawerCloseBtn.addEventListener('click', closeDrawer);
    dom.drawerBackdrop.addEventListener('click', closeDrawer);

    // Projector floating actions
    dom.projPlayBtn.addEventListener('click', () => togglePlay());
    dom.projRestartBtn.addEventListener('click', handleRestart);
    dom.projDealBtn.addEventListener('click', () => {
      if (state.mode !== 'hunter') setMode('hunter');
      dealHunterPhrase();
      showToast('Dealt fresh phrase!');
    });
    dom.projSnapBtn.addEventListener('click', () => handleSnapToOne());
    dom.projExitBtn.addEventListener('click', () => setProjectorMode(false));

    // Pulse strip
    dom.pulsePresetWarmupBtn.addEventListener('click', () => applyStudioPreset(P.STUDIO_PRESETS[0]));
    dom.pulseMajorOneBtn.addEventListener('click', () => {
      state.pinnedEvents = { 1: 'freeze' };
      saveState();
      renderPhraseGrid();
      updateTeleprompter(currentBeat, false);
      showToast('Pinned Freeze on Major 1');
    });
    dom.pulseClearBtn.addEventListener('click', () => {
      state.pinnedEvents = {};
      saveState();
      renderPhraseGrid();
      updateTeleprompter(currentBeat, false);
      showToast('Cleared all pinned events');
    });

    // Hit Hunter strip
    dom.difficultyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.difficulty = btn.dataset.diff;
        dom.difficultyBtns.forEach((b) => b.classList.toggle('active', b === btn));
        dealHunterPhrase();
        saveState();
      });
    });
    dom.autoDealToggle.addEventListener('change', (e) => {
      state.autoDeal = e.target.checked;
      saveState();
    });
    dom.hunterPartnerToggle.addEventListener('change', (e) => {
      state.filters.partner = e.target.checked;
      dom.filterPartner.checked = e.target.checked;
      dealHunterPhrase();
      saveState();
    });
    dom.hunterElementalToggle.addEventListener('change', (e) => setElementalCrossover(e.target.checked));
    dom.dealPhraseBtn.addEventListener('click', () => {
      dealHunterPhrase();
      showToast('Dealt fresh phrase!');
    });

    // Bridge to 1 actions
    dom.bridgeNewPuzzleBtn.addEventListener('click', () => loadBridgePuzzle(state.puzzleIndex + 1));
    dom.bridgeRandomPuzzleBtn.addEventListener('click', generateRandomBridgePuzzle);
    dom.bridgeClearUserBtn.addEventListener('click', () => {
      state.bridgeBlocks = state.bridgeBlocks.filter((b) => b.starter);
      renderBridgeWorkspace();
      renderPhraseGrid();
    });
    dom.bridgeClearAllBtn.addEventListener('click', () => {
      state.bridgeTitle = 'Open Phrase Canvas';
      state.bridgePrompt = `Build your own ${getPhraseConfig().totalBeats}-beat sequence from scratch.`;
      state.bridgeBlocks = [];
      renderBridgeWorkspace();
      renderPhraseGrid();
    });

    // Track Lab actions
    dom.trackFileInput.addEventListener('change', (e) => {
      loadLocalAudioFile(e.target.files?.[0]);
      e.target.value = '';
    });
    dom.presetTrackSelect.addEventListener('change', (e) => {
      const idx = Number(e.target.value);
      const tr = state.trackPresetList[idx];
      if (!tr) return;
      if (!tr.enabled || !tr.file) {
        showToast(`Drop your MP3 into audio/${tr.file || 'track.mp3'} and set "enabled": true in tracks.json`);
        return;
      }
      if (Audio.isPlaying) togglePlay(false);
      Audio.loadTrack(`./audio/${tr.file}`, tr.title, tr.bpm || 92, tr.offsetSec || 0);
      Audio.setTrackModeActive(true);
      if (tr.bpm) setBpm(tr.bpm);
      dom.trackNameLabel.textContent = `🎵 ${tr.title}`;
      dom.trackScrubber.disabled = false;
      dom.trackOffsetReadout.textContent = `Downbeat Offset: ${(tr.offsetSec || 0).toFixed(2)}s`;
      state.trackMarkers = Array.isArray(tr.markers) ? [...tr.markers] : [];
      renderTrackMarkers();
      renderPhraseGrid();
      showToast(`Loaded studio track: ${tr.title}`);
    });
    dom.roomSyncBtn.addEventListener('click', activateRoomMusicSync);
    dom.trackScrubber.addEventListener('input', (e) => {
      Audio.seekTrack(Number(e.target.value));
    });
    dom.trackSetOneBtn.addEventListener('click', handleSnapToOne);
    dom.trackMarkEventSelect.addEventListener('change', (e) => {
      state.trackMarkEventId = e.target.value;
    });
    dom.trackMarkHitBtn.addEventListener('click', markTrackHitNow);
    dom.exportSongMapBtn.addEventListener('click', exportSongMap);
    dom.importSongMapInput.addEventListener('change', (e) => {
      importSongMap(e.target.files?.[0]);
      e.target.value = '';
    });

    // Phrase Length
    dom.phraseLengthSelect.addEventListener('change', (e) => setPhraseId(e.target.value));

    // Bottom Transport
    dom.playPauseBtn.addEventListener('click', () => togglePlay());
    dom.restartBtn.addEventListener('click', handleRestart);
    dom.bpmDownBtn.addEventListener('click', () => setBpm(state.bpm - 1));
    dom.bpmUpBtn.addEventListener('click', () => setBpm(state.bpm + 1));
    dom.bpmInput.addEventListener('change', (e) => setBpm(e.target.value));
    dom.tapBpmBtn.addEventListener('click', handleTapBpm);
    dom.snapOneBtn.addEventListener('click', handleSnapToOne);
    dom.nudgeBackBtn.addEventListener('click', () => handleNudge(-40));
    dom.nudgeFwdBtn.addEventListener('click', () => handleNudge(40));
    dom.grooveQuickSelect.addEventListener('change', (e) => {
      state.groove = e.target.value;
      if (state.groove === 'wcs-straight' || state.groove === 'upbeat-pop' || state.groove === 'latin-clave') {
        setSwingFeel(false, false);
      } else if (state.groove === 'wcs-pocket' || state.groove === 'slow-blues') {
        setSwingFeel(true, false);
      }
      syncAudioConfig();
      saveState();
      const label = e.target.options[e.target.selectedIndex]?.textContent || state.groove;
      showToast(`Groove: ${label}`);
    });
    dom.feelBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const wantSwung = btn.dataset.feel === 'swung';
        setSwingFeel(wantSwung, true);
      });
    });
    dom.muteBtn.addEventListener('click', () => {
      state.isMuted = !state.isMuted;
      if (!state.isMuted && state.masterVolume <= 0.02) {
        state.masterVolume = 0.85;
      }
      updateVolumeUI();
      Audio.unlock();
      syncAudioConfig();
      saveState();
      showToast(state.isMuted ? '🔇 Audio Muted' : `🔊 Volume ${Math.round(state.masterVolume * 100)}%`);
    });
    dom.masterVolSlider.addEventListener('input', (e) => {
      state.masterVolume = Number(e.target.value);
      state.isMuted = state.masterVolume <= 0.01;
      updateVolumeUI();
      Audio.unlock();
      Audio.setMasterVolume(state.masterVolume);
      Audio.setMuted(state.isMuted);
      saveState();
    });
    dom.quickElementalBtn.addEventListener('click', () => setElementalCrossover(!state.filters.elemental));
    dom.elemShuffleBtn.addEventListener('click', () => {
      dealRowElements();
      const activeId = state.rowElements[Math.floor((currentBeat - 1) / getPhraseConfig().beatsPerRow)];
      const activeEv = P.EVENT_MAP[activeId];
      if (activeEv) Audio.playEventSound(activeEv.soundType);
      renderElementalBanner(currentBeat, false);
      renderPhraseGrid();
      renderRunway();
      showToast('✦ Shifted Elements (1 per Eight)!');
    });
    dom.quickChimesBtn.addEventListener('click', () => {
      state.chimesEnabled = !state.chimesEnabled;
      dom.quickChimesBtn.classList.toggle('active', state.chimesEnabled);
      syncAudioConfig();
      saveState();
      showToast(state.chimesEnabled ? 'Event chimes ON' : 'Event chimes OFF');
    });
    dom.quickVoiceBtn.addEventListener('click', () => {
      state.voiceMode = state.voiceMode === 'off' ? 'events' : 'off';
      dom.voiceModeSelect.value = state.voiceMode;
      dom.quickVoiceBtn.classList.toggle('active', state.voiceMode !== 'off');
      syncAudioConfig();
      saveState();
      showToast(state.voiceMode !== 'off' ? 'Voice callouts ON' : 'Voice callouts OFF');
    });

    // Drawer Controls
    dom.swingToggle.addEventListener('change', (e) => {
      setSwingFeel(e.target.checked, false);
    });
    dom.bar4LiftToggle.addEventListener('change', (e) => {
      state.bar4Lift = e.target.checked;
      syncAudioConfig();
      renderPhraseGrid();
      saveState();
    });
    dom.voiceModeSelect.addEventListener('change', (e) => {
      state.voiceMode = e.target.value;
      dom.quickVoiceBtn.classList.toggle('active', state.voiceMode !== 'off');
      syncAudioConfig();
      saveState();
    });
    dom.grooveVolSlider.addEventListener('input', (e) => {
      state.grooveVolume = Number(e.target.value);
      Audio.setTrackVolume(state.grooveVolume);
      syncAudioConfig();
      saveState();
    });
    dom.cueVolSlider.addEventListener('input', (e) => {
      state.cueVolume = Number(e.target.value);
      syncAudioConfig();
      saveState();
    });

    // Category filters
    const bindFilter = (el, key) => {
      el.addEventListener('change', (e) => {
        state.filters[key] = e.target.checked;
        if (key === 'partner') dom.hunterPartnerToggle.checked = e.target.checked;
        if (state.mode === 'hunter') dealHunterPhrase();
        saveState();
      });
    };
    bindFilter(dom.filterPunctuation, 'punctuation');
    bindFilter(dom.filterTempo, 'tempo');
    bindFilter(dom.filterSpace, 'space');
    bindFilter(dom.filterPartner, 'partner');
    dom.filterElemental.addEventListener('change', (e) => setElementalCrossover(e.target.checked));
    dom.kneeSafeToggle.addEventListener('change', (e) => {
      state.kneeSafe = e.target.checked;
      if (state.mode === 'hunter') dealHunterPhrase();
      saveState();
    });

    // Blueprints & JSON Backup
    dom.saveBlueprintBtn.addEventListener('click', () => {
      const name = dom.blueprintNameInput.value.trim();
      if (!name) {
        showToast('Enter a name for your phrase blueprint first.');
        return;
      }
      const list = getSavedBlueprints();
      list.unshift({
        name,
        bpm: state.bpm,
        phraseId: state.phraseId,
        styleLens: state.styleLens,
        pinnedEvents: { ...getActiveEventMap() },
        savedAt: new Date().toISOString()
      });
      setSavedBlueprints(list.slice(0, 24));
      dom.blueprintNameInput.value = '';
      renderSavedBlueprints();
      showToast(`Saved blueprint "${name}"!`);
    });

    dom.exportStateBtn.addEventListener('click', () => {
      downloadJson({
        app: 'The Phrase Architect',
        version: 1,
        state,
        blueprints: getSavedBlueprints()
      }, `phrase-architect-backup-${Date.now()}.json`);
      showToast('Exported Studio Backup JSON!');
    });

    dom.importStateInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed.blueprints) setSavedBlueprints(parsed.blueprints);
          if (parsed.state) {
            state = { ...cloneDefaultState(), ...parsed.state, projectorMode: false };
            saveState();
            hydrateUI();
          }
          showToast('Restored Studio Backup!');
        } catch {
          showToast('Could not parse backup JSON.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Pin Modal
    dom.pinModalCloseBtn.addEventListener('click', closePinModal);
    dom.pinDoneBtn.addEventListener('click', closePinModal);
    dom.pinClearBeatBtn.addEventListener('click', () => {
      if (editingBeat !== null) assignEventToBeat(editingBeat, null);
      closePinModal();
    });
    dom.pinModalBackdrop.addEventListener('click', (e) => {
      if (e.target === dom.pinModalBackdrop) closePinModal();
    });

    // Keyboard shortcuts (safe against browser modifiers & interactive focus)
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.code === 'Space') {
        if (tag === 'button' || tag === 'a') return;
        e.preventDefault();
        togglePlay();
      } else if (e.key === '0') {
        e.preventDefault();
        handleRestart();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        handleTapBpm();
      } else if (e.key === '1') {
        e.preventDefault();
        handleSnapToOne();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (state.mode !== 'hunter') setMode('hunter');
        dealHunterPhrase();
        showToast('Dealt fresh phrase!');
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setProjectorMode(!state.projectorMode);
      } else if (e.key === 'm' || e.key === 'M') {
        if (state.mode === 'track') {
          e.preventDefault();
          markTrackHitNow();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleNudge(-40);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNudge(40);
      } else if (e.key === 'Escape') {
        if (!dom.basicsModalBackdrop.classList.contains('hidden')) closeBasicsModal();
        else if (!dom.pinModalBackdrop.classList.contains('hidden')) closePinModal();
        else if (!dom.studioDrawer.classList.contains('hidden')) closeDrawer();
        else if (state.projectorMode) setProjectorMode(false);
      }
    });
  }

  function setSwingFeel(isSwung, autoSwitchWcsGroove = false) {
    state.swing = Boolean(isSwung);
    dom.swingToggle.checked = state.swing;
    dom.feelBtns.forEach((b) => {
      b.classList.toggle('active', (b.dataset.feel === 'swung') === state.swing);
    });
    if (autoSwitchWcsGroove) {
      if (!state.swing && state.groove === 'wcs-pocket') {
        state.groove = 'wcs-straight';
        dom.grooveQuickSelect.value = state.groove;
      } else if (state.swing && state.groove === 'wcs-straight') {
        state.groove = 'wcs-pocket';
        dom.grooveQuickSelect.value = state.groove;
      }
      showToast(state.swing ? 'Feel: Swung (WCS Pocket)' : 'Feel: Straight (Modern 8ths)');
    }
    syncAudioConfig();
    saveState();
  }

  function handleRestart() {
    const wasPlaying = Audio.isPlaying;
    currentBeat = 1;
    currentPhraseNum = 0;
    lastTrackMarkerTriggeredId = null;
    lastTrackWarnedMarkerId = null;
    Audio.restart(wasPlaying);
    if (Audio.trackModeActive && Audio.trackAudio) {
      dom.trackScrubber.value = '0';
      dom.trackTimeLabel.textContent = `0:00 / ${formatTime(Audio.getTrackDuration())}`;
    }
    updateActiveBeatHighlight(1);
    updateTeleprompter(1, false);
    renderElementalBanner(1, false);
    showToast(wasPlaying ? '↺ Restarted at Beat 1 (Major 1)' : '↺ Reset to Beat 1 (Major 1)');
  }

  function updateVolumeUI() {
    dom.masterVolSlider.value = state.isMuted ? '0' : String(state.masterVolume);
    if (state.isMuted || state.masterVolume <= 0.01) {
      dom.muteBtn.textContent = '🔇';
    } else if (state.masterVolume < 0.45) {
      dom.muteBtn.textContent = '🔉';
    } else {
      dom.muteBtn.textContent = '🔊';
    }
  }

  function handleTapBpm() {
    dom.tapBpmBtn.classList.add('flash');
    setTimeout(() => dom.tapBpmBtn.classList.remove('flash'), 120);
    const est = Audio.registerTap();
    if (est) {
      setBpm(est);
      showToast(`Tempo locked: ${est} BPM`);
    }
  }

  function handleSnapToOne() {
    const offset = Audio.snapToOne();
    currentBeat = 1;
    if (Audio.trackModeActive) {
      dom.trackOffsetReadout.textContent = `Downbeat Offset: ${offset.toFixed(2)}s`;
      showToast(`Major 1 calibrated at ${formatTime(offset)}`);
    } else {
      updateActiveBeatHighlight(1);
      updateTeleprompter(1, false);
      showToast('Snapped to Major 1!');
    }
  }

  function handleNudge(ms) {
    const res = Audio.nudge(ms);
    if (Audio.trackModeActive) {
      dom.trackOffsetReadout.textContent = `Downbeat Offset: ${res.toFixed(2)}s`;
    }
    showToast(`Synced ${ms > 0 ? '+' : ''}${ms}ms`);
  }

  // --------------------------------------------------------------------------
  // 13. Hydrate Initial UI & Boot
  // --------------------------------------------------------------------------
  function hydrateUI() {
    setTheme(state.theme);
    dom.styleLensSelect.value = state.styleLens;
    dom.phraseLengthSelect.value = state.phraseId;
    dom.bpmInput.value = state.bpm;
    dom.projectorBpm.textContent = state.bpm;
    dom.grooveQuickSelect.value = state.groove;
    dom.swingToggle.checked = state.swing;
    dom.feelBtns.forEach((b) => {
      b.classList.toggle('active', (b.dataset.feel === 'swung') === state.swing);
    });
    dom.bar4LiftToggle.checked = state.bar4Lift;
    dom.voiceModeSelect.value = state.voiceMode;
    dom.grooveVolSlider.value = state.grooveVolume;
    dom.cueVolSlider.value = state.cueVolume;
    updateVolumeUI();
    dom.quickChimesBtn.classList.toggle('active', state.chimesEnabled);
    dom.quickVoiceBtn.classList.toggle('active', state.voiceMode !== 'off');

    dom.filterPunctuation.checked = state.filters.punctuation;
    dom.filterTempo.checked = state.filters.tempo;
    dom.filterSpace.checked = state.filters.space;
    dom.filterPartner.checked = state.filters.partner;
    dom.hunterPartnerToggle.checked = state.filters.partner;
    dom.filterElemental.checked = state.filters.elemental;
    dom.hunterElementalToggle.checked = state.filters.elemental;
    dom.quickElementalState.textContent = state.filters.elemental ? 'ON' : 'OFF';
    dom.quickElementalBtn.classList.toggle('elemental-on', state.filters.elemental);
    if (state.filters.elemental && (!state.rowElements || state.rowElements.length === 0)) {
      dealRowElements();
    }
    dom.kneeSafeToggle.checked = state.kneeSafe;
    dom.autoDealToggle.checked = state.autoDeal;

    dom.difficultyBtns.forEach((b) => b.classList.toggle('active', b.dataset.diff === state.difficulty));

    syncAudioConfig();
    renderPresetCards();
    populateTrackMarkSelect();
    loadStudioTracksManifest();

    if (state.bridgeBlocks.length === 0) {
      loadBridgePuzzle(state.puzzleIndex || 0);
    }
    setStageView(state.stageView);
    setMode(state.mode);
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // Mandatory Exit Cutoff — Stop All Audio, Speech, Timers & Wake Locks
  let wakeLockSentinel = null;
  function stopAllMediaAndTimers() {
    try {
      Audio.stopAndSuspendAll();
    } catch {
      // ignore
    }
    try {
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
    } catch {
      // ignore
    }
    try {
      document.querySelectorAll('audio, video').forEach((el) => {
        try { el.pause(); } catch {}
      });
      document.querySelectorAll('iframe').forEach((el) => {
        try { el.removeAttribute('src'); } catch {}
      });
    } catch {
      // ignore
    }
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    try {
      if (wakeLockSentinel && typeof wakeLockSentinel.release === 'function') {
        wakeLockSentinel.release().catch(() => {});
        wakeLockSentinel = null;
      }
    } catch {
      // ignore
    }
    if (dom.playPauseBtn) {
      dom.playPauseBtn.classList.remove('playing');
      dom.playPauseIcon.textContent = '▶';
      dom.playPauseText.textContent = 'Play';
      if (dom.projPlayBtn) dom.projPlayBtn.textContent = '▶ Play';
    }
  }

  window.addEventListener('pagehide', stopAllMediaAndTimers);
  window.addEventListener('beforeunload', stopAllMediaAndTimers);
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'fddStopAudio') {
      stopAllMediaAndTimers();
    }
  });

  // Unlock Web Audio cleanly on first user interaction
  const unlockOnce = () => {
    Audio.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Mobile transport drawer toggle (keeps bottom bar 1 sleek row on phones)
  const mobileTransportToggleBtn = document.getElementById('mobileTransportToggleBtn');
  const transportBarEl = document.getElementById('transportBar');
  if (mobileTransportToggleBtn && transportBarEl) {
    mobileTransportToggleBtn.addEventListener('click', () => {
      const expanded = transportBarEl.classList.toggle('mobile-expanded');
      mobileTransportToggleBtn.setAttribute('aria-expanded', String(expanded));
      mobileTransportToggleBtn.textContent = expanded ? '🎛 Audio ▴' : '🎛 Audio ▾';
    });
  }

  bindEvents();
  hydrateUI();
  registerServiceWorker();
})();
