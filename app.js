/* ==========================================================================
   The Phrase Architect v2.0.0 — Obsidian Phrasing Atelier (app.js)
   Fleur de Dance • Musicality Lab
   Modes: Phrase Pulse | Hit Hunter | Bridge to 1 | Track Lab
   Compliant with Fleur de Dance Movement Games AGENTS.md standards:
   - Mandatory stopAllMediaAndTimers() on pagehide, beforeunload, fddStopAudio
   - Safe try/catch localStorage, zero scrollIntoView(), inner-shell fddResize
   - Voice OFF by default, zero OS emojis, zero flashing animations
   - 1080x1350 Obsidian & Gold Phrase Blueprint PNG Card export
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'phrase-architect-atelier-v2';
  const BLUEPRINTS_KEY = 'phrase-architect-blueprints-v1';

  const P = window.PHRASE_PRESETS;
  const Audio = window.PhraseAudio;

  // Geometric SVG glyphs for Elemental Deck Crossover (zero OS emojis)
  const ELEMENT_META = {
    'elem-earth': {
      label: 'Earth',
      quality: 'Heavy • Grounded • Bound',
      color: '#c86d44',
      svg: '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,4 20,19 4,19" stroke="currentColor" stroke-width="1.6"/><line x1="7" y1="15" x2="17" y2="15" stroke="currentColor" stroke-width="1.4"/></svg>'
    },
    'elem-water': {
      label: 'Water',
      quality: 'Flowing • Continuous • Curved',
      color: '#3899ad',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 10C7 7 10 7 12 10C14 13 17 13 20 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 15.5C7 12.5 10 12.5 12 15.5C14 18.5 17 18.5 20 15.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
    },
    'elem-fire': {
      label: 'Fire',
      quality: 'Sudden • Sharp • Explosive',
      color: '#e06d53',
      svg: '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 19,17 12,14 5,17" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
    },
    'elem-air': {
      label: 'Air',
      quality: 'Light • Buoyant • Suspended',
      color: '#8db9d1',
      svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 2.5"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>'
    },
    'elem-aether': {
      label: 'Aether',
      quality: 'Expansive • Still • Perimeter',
      color: '#a78bfa',
      svg: '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 14.5,9.5 21,12 14.5,14.5 12,21 9.5,14.5 3,12 9.5,9.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
    }
  };

  // --------------------------------------------------------------------------
  // 1. State (Obsidian Dark default • Voice OFF default)
  // --------------------------------------------------------------------------
  const DEFAULT_STATE = {
    started: false,
    welcomeLens: 'wcs',
    mode: 'pulse',
    styleLens: 'wcs',
    phraseId: '32',
    bpm: 92,
    groove: 'wcs-pocket',
    swing: true,
    bar4Lift: true,
    chimesEnabled: true,
    voiceMode: 'off',
    masterVolume: 0.85,
    isMuted: false,
    grooveVolume: 0.82,
    cueVolume: 0.82,
    theme: 'dark',
    stageView: 'grid',
    projectorMode: false,

    pinnedEvents: {
      1: 'freeze',
      17: 'half-time',
      31: 'suspend'
    },

    difficulty: 'studio',
    autoDeal: true,
    hunterEvents: {},

    filters: {
      punctuation: true,
      tempo: true,
      space: true,
      partner: true,
      elemental: false
    },
    rowElements: [],
    kneeSafe: false,

    puzzleIndex: 0,
    bridgeTitle: '',
    bridgePrompt: '',
    bridgeTargetEvent: 'sharp-hit',
    bridgeBlocks: [],

    trackMarkers: [],
    trackMarkEventId: 'sharp-hit',
    trackPresetList: []
  };

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadSavedState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...cloneDefaultState(),
        ...parsed,
        started: false,
        projectorMode: false,
        voiceMode: 'off',
        filters: { ...DEFAULT_STATE.filters, ...(parsed.filters || {}) },
        pinnedEvents: parsed.pinnedEvents || { ...DEFAULT_STATE.pinnedEvents }
      };
    } catch {
      return cloneDefaultState();
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        styleLens: state.styleLens,
        phraseId: state.phraseId,
        bpm: state.bpm,
        groove: state.groove,
        swing: state.swing,
        bar4Lift: state.bar4Lift,
        chimesEnabled: state.chimesEnabled,
        masterVolume: state.masterVolume,
        grooveVolume: state.grooveVolume,
        cueVolume: state.cueVolume,
        theme: state.theme,
        stageView: state.stageView,
        pinnedEvents: state.pinnedEvents,
        difficulty: state.difficulty,
        autoDeal: state.autoDeal,
        filters: state.filters,
        kneeSafe: state.kneeSafe,
        puzzleIndex: state.puzzleIndex
      }));
    } catch {
      // Restricted iframe / private mode
    }
  }

  function getSavedBlueprints() {
    try {
      return JSON.parse(window.localStorage.getItem(BLUEPRINTS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function setSavedBlueprints(list) {
    try {
      window.localStorage.setItem(BLUEPRINTS_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }

  let state = loadSavedState();
  let currentBeat = 1;
  let shuffleBag = [];
  let elementalBag = [];
  let editingBeat = null;
  let toastTimer = null;
  let wakeLockSentinel = null;
  let lastTrackMarkerTriggeredId = null;
  let lastTrackWarnedMarkerId = null;

  // --------------------------------------------------------------------------
  // 2. DOM References
  // --------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const dom = {
    appShell: $('appShell'),
    welcomeGate: $('welcomeGate'),
    atelierShell: $('atelierShell'),
    welcomeLensGroup: $('welcomeLensGroup'),
    welcomeLensPreview: $('welcomeLensPreview'),
    enterPulseBtn: $('enterPulseBtn'),
    enterHunterBtn: $('enterHunterBtn'),
    enterBridgeBtn: $('enterBridgeBtn'),
    enterTrackBtn: $('enterTrackBtn'),

    // Top Rail
    backToStartBtn: $('backToStartBtn'),
    setupPickerBtn: $('setupPickerBtn'),
    railLensLabel: $('railLensLabel'),
    railPhraseLabel: $('railPhraseLabel'),
    modeTabs: Array.from(document.querySelectorAll('.mode-tab')),
    viewToggleBtn: $('viewToggleBtn'),
    viewToggleLabel: $('viewToggleLabel'),
    studioDrawerBtn: $('studioDrawerBtn'),
    studioStatusDot: $('studioStatusDot'),

    // Projector
    projectorBar: $('projectorBar'),
    projectorModeName: $('projectorModeName'),
    projectorBpm: $('projectorBpm'),
    projPlayBtn: $('projPlayBtn'),
    projRestartBtn: $('projRestartBtn'),
    projDealBtn: $('projDealBtn'),
    projSnapBtn: $('projSnapBtn'),
    projExitBtn: $('projExitBtn'),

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
    teleNextDetail: $('teleNextDetail'),

    // Elemental Banner
    elementalBanner: $('elementalBanner'),
    elemActiveGlyph: $('elemActiveGlyph'),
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
    difficultyBtns: Array.from(document.querySelectorAll('#difficultyGroup .seg-btn')),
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
    phraseGrid: $('phraseGrid'),
    runwaySection: $('runwaySection'),
    runwayBarLabel: $('runwayBarLabel'),
    runwayElemStrip: $('runwayElemStrip'),
    runwayElemCurrent: $('runwayElemCurrent'),
    runwayElemNext: $('runwayElemNext'),
    runwayBeats: $('runwayBeats'),
    runwayElemMap: $('runwayElemMap'),
    runwayUpcomingList: $('runwayUpcomingList'),

    // Action Dock
    bpmDownBtn: $('bpmDownBtn'),
    bpmUpBtn: $('bpmUpBtn'),
    bpmValue: $('bpmValue'),
    tapBpmBtn: $('tapBpmBtn'),
    snapOneBtn: $('snapOneBtn'),
    nudgeBackBtn: $('nudgeBackBtn'),
    nudgeFwdBtn: $('nudgeFwdBtn'),
    playPauseBtn: $('playPauseBtn'),
    playPauseIcon: $('playPauseIcon'),
    playPauseText: $('playPauseText'),
    restartBtn: $('restartBtn'),
    quickElementalBtn: $('quickElementalBtn'),
    quickChimesBtn: $('quickChimesBtn'),
    quickVoiceBtn: $('quickVoiceBtn'),
    projectorBtn: $('projectorBtn'),
    exportCardBtn: $('exportCardBtn'),

    // Setup Popover
    setupPopoverBackdrop: $('setupPopoverBackdrop'),
    setupPopover: $('setupPopover'),
    closeSetupPopoverBtn: $('closeSetupPopoverBtn'),
    popoverLensGroup: $('popoverLensGroup'),
    phraseLengthSelect: $('phraseLengthSelect'),
    grooveQuickSelect: $('grooveQuickSelect'),
    feelBtns: Array.from(document.querySelectorAll('#feelToggleGroup .seg-btn')),

    // Studio Drawer
    studioDrawerBackdrop: $('studioDrawerBackdrop'),
    studioDrawer: $('studioDrawer'),
    closeStudioDrawerBtn: $('closeStudioDrawerBtn'),
    drawerTabs: Array.from(document.querySelectorAll('.drawer-tab')),
    drawerPanels: {
      audio: $('drawerTabAudio'),
      filters: $('drawerTabFilters'),
      guide: $('drawerTabGuide')
    },
    presetCardsList: $('presetCardsList'),
    bar4LiftToggle: $('bar4LiftToggle'),
    voiceModeSelect: $('voiceModeSelect'),
    masterVolSlider: $('masterVolSlider'),
    masterVolVal: $('masterVolVal'),
    grooveVolSlider: $('grooveVolSlider'),
    grooveVolVal: $('grooveVolVal'),
    cueVolSlider: $('cueVolSlider'),
    cueVolVal: $('cueVolVal'),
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
    themeDarkBtn: $('themeDarkBtn'),
    themeLightBtn: $('themeLightBtn'),
    drawerExportBtn: $('drawerExportBtn'),

    // Pin Modal
    pinModalBackdrop: $('pinModalBackdrop'),
    pinModal: $('pinModal'),
    pinModalTitle: $('pinModalTitle'),
    pinModalSub: $('pinModalSub'),
    pinModalBody: $('pinModalBody'),
    pinModalCloseBtn: $('pinModalCloseBtn'),
    pinClearBeatBtn: $('pinClearBeatBtn'),
    pinDoneBtn: $('pinDoneBtn'),

    toast: $('toast')
  };

  // --------------------------------------------------------------------------
  // 3. Iframe Auto-Resize, Wake Lock & Overlays
  // --------------------------------------------------------------------------
  let lastPostedHeight = 0;
  function postHeightToParent() {
    if (window.parent === window) return;
    try {
      const h = Math.ceil(dom.appShell.getBoundingClientRect().height + 20);
      if (Math.abs(h - lastPostedHeight) > 4) {
        lastPostedHeight = h;
        window.parent.postMessage({ type: 'fddResize', height: h, source: 'phrase-architect' }, '*');
      }
    } catch {
      // ignore
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => postHeightToParent());
    ro.observe(dom.appShell);
  }

  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLockSentinel) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
      }
    } catch {
      // ignore
    }
  }

  function releaseWakeLock() {
    try {
      if (wakeLockSentinel && typeof wakeLockSentinel.release === 'function') {
        wakeLockSentinel.release().catch(() => {});
        wakeLockSentinel = null;
      }
    } catch {
      // ignore
    }
  }

  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.remove('show');
      toastTimer = null;
    }, 2200);
  }

  function closeAllOverlays() {
    dom.setupPopover.classList.add('hidden');
    dom.setupPopoverBackdrop.classList.add('hidden');
    dom.setupPickerBtn.setAttribute('aria-expanded', 'false');

    dom.studioDrawer.classList.add('hidden');
    dom.studioDrawerBackdrop.classList.add('hidden');
    dom.studioDrawerBtn.setAttribute('aria-expanded', 'false');

    dom.pinModal.classList.add('hidden');
    dom.pinModalBackdrop.classList.add('hidden');
    editingBeat = null;
  }

  function openSetupPopover() {
    closeAllOverlays();
    dom.setupPopoverBackdrop.classList.remove('hidden');
    dom.setupPopover.classList.remove('hidden');
    dom.setupPickerBtn.setAttribute('aria-expanded', 'true');
  }

  function openStudioDrawer(tabName) {
    closeAllOverlays();
    if (tabName) switchDrawerTab(tabName);
    renderSavedBlueprints();
    dom.studioDrawerBackdrop.classList.remove('hidden');
    dom.studioDrawer.classList.remove('hidden');
    dom.studioDrawerBtn.setAttribute('aria-expanded', 'true');
  }

  function switchDrawerTab(tabName) {
    dom.drawerTabs.forEach((btn) => {
      const active = btn.dataset.drawerTab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    Object.keys(dom.drawerPanels).forEach((k) => {
      dom.drawerPanels[k].classList.toggle('hidden', k !== tabName);
    });
  }

  // --------------------------------------------------------------------------
  // 4. Utility & Audio Helpers
  // --------------------------------------------------------------------------
  function getPhraseConfig() {
    return P.PHRASE_CONFIGS[state.phraseId] || P.PHRASE_CONFIGS['32'];
  }

  function getStyleLens() {
    return P.STYLE_LENSES[state.styleLens] || P.STYLE_LENSES.wcs;
  }

  function getEventColor(ev) {
    if (!ev) return '#46a88c';
    if (ev.colorOverride) return ev.colorOverride;
    const map = { punctuation: '#e06d80', tempo: '#46a88c', space: '#e2c078', partner: '#a78bfa', elemental: '#c86d44' };
    return map[ev.category] || '#46a88c';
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

    const dotOn = state.filters.elemental || state.voiceMode !== 'off' || state.kneeSafe;
    dom.studioStatusDot.classList.toggle('hidden', !dotOn);
  }

  function getActiveEventMap() {
    if (state.mode === 'pulse') return state.pinnedEvents || {};
    if (state.mode === 'hunter') return state.hunterEvents || {};
    if (state.mode === 'bridge') return state.bridgeTargetEvent ? { 1: state.bridgeTargetEvent } : {};
    if (state.mode === 'track') {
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
  // 5. Welcome Gate & Navigation
  // --------------------------------------------------------------------------
  function updateWelcomePreview() {
    const lens = P.STYLE_LENSES[state.welcomeLens] || P.STYLE_LENSES.wcs;
    const grooveObj = P.GROOVES.find((g) => g.id === lens.defaultGroove);
    dom.welcomeLensPreview.textContent = `${lens.name} • 32-Beat (4×8) • ${grooveObj ? grooveObj.name : 'Studio Pocket'}`;
  }

  function enterAtelier(targetMode) {
    Audio.unlock();
    setStyleLens(state.welcomeLens, true);
    state.started = true;
    dom.welcomeGate.classList.add('hidden');
    dom.atelierShell.classList.remove('hidden');
    setMode(targetMode || 'pulse');
    postHeightToParent();
  }

  function returnToWelcomeGate() {
    closeAllOverlays();
    if (state.projectorMode) setProjectorMode(false);
    togglePlay(false);
    state.started = false;
    dom.atelierShell.classList.add('hidden');
    dom.welcomeGate.classList.remove('hidden');
    updateWelcomePreview();
    postHeightToParent();
  }

  // --------------------------------------------------------------------------
  // 6. Hit Hunter & Elemental Crossover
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

    const newMap = {};
    if (preserveMajorOne && state.hunterEvents[1]) newMap[1] = state.hunterEvents[1];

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
      count = total >= 32 ? 4 : 2;
      for (let b = 1; b <= total; b += 1) slots.push(b);
    }

    if (!preserveMajorOne && !newMap[1] && Math.random() < 0.72 && regularPool.length > 0) {
      newMap[1] = drawFromBag(regularPool, shuffleBag).id;
    }

    const minSpacing = state.difficulty === 'improviser' ? 3 : 5;
    let attempts = 0;
    while (Object.keys(newMap).length < count && attempts < 40 && regularPool.length > 0) {
      attempts++;
      const candidate = slots[Math.floor(Math.random() * slots.length)];
      if (preserveMajorOne && candidate <= 4) continue;
      const tooClose = Object.keys(newMap).some((k) => {
        const existing = Number(k);
        const dist = Math.min(Math.abs(candidate - existing), total - Math.abs(candidate - existing));
        return dist < minSpacing;
      });
      if (!tooClose) newMap[candidate] = drawFromBag(regularPool, shuffleBag).id;
    }

    state.hunterEvents = newMap;
    renderPhraseGrid();
    renderRunway();
    updateTeleprompter(currentBeat, false);
  }

  function dealRowElements() {
    const cfg = getPhraseConfig();
    const elemPool = P.EVENTS.filter((e) => e.category === 'elemental');
    const assigned = [];
    let prevId = null;
    for (let r = 0; r < cfg.rows; r++) {
      let pick = drawFromBag(elemPool, elementalBag);
      if (pick.id === prevId && elemPool.length > 1) pick = drawFromBag(elemPool, elementalBag);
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
    if (!state.rowElements || state.rowElements.length !== cfg.rows) dealRowElements();

    const rowIdx = Math.floor((beat1 - 1) / cfg.beatsPerRow);
    const beatInRow = ((beat1 - 1) % cfg.beatsPerRow) + 1;
    const activeId = state.rowElements[rowIdx] || 'elem-water';
    const activeEv = P.EVENT_MAP[activeId];
    const meta = ELEMENT_META[activeId] || ELEMENT_META['elem-water'];

    dom.elementalBanner.style.setProperty('--elem-color', meta.color);
    dom.elemActiveGlyph.innerHTML = meta.svg;
    dom.elemActiveName.textContent = `${meta.label} (Eight ${rowIdx + 1})`;
    dom.elemActiveQuality.textContent = meta.quality;
    dom.elemActiveCue.textContent = activeEv ? getEventCue(activeEv) : meta.quality;

    const nextRow = (rowIdx + 1) % cfg.rows;
    const nextMeta = ELEMENT_META[state.rowElements[nextRow]] || ELEMENT_META['elem-fire'];
    dom.elemNextLabel.textContent = nextRow === 0
      ? `Next Major 1 → ${nextMeta.label}`
      : `Eight ${nextRow + 1} → ${nextMeta.label}`;

    if (triggerAudio && Audio.isPlaying && beatInRow === 1 && activeEv) {
      Audio.playEventSound(activeEv.soundType);
      if (state.voiceMode !== 'off') Audio.speak(activeEv.voice);
    }
  }

  // --------------------------------------------------------------------------
  // 7. Bridge to 1 Pattern-to-Phrase Engine
  // --------------------------------------------------------------------------
  function loadBridgePuzzle(index) {
    const puzzles = P.BRIDGE_PUZZLES;
    state.puzzleIndex = ((index % puzzles.length) + puzzles.length) % puzzles.length;
    const pz = puzzles[state.puzzleIndex];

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
      const pick = patterns[Math.floor(Math.random() * patterns.length)] || { beats: 6, examples: ['6-Beat Pattern'] };
      if (sum + pick.beats > total - 4) break;
      const exName = pick.examples[Math.floor(Math.random() * pick.examples.length)];
      blocks.push({ id: `rand-${Date.now()}-${blocks.length}`, beats: pick.beats, label: exName, kind: 'pattern', starter: true });
      sum += pick.beats;
    }

    const rem = total - sum;
    const targetEvents = ['sharp-hit', 'freeze', 'shared-freeze', 'accent-melt', 'suspend'];
    state.bridgeTitle = `Random Bridge Challenge (${rem} Beats Left)`;
    state.bridgePrompt = `Starter sequence uses ${sum} of ${total} beats. Fill the remaining ${rem} beats to land cleanly on Major 1.`;
    state.bridgeTargetEvent = targetEvents[Math.floor(Math.random() * targetEvents.length)];
    state.bridgeBlocks = blocks;
    renderBridgeWorkspace();
    renderPhraseGrid();
    showToast(`New puzzle: ${rem} beats left to Major 1`);
  }

  function addBridgeBlock(paletteItem) {
    const total = getPhraseConfig().totalBeats;
    const used = state.bridgeBlocks.reduce((acc, b) => acc + b.beats, 0);
    if (used + paletteItem.beats > total + 8) {
      showToast('Phrase is already over — remove a block first');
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

    if (used + paletteItem.beats === total) {
      Audio.playEventSound('freeze');
      showToast(`${total} / ${total} — Major 1 Locked`);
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
    dom.bridgeLensLabel.textContent = lens.shortName;

    const sum = state.bridgeBlocks.reduce((acc, b) => acc + b.beats, 0);
    const rem = total - sum;
    const parts = state.bridgeBlocks.map((b) => b.beats);
    dom.bridgeEquationText.textContent = parts.length ? `${parts.join(' + ')} = ${sum} / ${total}` : `0 / ${total} beats`;

    dom.bridgeStatusBadge.classList.remove('solved', 'over');
    if (rem === 0) {
      dom.bridgeStatusBadge.textContent = `${total}/${total} • Major 1 Locked`;
      dom.bridgeStatusBadge.classList.add('solved');
      dom.bridgeSmartTip.textContent = 'Press Play (Space) to dance your blueprint live across the 32-beat grid.';
    } else if (rem > 0) {
      dom.bridgeStatusBadge.textContent = `${rem} beat${rem === 1 ? '' : 's'} left`;
      if (lens.extensionTips[rem]) dom.bridgeSmartTip.textContent = `Idea: ${lens.extensionTips[rem][0]}`;
      else if (rem === 10) dom.bridgeSmartTip.textContent = '10-beat classic bridges: 6 + 4 Ext, or 8 + 2 Ext.';
      else if (rem === 12) dom.bridgeSmartTip.textContent = '12-beat bridges: 6 + 6, or 8 + 4 Ext.';
      else if (rem === 14) dom.bridgeSmartTip.textContent = '14-beat bridges: 8 + 6, or 6 + 6 + 2 Ext.';
      else dom.bridgeSmartTip.textContent = `Combine blocks to fill the remaining ${rem} beats cleanly.`;
    } else {
      dom.bridgeStatusBadge.textContent = `Over by ${Math.abs(rem)}`;
      dom.bridgeStatusBadge.classList.add('over');
      dom.bridgeSmartTip.textContent = 'Remove a block above to trim back to an exact Major 1 landing.';
    }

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
          <button type="button" class="pattern-remove-btn" title="Remove block" aria-label="Remove ${blk.label}">×</button>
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
      gapEl.innerHTML = `<span>${rem} Beats Open</span><small>Beats ${cursor}–${total}</small>`;
      dom.bridgeBlocksTrack.appendChild(gapEl);
    }

    dom.bridgePalette.innerHTML = '';
    lens.bridgePalette.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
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
  // 8. Track Lab (MP3 / Room Music Sync + Song Hit Map)
  // --------------------------------------------------------------------------
  async function loadStudioTracksManifest() {
    try {
      const res = await fetch('./audio/tracks.json', { cache: 'no-cache' });
      if (!res.ok) return;
      const data = await res.json();
      const tracks = Array.isArray(data.tracks) ? data.tracks : [];
      state.trackPresetList = tracks;
      dom.presetTrackSelect.innerHTML = '<option value="">Studio Tracks (tracks.json)</option>';
      tracks.forEach((tr, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${tr.title} (${tr.bpm || 92} BPM)${tr.enabled ? '' : ' [Add MP3]'}`;
        dom.presetTrackSelect.appendChild(opt);
      });
    } catch {
      // ignore offline/no manifest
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
    dom.trackNameLabel.textContent = file.name;
    dom.trackScrubber.disabled = false;
    dom.trackScrubber.value = '0';
    dom.trackOffsetReadout.textContent = 'Offset: 0.00s';
    state.trackMarkers = [];
    renderTrackMarkers();
    showToast(`Loaded "${file.name}" — press Play & tap 1 on Major 1`);
  }

  function activateRoomMusicSync() {
    if (Audio.isPlaying) togglePlay(false);
    Audio.setTrackModeActive(false);
    state.groove = 'silent';
    dom.grooveQuickSelect.value = 'silent';
    syncAudioConfig();
    dom.trackNameLabel.textContent = 'Room Music Sync — tap BPM (T) and Snap 1 (1) with live speakers';
    dom.trackScrubber.disabled = true;
    dom.trackTimeLabel.textContent = 'LIVE SYNC';
    showToast('Room Music Sync active — Tap BPM (T) & Snap 1');
  }

  function markTrackHitNow() {
    const evId = dom.trackMarkEventSelect.value || 'sharp-hit';
    const timeSec = Audio.trackModeActive ? Number(Audio.getTrackCurrentTime().toFixed(2)) : 0;
    state.trackMarkers.push({
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timeSec,
      beatInPhrase: currentBeat,
      eventId: evId
    });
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
      dom.trackMarkerList.innerHTML = '<span class="empty-markers-hint">No song hit markers yet — tap Mark Hit (M) on drops and breaks.</span>';
      return;
    }

    state.trackMarkers.forEach((m) => {
      const ev = P.EVENT_MAP[m.eventId] || P.EVENTS[0];
      const color = getEventColor(ev);

      if (dur > 0 && m.timeSec >= 0) {
        const pin = document.createElement('span');
        pin.className = 'track-marker-pin';
        pin.style.left = `${Math.min(100, Math.max(0, (m.timeSec / dur) * 100))}%`;
        pin.style.background = color;
        dom.trackMarkersOverlay.appendChild(pin);
      }

      const chip = document.createElement('span');
      chip.className = 'marker-chip';
      chip.style.borderColor = color;
      chip.innerHTML = `
        <span style="color:${color}">•</span>
        <span>${Audio.trackModeActive ? formatTime(m.timeSec) : `Beat ${m.beatInPhrase}`} • ${ev.shortName}</span>
        <button type="button" class="marker-chip-del" title="Remove marker">×</button>
      `;
      chip.addEventListener('click', (e) => {
        if (e.target.classList.contains('marker-chip-del')) {
          state.trackMarkers = state.trackMarkers.filter((x) => x.id !== m.id);
          renderTrackMarkers();
          renderPhraseGrid();
          return;
        }
        if (Audio.trackModeActive && Audio.trackAudio) {
          Audio.seekTrack(Math.max(0, m.timeSec - (60 / state.bpm) * 4));
          showToast(`Jumped 4 beats before ${ev.name}`);
        }
      });
      dom.trackMarkerList.appendChild(chip);
    });
  }

  function checkTrackMarkersAtTime(tSec) {
    if (!Audio.trackModeActive || state.trackMarkers.length === 0) return;
    const lookaheadSec = (60 / state.bpm) * 4;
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
  // 9. Grid, Runway & Live Teleprompter Rendering
  // --------------------------------------------------------------------------
  function renderPhraseGrid() {
    const cfg = getPhraseConfig();
    const lens = getStyleLens();
    const evMap = getActiveEventMap();

    dom.gridHeading.textContent = `${cfg.totalBeats}-Beat Phrase Architecture (${cfg.shortLabel})`;
    dom.phraseStructureTag.textContent = `${cfg.totalBeats}-Beat • ${cfg.shortLabel}`;
    dom.railPhraseLabel.textContent = `${cfg.totalBeats}-Beat`;
    dom.phraseGrid.innerHTML = '';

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

    const bridgePaletteColors = ['#46a88c', '#e2c078', '#a78bfa', '#67b7d1', '#e06d80', '#7dc4a0'];

    for (let r = 0; r < cfg.rows; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'phrase-row';
      rowEl.style.setProperty('--cols', cfg.beatsPerRow);

      const labelEl = document.createElement('div');
      labelEl.className = 'row-label';
      const jobText = lens.barJobs[r % lens.barJobs.length] || '';
      const rowElemId = state.filters.elemental ? state.rowElements[r] : null;
      const rowElemMeta = rowElemId ? ELEMENT_META[rowElemId] : null;
      if (rowElemMeta) {
        labelEl.classList.add('has-element');
        labelEl.style.setProperty('--row-elem-color', rowElemMeta.color);
      }
      labelEl.innerHTML = `
        <span class="row-num">${cfg.meter === 3 ? `Phrase ${r + 1}` : `Eight ${r + 1}`}</span>
        <span class="row-desc" title="${jobText}">${jobText}</span>
        ${rowElemMeta ? `<span class="row-elem-pill">${rowElemMeta.label}</span>` : ''}
      `;
      rowEl.appendChild(labelEl);

      for (let c = 0; c < cfg.beatsPerRow; c++) {
        const absBeat = r * cfg.beatsPerRow + c + 1;
        const beatInRow = c + 1;
        const isMajorOne = absBeat === 1;
        const isLiftBeat = state.bar4Lift && absBeat > cfg.totalBeats - 4;
        const ev = evMap[absBeat] ? P.EVENT_MAP[evMap[absBeat]] : null;
        const spanInfo = spanMap[absBeat];

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'beat-cell';
        cell.dataset.beat = String(absBeat);
        if (isMajorOne) cell.classList.add('major-one');
        if (isLiftBeat) cell.classList.add('bar-four-lift');
        if (absBeat === currentBeat) cell.classList.add('is-current');

        if (ev) {
          cell.classList.add('has-event');
          cell.style.setProperty('--ev-color', getEventColor(ev));
        } else if (spanInfo) {
          cell.classList.add('in-event-span');
          cell.style.setProperty('--ev-color', spanInfo.color);
        }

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
            <span class="beat-abs">${isMajorOne ? 'M1' : absBeat}</span>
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
    dom.runwayElemStrip.classList.toggle('hidden', !elemOn);
    dom.runwayElemMap.classList.toggle('hidden', !elemOn);

    if (elemOn) {
      if (!state.rowElements || state.rowElements.length !== cfg.rows) dealRowElements();
      const activeMeta = ELEMENT_META[state.rowElements[rowIdx]] || ELEMENT_META['elem-water'];
      const nextRow = (rowIdx + 1) % cfg.rows;
      const nextMeta = ELEMENT_META[state.rowElements[nextRow]] || ELEMENT_META['elem-fire'];
      dom.runwayElemCurrent.textContent = `${activeMeta.label.toUpperCase()} • ${activeMeta.quality}`;
      dom.runwayElemNext.textContent = nextRow === 0 ? `Next Major 1 → ${nextMeta.label}` : `Next Eight → ${nextMeta.label}`;

      dom.runwayElemMap.innerHTML = '';
      for (let r = 0; r < cfg.rows; r++) {
        const m = ELEMENT_META[state.rowElements[r]] || ELEMENT_META['elem-earth'];
        const slot = document.createElement('div');
        slot.className = `runway-elem-slot ${r === rowIdx ? 'active-eight' : ''}`;
        slot.style.setProperty('--slot-color', m.color);
        slot.innerHTML = `<span>${cfg.meter === 3 ? `P${r + 1}` : `Eight ${r + 1}`}</span><strong>${m.label}</strong>`;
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
      if (absBeat === currentBeat) pill.classList.add('is-current');
      if (ev) {
        pill.classList.add('has-event');
        pill.style.setProperty('--ev-color', getEventColor(ev));
      }
      pill.innerHTML = `<span class="rw-num">${i + 1}</span><span class="rw-tag">${ev ? ev.shortName : (absBeat === 1 ? 'MAJOR 1' : '')}</span>`;
      dom.runwayBeats.appendChild(pill);
    }

    dom.runwayUpcomingList.innerHTML = '';
    Object.keys(evMap).map(Number).sort((a, b) => a - b).forEach((b) => {
      const ev = P.EVENT_MAP[evMap[b]];
      if (!ev) return;
      const color = getEventColor(ev);
      const rNum = Math.floor((b - 1) / cfg.beatsPerRow) + 1;
      const bInRow = ((b - 1) % cfg.beatsPerRow) + 1;
      const chip = document.createElement('span');
      chip.className = 'runway-event-chip';
      chip.style.borderColor = color;
      chip.innerHTML = `Eight ${rNum} • Beat ${bInRow}: <strong>${ev.name}</strong>`;
      dom.runwayUpcomingList.appendChild(chip);
    });
  }

  function updateActiveBeatHighlight(beat1) {
    const cfg = getPhraseConfig();
    const lens = getStyleLens();
    const rowIdx = Math.floor((beat1 - 1) / cfg.beatsPerRow);
    const beatInRow = ((beat1 - 1) % cfg.beatsPerRow) + 1;

    dom.giantCount.textContent = String(beatInRow);
    dom.beatOfTotal.textContent = `Beat ${beat1} / ${cfg.totalBeats}`;
    dom.barBadge.textContent = cfg.meter === 3 ? `Phrase ${rowIdx + 1} of ${cfg.rows}` : `Eight ${rowIdx + 1} of ${cfg.rows}`;
    dom.barJobLine.textContent = lens.barJobs[rowIdx % lens.barJobs.length] || '';
    dom.phraseProgressFill.style.width = `${(beat1 / cfg.totalBeats) * 100}%`;

    dom.countPanel.classList.toggle('is-major-one', beat1 === 1);
    dom.countPanel.classList.toggle('is-row-one', beatInRow === 1);

    dom.phraseGrid.querySelectorAll('.beat-cell.is-current').forEach((el) => el.classList.remove('is-current'));
    const activeCell = dom.phraseGrid.querySelector(`.beat-cell[data-beat="${beat1}"]`);
    if (activeCell) activeCell.classList.add('is-current');

    dom.phraseGrid.querySelectorAll('.row-label').forEach((el, i) => {
      el.classList.toggle('active-row', i === rowIdx);
    });

    if (state.stageView === 'runway') renderRunway();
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
    dom.teleprompterPanel.classList.remove('state-warning');
    dom.teleprompterPanel.classList.add('state-active');
    dom.teleprompterPanel.style.setProperty('--active-event-color', getEventColor(ev));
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

    if (isLiveTick && Audio.isPlaying) {
      if (active && active.isStart) Audio.playEventSound(active.ev.soundType);
      if (next && next.dist === warnWindow) {
        Audio.playLookaheadCue();
        if (state.voiceMode !== 'off') {
          const targetBeatInRow = ((next.startBeat - 1) % cfg.beatsPerRow) + 1;
          Audio.speak(`In ${warnWindow}, ${next.ev.voice} on ${targetBeatInRow}`);
        }
      } else if (state.voiceMode === 'bars' && ((beat1 - 1) % cfg.beatsPerRow === 0)) {
        const barNum = Math.floor((beat1 - 1) / cfg.beatsPerRow) + 1;
        if (beat1 === 1) Audio.speak('Major One');
        else if (barNum === cfg.rows) Audio.speak('Final Eight');
        else Audio.speak(`Eight ${barNum}`);
      }
    }

    const bridgeHit = state.mode === 'bridge' ? getBridgeBlockAtBeat(beat1) : null;
    dom.teleprompterPanel.classList.remove('state-warning', 'state-active');

    if (active) {
      const cat = P.EVENT_CATEGORIES[active.ev.category];
      showActiveEventOnTeleprompter(active.ev, `${cat ? cat.badge : 'EVENT'} • ACTIVE NOW`);
      dom.teleCountdown.textContent = active.beatsLeft > 1 ? `Hold / ride for ${active.beatsLeft} beats` : 'Right on this beat';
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
      dom.teleCountdown.textContent = Audio.isPlaying ? `${cfg.totalBeats - beat1 + 1} beats to Major 1` : 'Press Space or Play to begin';
      dom.teleHeadline.textContent = `${cfg.meter === 3 ? 'Phrase' : 'Eight'} ${rowIdx + 1} — ${lens.shortName} Flow`;
      dom.teleCue.textContent = lens.barJobs[rowIdx % lens.barJobs.length] || 'Stay connected and listen for the Bar 4 lift.';
    }

    if (next) {
      const rNum = Math.floor((next.startBeat - 1) / cfg.beatsPerRow) + 1;
      const bInRow = ((next.startBeat - 1) % cfg.beatsPerRow) + 1;
      dom.teleNextDetail.textContent = `In ${next.dist} beat${next.dist === 1 ? '' : 's'} → ${next.ev.name} on Eight ${rNum}, Beat ${bInRow}${next.startBeat === 1 ? ' (Major 1)' : ''}`;
    } else {
      dom.teleNextDetail.textContent = 'Tap any beat cell below to place a hit, or switch to Hit Hunter.';
    }
  }

  function handleBeatTick(beat1, phraseNum) {
    currentBeat = beat1;
    if (state.filters.elemental && phraseNum > 0 && beat1 === 1 && state.autoDeal) {
      dealRowElements();
      renderPhraseGrid();
    }
    if (state.mode === 'hunter' && state.autoDeal && phraseNum > 0 && beat1 === 3) {
      dealHunterPhrase({ preserveMajorOne: false });
    }
    updateActiveBeatHighlight(beat1);
    updateTeleprompter(beat1, true);
    renderElementalBanner(beat1, true);
  }

  // --------------------------------------------------------------------------
  // 10. Pin Picker Modal
  // --------------------------------------------------------------------------
  function openPinModal(beat1) {
    if (state.mode === 'bridge' && beat1 !== 1) {
      showToast('In Bridge to 1, click Beat 1 to set the Major 1 payoff or add blocks above');
      return;
    }
    closeAllOverlays();
    editingBeat = beat1;
    const cfg = getPhraseConfig();
    const rowIdx = Math.floor((beat1 - 1) / cfg.beatsPerRow);
    const beatInRow = ((beat1 - 1) % cfg.beatsPerRow) + 1;
    const currentEvId = getActiveEventMap()[beat1] || null;

    dom.pinModalTitle.textContent = `Pin Event on Beat ${beat1}`;
    dom.pinModalSub.textContent = `EIGHT ${rowIdx + 1} • BEAT ${beatInRow}${beat1 === 1 ? ' (MAJOR 1)' : ''}`;
    dom.pinModalBody.innerHTML = '';

    Object.values(P.EVENT_CATEGORIES).forEach((cat) => {
      const catEvents = P.EVENTS.filter((e) => e.category === cat.id);
      const wrap = document.createElement('div');
      wrap.innerHTML = `<div class="pin-cat-title" style="color:${getEventColor({ category: cat.id })}">${cat.name}</div>`;
      const grid = document.createElement('div');
      grid.className = 'pin-events-grid';

      catEvents.forEach((ev) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `pin-event-btn ${currentEvId === ev.id ? 'selected' : ''}`;
        btn.style.setProperty('--ev-color', getEventColor(ev));
        btn.innerHTML = `
          <strong>${ev.name}</strong>
          <small>${ev.duration} beat${ev.duration > 1 ? 's' : ''}${ev.kneeHeavy ? ' • Low' : ''}</small>
          <span class="pin-ev-cue">${getEventCue(ev)}</span>
        `;
        btn.addEventListener('click', () => {
          assignEventToBeat(beat1, ev.id);
          closeAllOverlays();
        });
        grid.appendChild(btn);
      });

      wrap.appendChild(grid);
      dom.pinModalBody.appendChild(wrap);
    });

    dom.pinModalBackdrop.classList.remove('hidden');
    dom.pinModal.classList.remove('hidden');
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

  // --------------------------------------------------------------------------
  // 11. Mode, Style, Transport & Presets
  // --------------------------------------------------------------------------
  function setMode(mode) {
    state.mode = mode;
    if (mode !== 'track' && Audio.trackModeActive) Audio.setTrackModeActive(false);
    else if (mode === 'track' && Audio.trackAudio) Audio.setTrackModeActive(true);

    dom.modeTabs.forEach((tab) => {
      const act = tab.dataset.mode === mode;
      tab.classList.toggle('active', act);
      tab.setAttribute('aria-selected', String(act));
    });

    dom.stripPulse.classList.toggle('hidden', mode !== 'pulse');
    dom.stripHunter.classList.toggle('hidden', mode !== 'hunter');
    dom.bridgeWorkspace.classList.toggle('hidden', mode !== 'bridge');
    dom.trackWorkspace.classList.toggle('hidden', mode !== 'track');

    const labels = { pulse: 'Phrase Pulse', hunter: 'Hit Hunter', bridge: 'Bridge to 1', track: 'Track Lab' };
    dom.projectorModeName.textContent = labels[mode] || 'Phrase Pulse';

    if (mode === 'hunter' && Object.keys(state.hunterEvents).length === 0) dealHunterPhrase();
    if (mode === 'bridge' && state.bridgeBlocks.length === 0) loadBridgePuzzle(state.puzzleIndex || 0);
    if (mode === 'bridge') renderBridgeWorkspace();
    if (mode === 'track') renderTrackMarkers();

    renderElementalBanner(currentBeat, false);
    renderPhraseGrid();
    renderRunway();
    updateTeleprompter(currentBeat, false);
    saveState();
    postHeightToParent();
  }

  function setStyleLens(lensId, applyDefaults = false) {
    if (!P.STYLE_LENSES[lensId]) return;
    state.styleLens = lensId;
    const lens = getStyleLens();
    dom.railLensLabel.textContent = lens.shortName;
    dom.popoverLensGroup.querySelectorAll('.pop-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.lens === lensId);
    });

    if (applyDefaults) {
      setBpm(lens.defaultBpm);
      state.groove = lens.defaultGroove;
      dom.grooveQuickSelect.value = state.groove;
      setSwingFeel(state.groove === 'wcs-pocket' || state.groove === 'slow-blues', false);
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
    renderElementalBanner(currentBeat, false);
    renderPhraseGrid();
    renderRunway();
    updateTeleprompter(currentBeat, false);
    saveState();
    postHeightToParent();
  }

  function setBpm(val) {
    state.bpm = Math.max(50, Math.min(180, Math.round(Number(val) || 92)));
    dom.bpmValue.textContent = String(state.bpm);
    dom.projectorBpm.textContent = String(state.bpm);
    syncAudioConfig();
    saveState();
  }

  function setSwingFeel(isSwung, autoSwitchGroove = false) {
    state.swing = Boolean(isSwung);
    dom.feelBtns.forEach((b) => b.classList.toggle('active', (b.dataset.feel === 'swung') === state.swing));
    if (autoSwitchGroove) {
      if (!state.swing && state.groove === 'wcs-pocket') {
        state.groove = 'wcs-straight';
        dom.grooveQuickSelect.value = state.groove;
      } else if (state.swing && state.groove === 'wcs-straight') {
        state.groove = 'wcs-pocket';
        dom.grooveQuickSelect.value = state.groove;
      }
    }
    syncAudioConfig();
    saveState();
  }

  function setElementalCrossover(enabled) {
    state.filters.elemental = Boolean(enabled);
    dom.filterElemental.checked = state.filters.elemental;
    dom.hunterElementalToggle.checked = state.filters.elemental;
    dom.quickElementalBtn.classList.toggle('active', state.filters.elemental);
    dom.quickElementalBtn.setAttribute('aria-pressed', String(state.filters.elemental));

    if (state.filters.elemental) {
      dealRowElements();
      const activeId = state.rowElements[Math.floor((currentBeat - 1) / getPhraseConfig().beatsPerRow)];
      const activeEv = P.EVENT_MAP[activeId];
      if (activeEv) Audio.playEventSound(activeEv.soundType);
    }
    if (state.mode === 'hunter') dealHunterPhrase();
    renderElementalBanner(currentBeat, false);
    renderPhraseGrid();
    renderRunway();
    syncAudioConfig();
    saveState();
    showToast(state.filters.elemental ? 'Elemental Crossover ON — 1 shift per Eight' : 'Elemental Crossover OFF');
  }

  function togglePlay(forceState = null) {
    const wantPlay = forceState !== null ? forceState : !Audio.isPlaying;
    if (wantPlay) {
      syncAudioConfig();
      Audio.start(currentBeat);
      requestWakeLock();
      dom.playPauseBtn.classList.add('playing');
      dom.playPauseText.textContent = 'Stop Phrase';
      dom.playPauseIcon.innerHTML = '<svg viewBox="0 0 18 18" fill="none"><rect x="4" y="4" width="10" height="10" rx="1.5" fill="currentColor"/></svg>';
      dom.projPlayBtn.textContent = 'Stop';
    } else {
      Audio.stop();
      releaseWakeLock();
      dom.playPauseBtn.classList.remove('playing');
      dom.playPauseText.textContent = 'Play Phrase';
      dom.playPauseIcon.innerHTML = '<svg viewBox="0 0 18 18" fill="none"><polygon points="5,3 15,9 5,15" fill="currentColor"/></svg>';
      dom.projPlayBtn.textContent = 'Play';
      updateTeleprompter(currentBeat, false);
    }
  }

  function setTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.body.classList.toggle('theme-light', state.theme === 'light');
    document.body.classList.toggle('theme-dark', state.theme !== 'light');
    dom.themeDarkBtn.classList.toggle('active', state.theme !== 'light');
    dom.themeLightBtn.classList.toggle('active', state.theme === 'light');
    saveState();
  }

  function setStageView(view) {
    state.stageView = view === 'runway' ? 'runway' : 'grid';
    dom.gridSection.classList.toggle('hidden', state.stageView === 'runway');
    dom.runwaySection.classList.toggle('hidden', state.stageView !== 'runway');
    dom.viewToggleLabel.textContent = state.stageView === 'runway' ? '4×8 Grid' : 'Runway';
    if (state.stageView === 'runway') renderRunway();
    saveState();
    postHeightToParent();
  }

  function setProjectorMode(enabled) {
    state.projectorMode = Boolean(enabled);
    document.body.classList.toggle('projector-mode', state.projectorMode);
    dom.projectorBar.classList.toggle('hidden', !state.projectorMode);
    dom.projectorBar.setAttribute('aria-hidden', String(!state.projectorMode));
    if (state.projectorMode) {
      closeAllOverlays();
      showToast('Projector Mode ON — press P or Esc to exit');
    }
    postHeightToParent();
  }

  function applyStudioPreset(preset) {
    const c = preset.config;
    if (c.styleLens) setStyleLens(c.styleLens, false);
    if (c.phraseId) setPhraseId(c.phraseId);
    if (c.bpm) setBpm(c.bpm);
    if (c.groove) {
      state.groove = c.groove;
      dom.grooveQuickSelect.value = c.groove;
    }
    if (typeof c.swing === 'boolean') setSwingFeel(c.swing, false);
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
      dom.quickElementalBtn.classList.toggle('active', c.elementalOn);
      if (c.elementalOn) dealRowElements();
    }
    if (c.difficulty) {
      state.difficulty = c.difficulty;
      dom.difficultyBtns.forEach((b) => b.classList.toggle('active', b.dataset.diff === c.difficulty));
    }
    if (c.pinnedEvents) state.pinnedEvents = { ...c.pinnedEvents };
    if (typeof c.puzzleIndex === 'number') loadBridgePuzzle(c.puzzleIndex);

    syncAudioConfig();
    setMode(c.mode || 'pulse');
    if (c.mode === 'hunter') dealHunterPhrase();
    closeAllOverlays();
    showToast(`Loaded preset: ${preset.name}`);
  }

  function renderPresetCards() {
    dom.presetCardsList.innerHTML = '';
    P.STUDIO_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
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
      dom.savedBlueprintsList.innerHTML = '<span class="empty-markers-hint">No saved blueprints yet.</span>';
      return;
    }
    list.forEach((bp, idx) => {
      const row = document.createElement('div');
      row.className = 'saved-bp-item';
      row.innerHTML = `
        <button type="button" class="load-btn">${bp.name} <small style="opacity:0.65">(${bp.bpm} BPM)</small></button>
        <button type="button" class="marker-chip-del" title="Delete">×</button>
      `;
      row.querySelector('.load-btn').addEventListener('click', () => {
        state.pinnedEvents = { ...(bp.pinnedEvents || {}) };
        setPhraseId(bp.phraseId || '32');
        setStyleLens(bp.styleLens || 'wcs', false);
        setBpm(bp.bpm || 92);
        setMode('pulse');
        closeAllOverlays();
        showToast(`Loaded "${bp.name}"`);
      });
      row.querySelector('.marker-chip-del').addEventListener('click', () => {
        setSavedBlueprints(list.filter((_, i) => i !== idx));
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

  function handleRestart() {
    const wasPlaying = Audio.isPlaying;
    currentBeat = 1;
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
    showToast('Restarted at Beat 1 (Major 1)');
  }

  function handleTapBpm() {
    const est = Audio.registerTap();
    if (est) {
      setBpm(est);
      showToast(`Tempo locked: ${est} BPM`);
    } else {
      showToast('Keep tapping…');
    }
  }

  function handleSnapToOne() {
    const offset = Audio.snapToOne();
    currentBeat = 1;
    if (Audio.trackModeActive) {
      dom.trackOffsetReadout.textContent = `Offset: ${offset.toFixed(2)}s`;
      showToast(`Major 1 set at ${formatTime(offset)}`);
    } else {
      updateActiveBeatHighlight(1);
      updateTeleprompter(1, false);
      showToast('Snapped to Major 1');
    }
  }

  function handleNudge(ms) {
    const res = Audio.nudge(ms);
    if (Audio.trackModeActive) dom.trackOffsetReadout.textContent = `Offset: ${res.toFixed(2)}s`;
    showToast(`Synced ${ms > 0 ? '+' : ''}${ms}ms`);
  }

  // --------------------------------------------------------------------------
  // 12. 1080×1350 Obsidian & Gold Phrase Blueprint PNG Card Export
  // --------------------------------------------------------------------------
  function exportBlueprintPng() {
    const cfg = getPhraseConfig();
    const lens = getStyleLens();
    const evMap = getActiveEventMap();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, 1080, 1350);

    const g1 = ctx.createRadialGradient(240, 180, 40, 240, 180, 560);
    g1.addColorStop(0, 'rgba(226, 192, 120, 0.16)');
    g1.addColorStop(1, 'rgba(11, 12, 16, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = 'rgba(226, 192, 120, 0.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, 968, 1238);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2c078';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FLEUR DE DANCE  •  MUSICALITY ATELIER', 540, 142);

    ctx.fillStyle = '#f4efe6';
    ctx.font = '600 62px "Cinzel", Georgia, serif';
    ctx.fillText('THE PHRASE ARCHITECT', 540, 224);

    ctx.fillStyle = '#a9a296';
    ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${lens.name}  •  ${cfg.label}  •  ${state.bpm} BPM`, 540, 280);

    // Draw Phrase Grid rows (up to 4 rows cleanly)
    const rowsToDraw = Math.min(4, cfg.rows);
    const cols = cfg.beatsPerRow;
    const gridW = 880;
    const startX = 100;
    const startY = 345;
    const gap = 10;
    const cellW = (gridW - (cols - 1) * gap) / cols;
    const cellH = 122;

    for (let r = 0; r < rowsToDraw; r++) {
      const y = startY + r * (cellH + 18);
      for (let c = 0; c < cols; c++) {
        const x = startX + c * (cellW + gap);
        const absBeat = r * cols + c + 1;
        const ev = evMap[absBeat] ? P.EVENT_MAP[evMap[absBeat]] : null;
        const isMajor = absBeat === 1;

        ctx.fillStyle = ev ? 'rgba(226, 192, 120, 0.16)' : '#151923';
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = ev ? getEventColor(ev) : (isMajor ? '#e2c078' : 'rgba(255,255,255,0.12)');
        ctx.lineWidth = isMajor || ev ? 2 : 1;
        ctx.strokeRect(x, y, cellW, cellH);

        ctx.fillStyle = isMajor ? '#f2d79a' : '#f4efe6';
        ctx.font = '700 32px "Cinzel", Georgia, serif';
        ctx.fillText(String(c + 1), x + cellW / 2, y + 54);

        if (ev) {
          ctx.fillStyle = getEventColor(ev);
          ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(ev.shortName.slice(0, 9), x + cellW / 2, y + 96);
        } else if (isMajor) {
          ctx.fillStyle = '#e2c078';
          ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
          ctx.fillText('MAJOR 1', x + cellW / 2, y + 96);
        }
      }
    }

    // Highlighted Events Summary
    const pinnedKeys = Object.keys(evMap).map(Number).sort((a, b) => a - b).slice(0, 4);
    ctx.fillStyle = '#e2c078';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(state.mode === 'bridge' ? 'BRIDGE TO 1 SEQUENCE' : 'KEY MUSICAL MOMENTS', 540, 965);

    ctx.fillStyle = '#f4efe6';
    ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
    if (state.mode === 'bridge' && state.bridgeBlocks.length) {
      const seq = state.bridgeBlocks.map((b) => `${b.label} (${b.beats})`).join('  →  ');
      ctx.fillText(seq.slice(0, 62), 540, 1020);
    } else if (pinnedKeys.length) {
      pinnedKeys.forEach((b, idx) => {
        const ev = P.EVENT_MAP[evMap[b]];
        if (!ev) return;
        const rNum = Math.floor((b - 1) / cfg.beatsPerRow) + 1;
        const bInRow = ((b - 1) % cfg.beatsPerRow) + 1;
        ctx.fillText(`Eight ${rNum} • Beat ${bInRow}  —  ${ev.name}`, 540, 1018 + idx * 38);
      });
    } else {
      ctx.fillText('Clean 32-Beat Architectural Flow', 540, 1020);
    }

    ctx.fillStyle = '#e2c078';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('fleurdedance.com/movement-games', 540, 1226);

    try {
      const link = document.createElement('a');
      link.download = `phrase-architect-${state.styleLens}-${state.bpm}bpm.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Phrase Blueprint PNG downloaded');
    } catch {
      showToast('Phrase Card generated');
    }
  }

  // --------------------------------------------------------------------------
  // 13. Event Bindings
  // --------------------------------------------------------------------------
  function bindEvents() {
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

    // Welcome Gate
    dom.welcomeLensGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.lens-option');
      if (!btn) return;
      state.welcomeLens = btn.dataset.lens;
      dom.welcomeLensGroup.querySelectorAll('.lens-option').forEach((b) => {
        const act = b === btn;
        b.classList.toggle('active', act);
        b.setAttribute('aria-checked', String(act));
      });
      updateWelcomePreview();
    });

    dom.enterPulseBtn.addEventListener('click', () => enterAtelier('pulse'));
    dom.enterHunterBtn.addEventListener('click', () => enterAtelier('hunter'));
    dom.enterBridgeBtn.addEventListener('click', () => enterAtelier('bridge'));
    dom.enterTrackBtn.addEventListener('click', () => enterAtelier('track'));

    // Top Rail & Overlays
    dom.backToStartBtn.addEventListener('click', returnToWelcomeGate);
    dom.setupPickerBtn.addEventListener('click', openSetupPopover);
    dom.closeSetupPopoverBtn.addEventListener('click', closeAllOverlays);
    dom.setupPopoverBackdrop.addEventListener('click', closeAllOverlays);

    dom.studioDrawerBtn.addEventListener('click', () => openStudioDrawer());
    dom.closeStudioDrawerBtn.addEventListener('click', closeAllOverlays);
    dom.studioDrawerBackdrop.addEventListener('click', closeAllOverlays);
    dom.drawerTabs.forEach((btn) => btn.addEventListener('click', () => switchDrawerTab(btn.dataset.drawerTab)));

    dom.modeTabs.forEach((tab) => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
    dom.viewToggleBtn.addEventListener('click', () => setStageView(state.stageView === 'grid' ? 'runway' : 'grid'));

    // Setup Popover Controls
    dom.popoverLensGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.pop-pill');
      if (!btn) return;
      setStyleLens(btn.dataset.lens, true);
      showToast(`Lens: ${getStyleLens().name}`);
    });
    dom.phraseLengthSelect.addEventListener('change', (e) => setPhraseId(e.target.value));
    dom.grooveQuickSelect.addEventListener('change', (e) => {
      state.groove = e.target.value;
      if (state.groove === 'wcs-straight' || state.groove === 'upbeat-pop' || state.groove === 'latin-clave') {
        setSwingFeel(false, false);
      } else if (state.groove === 'wcs-pocket' || state.groove === 'slow-blues') {
        setSwingFeel(true, false);
      }
      syncAudioConfig();
      saveState();
      showToast(`Groove: ${e.target.options[e.target.selectedIndex]?.textContent || state.groove}`);
    });
    dom.feelBtns.forEach((btn) => {
      btn.addEventListener('click', () => setSwingFeel(btn.dataset.feel === 'swung', true));
    });

    // Pulse Strip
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
      showToast('Cleared pinned events');
    });

    // Hit Hunter Strip
    dom.difficultyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.difficulty = btn.dataset.diff;
        dom.difficultyBtns.forEach((b) => b.classList.toggle('active', b === btn));
        dealHunterPhrase();
        saveState();
      });
    });
    dom.autoDealToggle.addEventListener('change', (e) => { state.autoDeal = e.target.checked; saveState(); });
    dom.hunterPartnerToggle.addEventListener('change', (e) => {
      state.filters.partner = e.target.checked;
      dom.filterPartner.checked = e.target.checked;
      dealHunterPhrase();
      saveState();
    });
    dom.hunterElementalToggle.addEventListener('change', (e) => setElementalCrossover(e.target.checked));
    dom.dealPhraseBtn.addEventListener('click', () => { dealHunterPhrase(); showToast('Dealt fresh phrase'); });
    dom.elemShuffleBtn.addEventListener('click', () => {
      dealRowElements();
      renderElementalBanner(currentBeat, false);
      renderPhraseGrid();
      renderRunway();
      showToast('Shifted Elements (1 per Eight)');
    });

    // Bridge to 1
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

    // Track Lab
    dom.trackFileInput.addEventListener('change', (e) => { loadLocalAudioFile(e.target.files?.[0]); e.target.value = ''; });
    dom.presetTrackSelect.addEventListener('change', (e) => {
      const tr = state.trackPresetList[Number(e.target.value)];
      if (!tr) return;
      if (!tr.enabled || !tr.file) {
        showToast(`Drop MP3 into audio/${tr.file || 'track.mp3'} and enable in tracks.json`);
        return;
      }
      if (Audio.isPlaying) togglePlay(false);
      Audio.loadTrack(`./audio/${tr.file}`, tr.title, tr.bpm || 92, tr.offsetSec || 0);
      Audio.setTrackModeActive(true);
      if (tr.bpm) setBpm(tr.bpm);
      dom.trackNameLabel.textContent = tr.title;
      dom.trackScrubber.disabled = false;
      dom.trackOffsetReadout.textContent = `Offset: ${(tr.offsetSec || 0).toFixed(2)}s`;
      state.trackMarkers = Array.isArray(tr.markers) ? [...tr.markers] : [];
      renderTrackMarkers();
      renderPhraseGrid();
      showToast(`Loaded studio track: ${tr.title}`);
    });
    dom.roomSyncBtn.addEventListener('click', activateRoomMusicSync);
    dom.trackScrubber.addEventListener('input', (e) => Audio.seekTrack(Number(e.target.value)));
    dom.trackSetOneBtn.addEventListener('click', handleSnapToOne);
    dom.trackMarkEventSelect.addEventListener('change', (e) => { state.trackMarkEventId = e.target.value; });
    dom.trackMarkHitBtn.addEventListener('click', markTrackHitNow);
    dom.exportSongMapBtn.addEventListener('click', () => {
      downloadJson({
        app: 'The Phrase Architect',
        type: 'song-hit-map',
        version: 2,
        trackName: Audio.trackName || 'Room Sync Map',
        bpm: state.bpm,
        phraseId: state.phraseId,
        offsetSec: Audio.trackOffsetSec || 0,
        markers: state.trackMarkers
      }, `phrase-song-map-${Date.now()}.json`);
      showToast('Exported Song Hit Map JSON');
    });
    dom.importSongMapInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (data.bpm) setBpm(data.bpm);
          if (data.phraseId && P.PHRASE_CONFIGS[data.phraseId]) setPhraseId(data.phraseId);
          if (typeof data.offsetSec === 'number') {
            Audio.trackOffsetSec = data.offsetSec;
            dom.trackOffsetReadout.textContent = `Offset: ${data.offsetSec.toFixed(2)}s`;
          }
          if (Array.isArray(data.markers)) {
            state.trackMarkers = data.markers;
            renderTrackMarkers();
            renderPhraseGrid();
          }
          showToast(`Imported Song Map (${state.trackMarkers.length} markers)`);
        } catch {
          showToast('Invalid Song Map JSON');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Action Dock & Projector
    dom.playPauseBtn.addEventListener('click', () => togglePlay());
    dom.projPlayBtn.addEventListener('click', () => togglePlay());
    dom.restartBtn.addEventListener('click', handleRestart);
    dom.projRestartBtn.addEventListener('click', handleRestart);
    dom.bpmDownBtn.addEventListener('click', () => setBpm(state.bpm - 2));
    dom.bpmUpBtn.addEventListener('click', () => setBpm(state.bpm + 2));
    dom.tapBpmBtn.addEventListener('click', handleTapBpm);
    dom.snapOneBtn.addEventListener('click', handleSnapToOne);
    dom.projSnapBtn.addEventListener('click', handleSnapToOne);
    dom.nudgeBackBtn.addEventListener('click', () => handleNudge(-40));
    dom.nudgeFwdBtn.addEventListener('click', () => handleNudge(40));

    dom.quickElementalBtn.addEventListener('click', () => setElementalCrossover(!state.filters.elemental));
    dom.quickChimesBtn.addEventListener('click', () => {
      state.chimesEnabled = !state.chimesEnabled;
      dom.quickChimesBtn.classList.toggle('active', state.chimesEnabled);
      dom.quickChimesBtn.setAttribute('aria-pressed', String(state.chimesEnabled));
      syncAudioConfig();
      saveState();
      showToast(state.chimesEnabled ? 'Event chimes ON' : 'Event chimes OFF');
    });
    dom.quickVoiceBtn.addEventListener('click', () => {
      state.voiceMode = state.voiceMode === 'off' ? 'events' : 'off';
      dom.voiceModeSelect.value = state.voiceMode;
      dom.quickVoiceBtn.classList.toggle('active', state.voiceMode !== 'off');
      dom.quickVoiceBtn.setAttribute('aria-pressed', String(state.voiceMode !== 'off'));
      syncAudioConfig();
      showToast(state.voiceMode !== 'off' ? 'Voice callouts ON' : 'Voice callouts OFF');
    });
    dom.projectorBtn.addEventListener('click', () => setProjectorMode(!state.projectorMode));
    dom.projExitBtn.addEventListener('click', () => setProjectorMode(false));
    dom.projDealBtn.addEventListener('click', () => {
      if (state.mode !== 'hunter') setMode('hunter');
      dealHunterPhrase();
      showToast('Dealt fresh phrase');
    });
    dom.exportCardBtn.addEventListener('click', exportBlueprintPng);
    dom.drawerExportBtn.addEventListener('click', exportBlueprintPng);

    // Drawer Controls
    dom.bar4LiftToggle.addEventListener('change', (e) => {
      state.bar4Lift = e.target.checked;
      syncAudioConfig();
      renderPhraseGrid();
      saveState();
    });
    dom.voiceModeSelect.addEventListener('change', (e) => {
      state.voiceMode = e.target.value;
      dom.quickVoiceBtn.classList.toggle('active', state.voiceMode !== 'off');
      dom.quickVoiceBtn.setAttribute('aria-pressed', String(state.voiceMode !== 'off'));
      syncAudioConfig();
    });
    dom.masterVolSlider.addEventListener('input', (e) => {
      state.masterVolume = Number(e.target.value);
      dom.masterVolVal.textContent = `${Math.round(state.masterVolume * 100)}%`;
      Audio.setMasterVolume(state.masterVolume);
      saveState();
    });
    dom.grooveVolSlider.addEventListener('input', (e) => {
      state.grooveVolume = Number(e.target.value);
      dom.grooveVolVal.textContent = `${Math.round(state.grooveVolume * 100)}%`;
      Audio.setTrackVolume(state.grooveVolume);
      syncAudioConfig();
      saveState();
    });
    dom.cueVolSlider.addEventListener('input', (e) => {
      state.cueVolume = Number(e.target.value);
      dom.cueVolVal.textContent = `${Math.round(state.cueVolume * 100)}%`;
      syncAudioConfig();
      saveState();
    });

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
      syncAudioConfig();
      saveState();
    });

    dom.saveBlueprintBtn.addEventListener('click', () => {
      const name = dom.blueprintNameInput.value.trim();
      if (!name) { showToast('Enter a blueprint name first'); return; }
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
      showToast(`Saved "${name}"`);
    });

    dom.exportStateBtn.addEventListener('click', () => {
      downloadJson({ app: 'The Phrase Architect', version: 2, state, blueprints: getSavedBlueprints() }, `phrase-architect-backup-${Date.now()}.json`);
      showToast('Exported Studio Backup JSON');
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
            state = { ...cloneDefaultState(), ...parsed.state, started: state.started, projectorMode: false, voiceMode: 'off' };
            saveState();
            hydrateUI();
          }
          showToast('Restored Studio Backup');
        } catch {
          showToast('Could not parse backup JSON');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    dom.themeDarkBtn.addEventListener('click', () => setTheme('dark'));
    dom.themeLightBtn.addEventListener('click', () => setTheme('light'));

    // Pin Modal
    dom.pinModalCloseBtn.addEventListener('click', closeAllOverlays);
    dom.pinDoneBtn.addEventListener('click', closeAllOverlays);
    dom.pinModalBackdrop.addEventListener('click', closeAllOverlays);
    dom.pinClearBeatBtn.addEventListener('click', () => {
      if (editingBeat !== null) assignEventToBeat(editingBeat, null);
      closeAllOverlays();
    });

    // Keyboard Shortcuts (AGENTS.md Rule 3 compliant)
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const key = e.key.toLowerCase();
      if (key === 'escape') {
        if (!dom.pinModal.classList.contains('hidden') || !dom.setupPopover.classList.contains('hidden') || !dom.studioDrawer.classList.contains('hidden')) {
          closeAllOverlays();
        } else if (state.projectorMode) {
          setProjectorMode(false);
        }
        return;
      }

      if (!state.started) return;

      if (e.code === 'Space') {
        if (tag === 'button' || tag === 'a') return;
        e.preventDefault();
        togglePlay();
      } else if (key === '0') {
        e.preventDefault();
        handleRestart();
      } else if (key === 't') {
        e.preventDefault();
        handleTapBpm();
      } else if (key === '1') {
        e.preventDefault();
        handleSnapToOne();
      } else if (key === 'r') {
        e.preventDefault();
        if (state.mode !== 'hunter') setMode('hunter');
        dealHunterPhrase();
        showToast('Dealt fresh phrase');
      } else if (key === 'p') {
        e.preventDefault();
        setProjectorMode(!state.projectorMode);
      } else if (key === 'm' && state.mode === 'track') {
        e.preventDefault();
        markTrackHitNow();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleNudge(-40);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNudge(40);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 14. Mandatory Exit Cutoff (AGENTS.md Rule 1)
  // --------------------------------------------------------------------------
  function stopAllMediaAndTimers() {
    try { Audio.stopAndSuspendAll(); } catch {}
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    try {
      document.querySelectorAll('audio, video').forEach((el) => { try { el.pause(); } catch {} });
      document.querySelectorAll('iframe').forEach((el) => { try { el.removeAttribute('src'); } catch {} });
    } catch {}
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch {}
    releaseWakeLock();
    dom.playPauseBtn.classList.remove('playing');
    dom.playPauseText.textContent = 'Play Phrase';
    dom.playPauseIcon.innerHTML = '<svg viewBox="0 0 18 18" fill="none"><polygon points="5,3 15,9 5,15" fill="currentColor"/></svg>';
    dom.projPlayBtn.textContent = 'Play';
  }

  window.addEventListener('pagehide', stopAllMediaAndTimers);
  window.addEventListener('beforeunload', stopAllMediaAndTimers);
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'fddStopAudio') stopAllMediaAndTimers();
  });

  // --------------------------------------------------------------------------
  // 15. Hydrate & Init
  // --------------------------------------------------------------------------
  function hydrateUI() {
    setTheme(state.theme);
    dom.phraseLengthSelect.value = state.phraseId;
    dom.bpmValue.textContent = String(state.bpm);
    dom.projectorBpm.textContent = String(state.bpm);
    dom.grooveQuickSelect.value = state.groove;
    dom.feelBtns.forEach((b) => b.classList.toggle('active', (b.dataset.feel === 'swung') === state.swing));
    dom.bar4LiftToggle.checked = state.bar4Lift;
    dom.voiceModeSelect.value = 'off';
    dom.quickVoiceBtn.classList.remove('active');
    dom.quickVoiceBtn.setAttribute('aria-pressed', 'false');
    dom.quickChimesBtn.classList.toggle('active', state.chimesEnabled);
    dom.quickChimesBtn.setAttribute('aria-pressed', String(state.chimesEnabled));
    dom.masterVolSlider.value = String(state.masterVolume);
    dom.masterVolVal.textContent = `${Math.round(state.masterVolume * 100)}%`;
    dom.grooveVolSlider.value = String(state.grooveVolume);
    dom.grooveVolVal.textContent = `${Math.round(state.grooveVolume * 100)}%`;
    dom.cueVolSlider.value = String(state.cueVolume);
    dom.cueVolVal.textContent = `${Math.round(state.cueVolume * 100)}%`;

    dom.filterPunctuation.checked = state.filters.punctuation;
    dom.filterTempo.checked = state.filters.tempo;
    dom.filterSpace.checked = state.filters.space;
    dom.filterPartner.checked = state.filters.partner;
    dom.hunterPartnerToggle.checked = state.filters.partner;
    dom.filterElemental.checked = state.filters.elemental;
    dom.hunterElementalToggle.checked = state.filters.elemental;
    dom.quickElementalBtn.classList.toggle('active', state.filters.elemental);
    dom.kneeSafeToggle.checked = state.kneeSafe;
    dom.autoDealToggle.checked = state.autoDeal;
    dom.difficultyBtns.forEach((b) => b.classList.toggle('active', b.dataset.diff === state.difficulty));

    setStyleLens(state.styleLens, false);
    syncAudioConfig();
    renderPresetCards();
    populateTrackMarkSelect();
    loadStudioTracksManifest();

    if (state.bridgeBlocks.length === 0) loadBridgePuzzle(state.puzzleIndex || 0);
    setStageView(state.stageView);
    setMode(state.mode);
    updateWelcomePreview();
  }

  bindEvents();
  hydrateUI();

  if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
    navigator.serviceWorker.register('./sw.js?v=2.0.0').catch(() => {});
  }
  setTimeout(postHeightToParent, 120);
})();
