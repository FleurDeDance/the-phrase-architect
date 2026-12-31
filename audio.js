/* ==========================================================================
   The Phrase Architect — Modern Studio Audio & Groove Engine (audio.js)
   Warm Neo-Soul / Contemporary R&B / WCS Production Engine (Zero Dependencies)
   - Analog Tape Warmth + Stereo Studio Room Reverb + Glue Compressor
   - 4-Eight Harmonic Chord Progressions (Hear Eight 1 -> 2 -> 3 -> 4!)
   - Layered Finger Snaps, Warm Rimshots, Brushed Snares, Pink-Noise Hats
   - Lush Electric Rhodes Keys, Deep Round Sub-Bass & Warm Marimba Cues
   ========================================================================== */

(() => {
  'use strict';

  class PhraseAudioEngine {
    constructor() {
      this.ctx = null;
      this.dryBus = null;
      this.reverbSend = null;
      this.reverbNode = null;
      this.saturator = null;
      this.masterEQ = null;
      this.compressor = null;
      this.masterGain = null;

      this.whiteNoiseBuffer = null;
      this.pinkNoiseBuffer = null;

      // Timing & Transport
      this.isPlaying = false;
      this.bpm = 92;
      this.totalBeats = 32;
      this.beatsPerRow = 8;
      this.groove = 'wcs-pocket';
      this.swing = true;
      this.bar4Lift = true;
      this.chimesEnabled = true;
      this.voiceEnabled = false;
      this.masterVolume = 0.85;
      this.isMuted = false;
      this.grooveVolume = 0.82;
      this.cueVolume = 0.82;

      // Scheduler internals (eighth-note resolution: 2 sub-steps per beat)
      this.lookaheadMs = 25;
      this.scheduleAheadSec = 0.13;
      this.timerId = null;
      this.nextSubStepTime = 0;
      this.currentSubStep = 0;
      this.phraseCount = 0;

      // Visual sync callbacks
      this.onBeatCallback = null;
      this.onSubStepCallback = null;
      this.visualTimers = new Set();

      // Track Lab (MP3 / local audio element sync)
      this.trackAudio = null;
      this.trackUrl = null;
      this.trackName = '';
      this.trackModeActive = false;
      this.trackOffsetSec = 0;
      this.trackRafId = null;
      this.trackHeartbeatId = null;
      this.lastTrackBeatIndex = -1;
      this.onTrackTimeCallback = null;
      this.onTrackEndedCallback = null;

      this.tapTimes = [];
    }

    // ------------------------------------------------------------------------
    // Studio Master Bus Initialization (Reverb + Warmth + EQ + Compressor)
    // ------------------------------------------------------------------------
    ensureContext() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.ctx) {
          this.ctx = new AudioCtx();
          this.buildNoiseBuffers();
          this.buildStudioBus();
        }
        if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      } catch {
        return null;
      }
    }

    buildStudioBus() {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Dry bus & stereo studio room reverb bus
      this.dryBus = ctx.createGain();
      this.dryBus.gain.setValueAtTime(0.95, now);

      this.reverbSend = ctx.createGain();
      this.reverbSend.gain.setValueAtTime(0.42, now);

      this.reverbNode = ctx.createConvolver();
      this.reverbNode.buffer = this.createRoomImpulse(1.15, 3.2);

      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.setValueAtTime(3400, now);

      // Gentle analog tape warmth (soft tanh curve)
      this.saturator = ctx.createWaveShaper();
      this.saturator.curve = this.makeWarmCurve(1.45);
      this.saturator.oversample = '2x';

      // Warm studio tilt EQ (subtle low warmth + silky top roll-off)
      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.setValueAtTime(140, now);
      lowShelf.gain.setValueAtTime(2.6, now);

      const highCut = ctx.createBiquadFilter();
      highCut.type = 'lowpass';
      highCut.frequency.setValueAtTime(11500, now);
      highCut.Q.setValueAtTime(0.5, now);

      // Glue compressor
      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-13, now);
      this.compressor.knee.setValueAtTime(22, now);
      this.compressor.ratio.setValueAtTime(3.2, now);
      this.compressor.attack.setValueAtTime(0.008, now);
      this.compressor.release.setValueAtTime(0.18, now);

      this.masterGain = ctx.createGain();
      this.applyMasterGain();

      // Routing
      this.dryBus.connect(this.saturator);
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(reverbFilter);
      reverbFilter.connect(this.saturator);

      this.saturator.connect(lowShelf);
      lowShelf.connect(highCut);
      highCut.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);
    }

    makeWarmCurve(drive = 1.4) {
      const n = 2048;
      const curve = new Float32Array(n);
      const norm = Math.tanh(drive);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(x * drive) / norm;
      }
      return curve;
    }

    createRoomImpulse(durationSec = 1.1, decay = 3.0) {
      const ctx = this.ctx;
      const rate = ctx.sampleRate;
      const len = Math.floor(rate * durationSec);
      const impulse = ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          // Smooth exponentially decaying warm room reflections
          const env = Math.pow(1 - t, decay) * (i < 420 ? i / 420 : 1);
          const n = Math.random() * 2 - 1;
          lp = lp * 0.72 + n * 0.28;
          data[i] = lp * env * 0.55;
        }
      }
      return impulse;
    }

    buildNoiseBuffers() {
      const ctx = this.ctx;
      const rate = ctx.sampleRate;
      const length = rate * 2;

      // White noise
      const wBuf = ctx.createBuffer(1, length, rate);
      const wData = wBuf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        wData[i] = Math.random() * 2 - 1;
      }
      this.whiteNoiseBuffer = wBuf;

      // Paul Kellet Pink Noise (silky, warm, zero digital fizz)
      const pBuf = ctx.createBuffer(1, length, rate);
      const pData = pBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      this.pinkNoiseBuffer = pBuf;
    }

    connectOutput(node, reverbAmount = 0) {
      if (!this.dryBus) return;
      node.connect(this.dryBus);
      if (reverbAmount > 0 && this.reverbSend) {
        const send = this.ctx.createGain();
        send.gain.setValueAtTime(reverbAmount, this.ctx.currentTime);
        node.connect(send);
        send.connect(this.reverbSend);
      }
    }

    applyMasterGain() {
      const effective = this.isMuted ? 0 : Math.max(0, Math.min(1, this.masterVolume));
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(effective * 1.18, now, 0.018);
      }
      if (this.trackAudio) {
        this.trackAudio.volume = Math.max(0, Math.min(1, effective * this.grooveVolume));
      }
    }

    unlock() {
      const ctx = this.ensureContext();
      if (!ctx) return Promise.resolve(null);
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        return ctx.resume().then(() => ctx).catch(() => ctx);
      }
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // ignore
      }
      return Promise.resolve(ctx);
    }

    setConfig(partial) {
      if (partial.bpm !== undefined) {
        this.bpm = Math.max(50, Math.min(180, Number(partial.bpm) || 92));
      }
      if (partial.totalBeats !== undefined) {
        this.totalBeats = Math.max(8, Number(partial.totalBeats) || 32);
        this.currentSubStep = this.currentSubStep % (this.totalBeats * 2);
      }
      if (partial.beatsPerRow !== undefined) {
        this.beatsPerRow = Math.max(3, Number(partial.beatsPerRow) || 8);
      }
      if (partial.groove !== undefined) this.groove = partial.groove;
      if (partial.swing !== undefined) this.swing = Boolean(partial.swing);
      if (partial.bar4Lift !== undefined) this.bar4Lift = Boolean(partial.bar4Lift);
      if (partial.chimesEnabled !== undefined) this.chimesEnabled = Boolean(partial.chimesEnabled);
      if (partial.voiceEnabled !== undefined) this.voiceEnabled = Boolean(partial.voiceEnabled);
      if (partial.masterVolume !== undefined) {
        this.masterVolume = Math.max(0, Math.min(1, Number(partial.masterVolume)));
        this.applyMasterGain();
      }
      if (partial.isMuted !== undefined) {
        this.isMuted = Boolean(partial.isMuted);
        this.applyMasterGain();
      }
      if (partial.grooveVolume !== undefined) {
        this.grooveVolume = Math.max(0, Math.min(1, Number(partial.grooveVolume)));
        this.applyMasterGain();
      }
      if (partial.cueVolume !== undefined) {
        this.cueVolume = Math.max(0, Math.min(1, Number(partial.cueVolume)));
      }
    }

    setMasterVolume(vol) {
      this.masterVolume = Math.max(0, Math.min(1, Number(vol)));
      if (this.masterVolume > 0 && this.isMuted) this.isMuted = false;
      this.applyMasterGain();
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      this.applyMasterGain();
    }

    // ------------------------------------------------------------------------
    // Tap Tempo
    // ------------------------------------------------------------------------
    registerTap() {
      const now = performance.now();
      if (this.tapTimes.length > 0 && now - this.tapTimes[this.tapTimes.length - 1] > 2200) {
        this.tapTimes = [];
      }
      this.tapTimes.push(now);
      if (this.tapTimes.length > 8) this.tapTimes.shift();
      if (this.tapTimes.length < 2) return null;

      let sum = 0;
      for (let i = 1; i < this.tapTimes.length; i++) {
        sum += this.tapTimes[i] - this.tapTimes[i - 1];
      }
      const estimated = Math.round(60000 / (sum / (this.tapTimes.length - 1)));
      if (estimated >= 50 && estimated <= 180) {
        this.bpm = estimated;
        return estimated;
      }
      return null;
    }

    // ------------------------------------------------------------------------
    // Transport
    // ------------------------------------------------------------------------
    start(startBeat1Based = 1) {
      this.stopVisualTimers();

      if (this.trackModeActive && this.trackAudio) {
        this.unlock();
        this.applyMasterGain();
        this.isPlaying = true;
        this.lastTrackBeatIndex = -1;
        this.trackAudio.play().catch(() => {});
        this.startTrackSyncLoop();
        return;
      }

      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }

      const startZero = Math.max(0, (startBeat1Based - 1) % this.totalBeats);
      this.currentSubStep = startZero * 2;
      this.phraseCount = 0;
      this.isPlaying = true;

      const beginLoop = () => {
        if (!this.isPlaying || !this.ctx) return;
        this.applyMasterGain();
        this.nextSubStepTime = this.ctx.currentTime + 0.04;
        this.scheduler();
        if (this.timerId) clearInterval(this.timerId);
        this.timerId = setInterval(() => this.scheduler(), this.lookaheadMs);
      };

      const ctx = this.ensureContext();
      if (ctx && ctx.state !== 'running') {
        ctx.resume().then(beginLoop).catch(beginLoop);
      } else {
        beginLoop();
      }
    }

    stop() {
      this.isPlaying = false;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      if (this.trackRafId) {
        cancelAnimationFrame(this.trackRafId);
        this.trackRafId = null;
      }
      if (this.trackHeartbeatId) {
        clearInterval(this.trackHeartbeatId);
        this.trackHeartbeatId = null;
      }
      if (this.trackAudio && !this.trackAudio.paused) {
        this.trackAudio.pause();
      }
      this.stopVisualTimers();
      this.cancelSpeech();
    }

    stopAndSuspendAll() {
      this.stop();
      if (this.masterGain && this.ctx) {
        try {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(0, now);
        } catch {
          // ignore
        }
      }
      if (this.ctx && this.ctx.state !== 'closed') {
        try {
          this.ctx.suspend().catch(() => {});
        } catch {
          // ignore
        }
      }
    }

    restart(keepPlaying = null) {
      const shouldPlay = keepPlaying !== null ? Boolean(keepPlaying) : this.isPlaying;
      this.stop();
      this.currentSubStep = 0;
      this.phraseCount = 0;
      this.lastTrackBeatIndex = -1;
      if (this.trackModeActive && this.trackAudio) {
        this.trackAudio.currentTime = 0;
      }
      if (shouldPlay) this.start(1);
    }

    stopVisualTimers() {
      this.visualTimers.forEach((id) => clearTimeout(id));
      this.visualTimers.clear();
    }

    snapToOne() {
      this.ensureContext();
      if (this.trackModeActive && this.trackAudio) {
        this.trackOffsetSec = this.trackAudio.currentTime;
        this.lastTrackBeatIndex = -1;
        return this.trackOffsetSec;
      }
      if (!this.isPlaying) {
        this.start(1);
        return 0;
      }
      this.stopVisualTimers();
      this.currentSubStep = 0;
      this.phraseCount += 1;
      if (this.ctx) {
        this.nextSubStepTime = this.ctx.currentTime + 0.025;
      }
      return 0;
    }

    nudge(deltaMs) {
      const deltaSec = deltaMs / 1000;
      if (this.trackModeActive && this.trackAudio) {
        this.trackOffsetSec = Math.max(0, this.trackOffsetSec + deltaSec);
        return this.trackOffsetSec;
      }
      if (this.isPlaying && this.ctx) {
        this.nextSubStepTime = Math.max(this.ctx.currentTime + 0.005, this.nextSubStepTime + deltaSec);
      }
      return deltaSec;
    }

    // ------------------------------------------------------------------------
    // Lookahead Scheduler
    // ------------------------------------------------------------------------
    scheduler() {
      if (!this.isPlaying || !this.ctx) return;

      if (this.nextSubStepTime < this.ctx.currentTime - 0.25) {
        this.nextSubStepTime = this.ctx.currentTime + 0.03;
      }

      while (this.nextSubStepTime < this.ctx.currentTime + this.scheduleAheadSec) {
        const subStep = this.currentSubStep;
        const beatIndex0 = Math.floor(subStep / 2);
        const isAnd = subStep % 2 === 1;
        const beat1 = beatIndex0 + 1;
        const when = this.nextSubStepTime;

        if (this.groove !== 'silent' && this.grooveVolume > 0.01 && !this.isMuted && this.masterVolume > 0.01) {
          this.scheduleGrooveSubStep(beat1, isAnd, when);
        }

        const delayMs = Math.max(0, (when - this.ctx.currentTime) * 1000);
        const phraseNum = this.phraseCount;
        const tId = setTimeout(() => {
          this.visualTimers.delete(tId);
          if (!this.isPlaying) return;
          if (!isAnd && typeof this.onBeatCallback === 'function') {
            this.onBeatCallback(beat1, phraseNum);
          }
          if (typeof this.onSubStepCallback === 'function') {
            this.onSubStepCallback(beat1, isAnd, phraseNum);
          }
        }, delayMs);
        this.visualTimers.add(tId);

        const beatDur = 60 / this.bpm;
        const useSwing = this.swing && this.groove !== 'latin-clave' && this.groove !== 'metronome';
        const stepDur = useSwing ? (isAnd ? beatDur * 0.37 : beatDur * 0.63) : beatDur * 0.5;
        this.nextSubStepTime += stepDur;

        this.currentSubStep += 1;
        if (this.currentSubStep >= this.totalBeats * 2) {
          this.currentSubStep = 0;
          this.phraseCount += 1;
        }
      }
    }

    // ------------------------------------------------------------------------
    // Musical Grooves with 4-Bar Neo-Soul / R&B / Blues Harmony
    // ------------------------------------------------------------------------
    scheduleGrooveSubStep(beat1, isAnd, time) {
      const beatInRow = ((beat1 - 1) % this.beatsPerRow) + 1;
      const rowIdx = Math.floor((beat1 - 1) / this.beatsPerRow) % 4;
      const isMajorOne = beat1 === 1 && !isAnd;
      const isRowOne = beatInRow === 1 && !isAnd;
      const beatsRemaining = this.totalBeats - beat1;
      const inFinalLift = this.bar4Lift && beatsRemaining < 4;
      const vol = this.grooveVolume;
      const beatDur = 60 / this.bpm;

      // Subtle human velocity variation so hats/shakers breathe organically
      const human = 0.92 + Math.random() * 0.16;

      // 1) Clean Studio Metronome (Warm Marimba + Rhodes Harmonic)
      if (this.groove === 'metronome') {
        if (isAnd) return;
        if (isMajorOne) {
          this.playWarmMarimba(587.33, time, 0.52 * vol, 0.28);
          this.playRhodesChord(time, 0.26 * vol, beatDur * 1.4, [293.66, 440, 523.25]);
        } else if (isRowOne) {
          this.playWarmMarimba(440, time, 0.44 * vol, 0.22);
        } else {
          this.playWarmMarimba(329.63, time, 0.26 * vol, 0.15);
        }
        if (inFinalLift && beatsRemaining === 0) {
          this.playWarmMarimba(493.88, time + beatDur * 0.5, 0.22 * vol, 0.14);
        }
        return;
      }

      // 2) WCS Pocket (Swung Neo-Soul / Groove: Dm9 -> G13 -> Cmaj9 -> A7alt)
      if (this.groove === 'wcs-pocket') {
        const chords = [
          [293.66, 349.23, 440.00, 523.25, 659.25], // Eight 1: Dm9
          [246.94, 329.63, 349.23, 440.00, 587.33], // Eight 2: G13
          [261.63, 329.63, 392.00, 493.88, 587.33], // Eight 3: Cmaj9
          [220.00, 277.18, 329.63, 392.00, 493.88]  // Eight 4: A9 turnaround
        ];
        const bassRoots = [73.42, 98.00, 65.41, 110.00]; // D2, G2, C2, A2
        const bassFifths = [110.00, 146.83, 98.00, 82.41];

        if (!isAnd) {
          if (isMajorOne) {
            this.playRhodesChord(time, 0.46 * vol, beatDur * 3.4, chords[0], true);
          } else if (isRowOne) {
            this.playRhodesChord(time, 0.34 * vol, beatDur * 2.8, chords[rowIdx], false);
          } else if (beatInRow === 5) {
            // Soft mid-eight Rhodes comping chord
            this.playRhodesChord(time, 0.20 * vol, beatDur * 1.6, chords[rowIdx].slice(0, 4), false);
          }

          if (beatInRow === 1 || beatInRow === 5 || (this.beatsPerRow === 6 && beatInRow === 4)) {
            this.playWarmKick(time, (isMajorOne ? 0.92 : 0.80) * vol);
            this.playWarmBass(beatInRow === 1 ? bassRoots[rowIdx] : bassFifths[rowIdx], time, 0.56 * vol, beatDur * 1.35);
          }

          // Modern warm rimshot + organic finger snap on 2, 4, 6, 8
          if (beatInRow % 2 === 0) {
            this.playModernSnapSnare(time, 0.52 * vol, beatInRow === 4 || beatInRow === 8);
          }

          // Silky shaker/hat pulse
          this.playSilkyHat(time, (beatInRow % 2 === 0 ? 0.24 : 0.16) * vol * human, false);
        } else {
          // Swung off-beat hat skip
          if (beatInRow % 2 === 0) {
            this.playSilkyHat(time, 0.19 * vol * human, false);
          }
          // Warm ghost kick bounce on & of 3 and & of 7
          if (beatInRow === 3 || beatInRow === 7) {
            this.playWarmKick(time, 0.44 * vol, true);
          }
          // Passing bass pickup on & of 4
          if (beatInRow === 4) {
            this.playWarmBass(bassRoots[rowIdx] * 1.122, time, 0.32 * vol, beatDur * 0.45);
          }
        }
        if (inFinalLift) this.playStudioLift(beatsRemaining, isAnd, time, vol, beatDur);
        return;
      }

      // 3) WCS Straight Groove (Modern Contemporary R&B / Pop: Fm9 -> DbMaj9 -> AbMaj9 -> Eb9)
      if (this.groove === 'wcs-straight') {
        const chords = [
          [261.63, 311.13, 392.00, 415.30, 523.25], // Eight 1: Fm9
          [277.18, 311.13, 349.23, 415.30, 523.25], // Eight 2: DbMaj9
          [246.94, 311.13, 392.00, 415.30, 466.16], // Eight 3: AbMaj9
          [233.08, 293.66, 349.23, 415.30, 466.16]  // Eight 4: Eb9sus turnaround
        ];
        const bassRoots = [87.31, 69.30, 103.83, 77.78]; // F2, Db2, Ab2, Eb2
        const bassPass = [103.83, 87.31, 92.50, 82.41];

        if (!isAnd) {
          if (isMajorOne) {
            this.playRhodesChord(time, 0.48 * vol, beatDur * 3.6, chords[0], true);
          } else if (isRowOne) {
            this.playRhodesChord(time, 0.36 * vol, beatDur * 3.0, chords[rowIdx], false);
          } else if (beatInRow === 6) {
            // Subtle contemporary R&B pad stab on beat 6
            this.playRhodesChord(time, 0.18 * vol, beatDur * 1.4, chords[rowIdx].slice(0, 4), false);
          }

          if (beatInRow === 1 || beatInRow === 5 || (this.beatsPerRow === 6 && beatInRow === 4)) {
            this.playWarmKick(time, (isMajorOne ? 0.96 : 0.84) * vol);
            this.playWarmBass(bassRoots[rowIdx], time, 0.60 * vol, beatDur * 1.5);
          }

          // Tight modern R&B snare + double finger-snap on 2, 4, 6, 8
          if (beatInRow % 2 === 0) {
            this.playModernSnapSnare(time, 0.56 * vol, true);
          }

          // Smooth straight-8th closed hi-hat
          this.playSilkyHat(time, (beatInRow % 2 === 1 ? 0.22 : 0.15) * vol * human, false);
        } else {
          // Even straight-8th off-beat hi-hat on every '&'
          this.playSilkyHat(time, (beatInRow % 2 === 0 ? 0.18 : 0.12) * vol * human, false);
          // Contemporary R&B syncopated kick + bass pickup on & of 3 and & of 6
          if (beatInRow === 3) {
            this.playWarmKick(time, 0.64 * vol);
            this.playWarmBass(bassPass[rowIdx], time, 0.44 * vol, beatDur * 0.7);
          } else if (beatInRow === 6) {
            this.playWarmKick(time, 0.46 * vol, true);
          }
        }
        if (inFinalLift) this.playStudioLift(beatsRemaining, isAnd, time, vol, beatDur);
        return;
      }

      // 4) Slow Blues / Lyrical (Lush Warm G9 -> C9 -> G9 -> D9#5)
      if (this.groove === 'slow-blues') {
        const chords = [
          [246.94, 293.66, 349.23, 440.00], // G9
          [233.08, 293.66, 329.63, 392.00], // C9
          [246.94, 293.66, 349.23, 440.00], // G9
          [261.63, 311.13, 369.99, 440.00]  // D7#5 blues turnaround
        ];
        const bassRoots = [98.00, 65.41, 98.00, 73.42]; // G2, C2, G2, D2

        if (!isAnd) {
          if (isMajorOne) {
            this.playRhodesChord(time, 0.48 * vol, beatDur * 4.2, chords[0], true);
          } else if (isRowOne) {
            this.playRhodesChord(time, 0.34 * vol, beatDur * 3.6, chords[rowIdx], false);
          }
          if (beatInRow === 1 || beatInRow === 5 || (this.beatsPerRow === 6 && beatInRow === 4)) {
            this.playWarmKick(time, 0.84 * vol);
            this.playWarmBass(bassRoots[rowIdx], time, 0.56 * vol, beatDur * 1.9);
          }
          if (beatInRow % 2 === 0) {
            this.playBrushedSnare(time, 0.48 * vol);
          }
          this.playSilkyHat(time, 0.14 * vol * human, false);
        } else {
          this.playSilkyHat(time, 0.12 * vol * human, false);
          if (beatInRow === 4 || beatInRow === 8) {
            this.playWarmKick(time, 0.36 * vol, true);
          }
        }
        if (inFinalLift) this.playStudioLift(beatsRemaining, isAnd, time, vol * 0.85, beatDur);
        return;
      }

      // 5) Upbeat Pop / Hustle (Warm Deep House / Nu-Disco: Am9 -> Fmaj7 -> Cmaj9 -> G6)
      if (this.groove === 'upbeat-pop') {
        const chords = [
          [261.63, 329.63, 392.00, 493.88], // Am9
          [220.00, 261.63, 329.63, 349.23], // Fmaj7
          [261.63, 329.63, 392.00, 587.33], // Cmaj9
          [246.94, 293.66, 329.63, 392.00]  // G6
        ];
        const bassRoots = [110.00, 87.31, 65.41, 98.00];

        if (!isAnd) {
          if (isMajorOne) {
            this.playRhodesChord(time, 0.44 * vol, beatDur * 2.4, chords[0], true);
          } else if (isRowOne || beatInRow === 5) {
            this.playRhodesChord(time, 0.28 * vol, beatDur * 1.8, chords[rowIdx], false);
          }
          // Warm punchy four-on-the-floor kick
          this.playWarmKick(time, (isRowOne ? 0.90 : 0.76) * vol);
          if (beatInRow === 1 || beatInRow === 5) {
            this.playWarmBass(bassRoots[rowIdx], time, 0.50 * vol, beatDur * 0.9);
          }
          if (beatInRow % 2 === 0) {
            this.playModernSnapSnare(time, 0.54 * vol, true);
          }
          this.playSilkyHat(time, 0.14 * vol * human, false);
        } else {
          // Classic off-beat silky open hat & octave bass bounce
          this.playSilkyHat(time, 0.24 * vol * human, true);
          if (beatInRow % 2 === 0) {
            this.playWarmBass(bassRoots[rowIdx] * 2, time, 0.28 * vol, beatDur * 0.35);
          }
        }
        if (inFinalLift) this.playStudioLift(beatsRemaining, isAnd, time, vol, beatDur);
        return;
      }

      // 6) Latin / Rhythm Clave (Warm Acoustic Conga + Wooden Clave + Soft Montuno)
      if (this.groove === 'latin-clave') {
        const chords = [
          [220.00, 261.63, 329.63, 392.00], // Am7
          [293.66, 349.23, 440.00, 523.25], // Dm7
          [246.94, 293.66, 349.23, 440.00], // G9
          [261.63, 329.63, 392.00, 493.88]  // Cmaj7
        ];
        const claveHit =
          (!isAnd && (beatInRow === 1 || beatInRow === 4 || beatInRow === 6 || beatInRow === 7)) ||
          (isAnd && beatInRow === 2);

        if (claveHit) {
          this.playWarmClave(time, (isMajorOne ? 0.52 : 0.40) * vol);
        }
        if (!isAnd) {
          if (isMajorOne) {
            this.playRhodesChord(time, 0.36 * vol, beatDur * 2.2, chords[0], true);
          } else if (isRowOne) {
            this.playRhodesChord(time, 0.24 * vol, beatDur * 1.8, chords[rowIdx], false);
          }
          // Warm acoustic conga tumbao (slap on 2 & 6, open tones on 4 & 8)
          if (beatInRow === 4 || beatInRow === 8) {
            this.playWarmConga(185, 148, time, 0.62 * vol);
          } else if (beatInRow === 1 || beatInRow === 5) {
            this.playWarmConga(135, 108, time, 0.44 * vol);
          } else if (beatInRow === 2 || beatInRow === 6) {
            this.playWarmConga(290, 215, time, 0.34 * vol);
          }
          this.playSilkyShaker(time, 0.16 * vol * human);
        } else {
          this.playSilkyShaker(time, 0.11 * vol * human);
        }
        if (inFinalLift) this.playStudioLift(beatsRemaining, isAnd, time, vol * 0.85, beatDur);
      }
    }

    // Smooth modern studio turnaround riser on the final 4 beats before Major 1
    playStudioLift(beatsRemaining, isAnd, time, vol, beatDur) {
      const progress = (4 - beatsRemaining) / 4; // 0.25 .. 1.0
      if (!isAnd) {
        this.playSilkyShaker(time, 0.18 * progress * vol);
      }
      // Subtle airy pink-noise swell on beat 31 -> 32
      if (!isAnd && beatsRemaining === 1) {
        this.playWarmSwell(time, 0.22 * vol, beatDur * 1.85);
      }
      // Tasteful soft pickup snap/rim right on & of 32 leading into Major 1
      if (isAnd && beatsRemaining === 0) {
        this.playModernSnapSnare(time, 0.38 * vol, false);
      }
    }

    // ------------------------------------------------------------------------
    // Warm Modern Studio Instruments
    // ------------------------------------------------------------------------

    // Deep Neo-Soul / R&B Kick (Warm sub sine + soft wooden beater thump)
    playWarmKick(time, gainPeak, isGhost = false) {
      if (!this.ctx) return;
      const ctx = this.ctx;

      // Sub body
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isGhost ? 105 : 132, time);
      osc.frequency.exponentialRampToValueAtTime(isGhost ? 48 : 44, time + 0.085);

      const dur = isGhost ? 0.15 : 0.28;
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(gainPeak, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(gain);
      this.connectOutput(gain, 0.02);
      osc.start(time);
      osc.stop(time + dur + 0.02);

      // Soft warm beater transient (helps laptop/phone speakers feel the punch without buzz)
      if (!isGhost && this.pinkNoiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.pinkNoiseBuffer;
        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(420, time);
        const tGain = ctx.createGain();
        tGain.gain.setValueAtTime(gainPeak * 0.42, time);
        tGain.gain.exponentialRampToValueAtTime(0.001, time + 0.028);
        src.connect(filt);
        filt.connect(tGain);
        this.connectOutput(tGain, 0);
        src.start(time);
        src.stop(time + 0.035);
      }
    }

    // Modern Warm Rimshot + Organic Double Finger-Snap
    playModernSnapSnare(time, gainPeak, withSnap = true) {
      if (!this.ctx || !this.pinkNoiseBuffer) return;
      const ctx = this.ctx;

      // 1. Warm muffled snare / woody rim body
      const body = ctx.createOscillator();
      const bGain = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(210, time);
      body.frequency.exponentialRampToValueAtTime(145, time + 0.045);
      bGain.gain.setValueAtTime(gainPeak * 0.55, time);
      bGain.gain.exponentialRampToValueAtTime(0.001, time + 0.085);
      body.connect(bGain);
      this.connectOutput(bGain, 0.16);
      body.start(time);
      body.stop(time + 0.095);

      // 2. Soft filtered snare wire hush (pink noise, warm bandpass)
      const snareNoise = ctx.createBufferSource();
      snareNoise.buffer = this.pinkNoiseBuffer;
      const sFilt = ctx.createBiquadFilter();
      sFilt.type = 'bandpass';
      sFilt.frequency.setValueAtTime(1950, time);
      sFilt.Q.setValueAtTime(0.85, time);
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(gainPeak * 0.65, time);
      sGain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      snareNoise.connect(sFilt);
      sFilt.connect(sGain);
      this.connectOutput(sGain, 0.22);
      snareNoise.start(time);
      snareNoise.stop(time + 0.15);

      // 3. Organic studio finger-snap layer (2 micro-transients 11ms apart)
      if (withSnap) {
        [0, 0.011].forEach((offset, i) => {
          const snap = ctx.createBufferSource();
          snap.buffer = this.pinkNoiseBuffer;
          const f = ctx.createBiquadFilter();
          f.type = 'bandpass';
          f.frequency.setValueAtTime(i === 0 ? 2350 : 2850, time + offset);
          f.Q.setValueAtTime(2.6, time + offset);
          const g = ctx.createGain();
          g.gain.setValueAtTime(gainPeak * (i === 0 ? 0.55 : 0.72), time + offset);
          g.gain.exponentialRampToValueAtTime(0.001, time + offset + 0.048);
          snap.connect(f);
          f.connect(g);
          this.connectOutput(g, 0.28);
          snap.start(time + offset);
          snap.stop(time + offset + 0.055);
        });
      }
    }

    // Velvety Blues Brushed Snare
    playBrushedSnare(time, gainPeak) {
      if (!this.ctx || !this.pinkNoiseBuffer) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(2200, time);
      f.Q.setValueAtTime(0.7, time);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(gainPeak * 0.72, time + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
      src.connect(f);
      f.connect(g);
      this.connectOutput(g, 0.26);
      src.start(time);
      src.stop(time + 0.26);
    }

    // Silky Analog Hi-Hat (Warm pink-noise sculpted, zero harsh white fizz)
    playSilkyHat(time, gainPeak, open = false) {
      if (!this.ctx || !this.pinkNoiseBuffer) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(open ? 5200 : 6200, time);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(10200, time);

      const g = ctx.createGain();
      const dur = open ? 0.19 : 0.048;
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(gainPeak, time + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);

      src.connect(hp);
      hp.connect(lp);
      lp.connect(g);
      this.connectOutput(g, open ? 0.18 : 0.06);
      src.start(time);
      src.stop(time + dur + 0.015);
    }

    // Soft Acoustic Shaker
    playSilkyShaker(time, gainPeak) {
      if (!this.ctx || !this.pinkNoiseBuffer) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(5800, time);
      bp.Q.setValueAtTime(1.4, time);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(gainPeak, time + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.075);
      src.connect(bp);
      bp.connect(g);
      this.connectOutput(g, 0.12);
      src.start(time);
      src.stop(time + 0.085);
    }

    // Warm Wooden Acoustic Clave
    playWarmClave(time, gainPeak) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1680, time);
      osc.frequency.exponentialRampToValueAtTime(1520, time + 0.025);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1620, time);
      filter.Q.setValueAtTime(3.2, time);

      g.gain.setValueAtTime(gainPeak, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.048);

      osc.connect(filter);
      filter.connect(g);
      this.connectOutput(g, 0.22);
      osc.start(time);
      osc.stop(time + 0.055);
    }

    // Warm Acoustic Conga Skin Tone
    playWarmConga(startFreq, endFreq, time, gainPeak) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, time);
      osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.07);

      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(gainPeak, time + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

      osc.connect(g);
      this.connectOutput(g, 0.16);
      osc.start(time);
      osc.stop(time + 0.24);
    }

    // Round Studio Fingered / Moog Sub-Bass (Zero buzz!)
    playWarmBass(freq, time, gainPeak, duration = 0.5) {
      if (!this.ctx) return;
      const ctx = this.ctx;

      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, time);

      const over = ctx.createOscillator();
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 2, time);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.24, time);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, time);
      lp.frequency.exponentialRampToValueAtTime(160, time + duration);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(gainPeak, time + 0.016);
      env.gain.exponentialRampToValueAtTime(0.001, time + duration);

      sub.connect(lp);
      over.connect(overGain);
      overGain.connect(lp);
      lp.connect(env);
      this.connectOutput(env, 0.04);

      sub.start(time);
      over.start(time);
      sub.stop(time + duration + 0.03);
      over.stop(time + duration + 0.03);
    }

    // Lush Modern Neo-Soul Electric Rhodes Piano Chord
    playRhodesChord(time, gainPeak, duration = 1.4, freqs = [261.63, 329.63, 392, 493.88], strum = false) {
      if (!this.ctx) return;
      const ctx = this.ctx;

      const chordBus = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2100, time);
      lp.frequency.exponentialRampToValueAtTime(540, time + duration);

      chordBus.connect(lp);
      this.connectOutput(lp, 0.42);

      const perNote = gainPeak / Math.max(2.6, freqs.length * 0.72);

      freqs.forEach((f, idx) => {
        const noteStart = time + (strum ? idx * 0.018 : idx * 0.006);

        // Warm Rhodes fundamental
        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(f, noteStart);

        // Subtle warm chorus detune pair
        const osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(f * 1.0032, noteStart);

        // Soft Rhodes bell-tine attack partial (decays quickly)
        const tine = ctx.createOscillator();
        tine.type = 'sine';
        tine.frequency.setValueAtTime(f * 3, noteStart);
        const tineGain = ctx.createGain();
        tineGain.gain.setValueAtTime(0.0005, noteStart);
        tineGain.gain.linearRampToValueAtTime(perNote * 0.22, noteStart + 0.008);
        tineGain.gain.exponentialRampToValueAtTime(0.0005, noteStart + 0.16);

        const noteEnv = ctx.createGain();
        noteEnv.gain.setValueAtTime(0.0008, noteStart);
        noteEnv.gain.linearRampToValueAtTime(perNote, noteStart + 0.018);
        noteEnv.gain.exponentialRampToValueAtTime(0.0008, noteStart + duration);

        osc1.connect(noteEnv);
        osc2.connect(noteEnv);
        tine.connect(tineGain);
        tineGain.connect(chordBus);
        noteEnv.connect(chordBus);

        osc1.start(noteStart);
        osc2.start(noteStart);
        tine.start(noteStart);
        osc1.stop(noteStart + duration + 0.05);
        osc2.stop(noteStart + duration + 0.05);
        tine.stop(noteStart + 0.2);
      });
    }

    // Warm Wooden Marimba / Kalimba Tone (for Metronome & Musical Cues)
    playWarmMarimba(freq, time, gainPeak, duration = 0.26) {
      if (!this.ctx) return;
      const ctx = this.ctx;

      const body = ctx.createOscillator();
      body.type = 'sine';
      body.frequency.setValueAtTime(freq, time);

      // Woody 4th harmonic mallet click
      const mallet = ctx.createOscillator();
      mallet.type = 'sine';
      mallet.frequency.setValueAtTime(freq * 4, time);
      const mGain = ctx.createGain();
      mGain.gain.setValueAtTime(gainPeak * 0.18, time);
      mGain.gain.exponentialRampToValueAtTime(0.0008, time + 0.025);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(gainPeak, time + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0008, time + duration);

      body.connect(env);
      mallet.connect(mGain);
      mGain.connect(env);
      this.connectOutput(env, 0.28);

      body.start(time);
      mallet.start(time);
      body.stop(time + duration + 0.02);
      mallet.stop(time + 0.035);
    }

    // Airy Filtered Swell (for Bar 4 Lift & Suspend cues)
    playWarmSwell(time, gainPeak, duration = 0.8) {
      if (!this.ctx || !this.pinkNoiseBuffer) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, time);
      bp.frequency.exponentialRampToValueAtTime(2400, time + duration);
      bp.Q.setValueAtTime(1.5, time);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(gainPeak, time + duration * 0.85);
      g.gain.exponentialRampToValueAtTime(0.001, time + duration);

      src.connect(bp);
      bp.connect(g);
      this.connectOutput(g, 0.45);
      src.start(time);
      src.stop(time + duration + 0.05);
    }

    // ------------------------------------------------------------------------
    // Musical Event Cues & Gentle Lookahead Tap (Warm Studio Palette)
    // ------------------------------------------------------------------------
    playLookaheadCue() {
      if (!this.chimesEnabled || this.cueVolume <= 0.01 || this.isMuted || this.masterVolume <= 0.01) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const v = this.cueVolume * 0.34;
      // Gentle warm marimba rising fourth
      this.playWarmMarimba(440, now, v, 0.18);
      this.playWarmMarimba(587.33, now + 0.09, v * 0.9, 0.24);
    }

    playEventSound(soundType = 'hit') {
      if (!this.chimesEnabled || this.cueVolume <= 0.01 || this.isMuted || this.masterVolume <= 0.01) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const v = this.cueVolume * 0.46;

      switch (soundType) {
        case 'hit':
          this.playModernSnapSnare(now, v * 0.85, true);
          this.playWarmMarimba(523.25, now, v * 0.65, 0.22);
          break;
        case 'freeze':
          this.playRhodesChord(now, v * 0.85, 0.95, [392, 493.88, 587.33, 739.99], true);
          break;
        case 'melt':
          this.playRhodesChord(now, v * 0.85, 1.15, [220, 293.66, 329.63, 440], true);
          break;
        case 'burst':
          this.playWarmMarimba(523.25, now, v * 0.6, 0.14);
          this.playWarmMarimba(659.25, now + 0.07, v * 0.65, 0.14);
          this.playWarmMarimba(783.99, now + 0.14, v * 0.7, 0.22);
          break;
        case 'suspend':
          this.playWarmSwell(now, v * 0.55, 0.55);
          this.playRhodesChord(now, v * 0.72, 1.1, [293.66, 392, 440, 587.33], true);
          break;
        case 'partner':
          this.playWarmMarimba(392, now, v * 0.68, 0.28);
          this.playWarmMarimba(587.33, now + 0.1, v * 0.68, 0.36);
          break;
        // Elemental Deck Crossover warm acoustic signatures
        case 'earth':
          this.playWarmBass(110, now, v * 0.85, 1.1);
          this.playWarmMarimba(196, now, v * 0.6, 0.75);
          break;
        case 'water':
          this.playRhodesChord(now, v * 0.78, 1.15, [293.66, 349.23, 440, 523.25], true);
          break;
        case 'fire':
          this.playModernSnapSnare(now, v * 0.8, true);
          this.playWarmMarimba(659.25, now + 0.04, v * 0.72, 0.24);
          break;
        case 'air':
          this.playRhodesChord(now, v * 0.65, 1.1, [523.25, 659.25, 783.99, 987.77], true);
          break;
        case 'aether':
          this.playRhodesChord(now, v * 0.7, 1.35, [261.63, 392, 493.88, 659.25], true);
          break;
        default:
          this.playWarmMarimba(523.25, now, v * 0.65, 0.26);
      }
    }

    // ------------------------------------------------------------------------
    // Voice Callouts (Web Speech API)
    // ------------------------------------------------------------------------
    speak(text) {
      if (!this.voiceEnabled || !text || this.isMuted || this.masterVolume <= 0.01) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 1.12;
        utter.pitch = 1.0;
        utter.volume = Math.max(0.2, Math.min(1, this.cueVolume * this.masterVolume));
        window.speechSynthesis.speak(utter);
      } catch {
        // Speech API unavailable
      }
    }

    cancelSpeech() {
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    // ------------------------------------------------------------------------
    // Track Lab — Local MP3 / Preset Track Sync
    // ------------------------------------------------------------------------
    loadTrack(url, name = 'Custom Track', bpm = null, offsetSec = 0) {
      if (this.trackAudio) {
        this.trackAudio.pause();
        this.trackAudio.src = '';
      }
      const audio = new Audio();
      audio.src = url;
      audio.preload = 'auto';
      audio.crossOrigin = 'anonymous';
      audio.volume = this.isMuted ? 0 : Math.max(0, Math.min(1, this.masterVolume * this.grooveVolume));

      audio.addEventListener('ended', () => {
        this.isPlaying = false;
        if (this.trackRafId) {
          cancelAnimationFrame(this.trackRafId);
          this.trackRafId = null;
        }
        if (typeof this.onTrackEndedCallback === 'function') {
          this.onTrackEndedCallback();
        }
      });

      this.trackAudio = audio;
      this.trackUrl = url;
      this.trackName = name;
      this.trackOffsetSec = Number(offsetSec) || 0;
      if (bpm) this.setConfig({ bpm });
      return audio;
    }

    unloadTrack() {
      if (this.trackAudio) {
        this.trackAudio.pause();
        this.trackAudio.src = '';
      }
      this.trackAudio = null;
      this.trackUrl = null;
      this.trackName = '';
      this.trackModeActive = false;
    }

    setTrackModeActive(active) {
      const wasPlaying = this.isPlaying;
      if (wasPlaying) this.stop();
      this.trackModeActive = Boolean(active && this.trackAudio);
    }

    setTrackVolume(vol) {
      this.grooveVolume = Math.max(0, Math.min(1, Number(vol)));
      this.applyMasterGain();
    }

    seekTrack(sec) {
      if (!this.trackAudio) return;
      this.trackAudio.currentTime = Math.max(0, sec);
      this.lastTrackBeatIndex = -1;
    }

    getTrackCurrentTime() {
      return this.trackAudio ? this.trackAudio.currentTime : 0;
    }

    getTrackDuration() {
      return this.trackAudio && Number.isFinite(this.trackAudio.duration) ? this.trackAudio.duration : 0;
    }

    startTrackSyncLoop() {
      const processTick = () => {
        if (!this.isPlaying || !this.trackModeActive || !this.trackAudio) return;
        const t = this.trackAudio.currentTime;
        const dur = this.getTrackDuration();
        const beatDur = 60 / this.bpm;
        const elapsedFromOne = t - this.trackOffsetSec;

        if (typeof this.onTrackTimeCallback === 'function') {
          this.onTrackTimeCallback(t, dur);
        }

        if (elapsedFromOne >= 0) {
          const absBeat = Math.floor(elapsedFromOne / beatDur);
          if (absBeat !== this.lastTrackBeatIndex) {
            this.lastTrackBeatIndex = absBeat;
            const phraseNum = Math.floor(absBeat / this.totalBeats);
            const beat1 = (absBeat % this.totalBeats) + 1;
            if (typeof this.onBeatCallback === 'function') {
              this.onBeatCallback(beat1, phraseNum, absBeat);
            }
          }
        }
      };

      const rafTick = () => {
        if (!this.isPlaying || !this.trackModeActive || !this.trackAudio) return;
        processTick();
        this.trackRafId = requestAnimationFrame(rafTick);
      };

      if (this.trackHeartbeatId) clearInterval(this.trackHeartbeatId);
      this.trackHeartbeatId = setInterval(processTick, 180);
      this.trackRafId = requestAnimationFrame(rafTick);
    }
  }

  window.PhraseAudio = new PhraseAudioEngine();
})();
