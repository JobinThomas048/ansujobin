/* =====================================================================
   WEDDING SOUNDTRACK ENGINE (Web Audio API + Cathedral Reverb)
   Two warm, original sacred instrumental pieces inspired by classic
   Christian wedding harmonies:
     1. "Canon of Grace"  (D Major · Piano, Harp & Cathedral Strings)
     2. "Sacred Vows"     (G Major · Serene Hymn Pad, Harp & Chimes)
   Also supports previewing a user's own local MP3 file.
   ===================================================================== */

(function () {
  "use strict";

  const NOTE_FREQ = {
    A2: 110.0, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, E3: 164.81, Fs3: 185.0, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5, Cs6: 1108.73, D6: 1174.66
  };

  /* Track 1: Canon of Grace (D Major, Pachelbel-inspired progression) */
  const CANON_TRACK = {
    id: "canon",
    title: "Canon of Grace",
    beatSec: 0.92, // ~65 BPM tender wedding processional tempo
    chords: [
      { bass: "D3", pad: ["D3", "Fs3", "A3", "D4"], arp: ["D4", "A4", "D5", "Fs5", "A5", "Fs5", "D5", "A4"] },
      { bass: "A2", pad: ["A3", "Cs4", "E4"],       arp: ["A3", "E4", "A4", "Cs5", "E5", "Cs5", "A4", "E4"] },
      { bass: "B2", pad: ["B3", "D4", "Fs4"],       arp: ["B3", "Fs4", "B4", "D5", "Fs5", "D5", "B4", "Fs4"] },
      { bass: "Fs3", pad: ["Fs3", "A3", "Cs4"],     arp: ["Fs3", "Cs4", "Fs4", "A4", "Cs5", "A4", "Fs4", "Cs4"] },
      { bass: "G3", pad: ["G3", "B3", "D4"],        arp: ["G3", "D4", "G4", "B4", "D5", "B4", "G4", "D4"] },
      { bass: "D3", pad: ["D3", "Fs3", "A3", "D4"], arp: ["D4", "A4", "D5", "Fs5", "D5", "A4", "Fs4", "A4"] },
      { bass: "G3", pad: ["G3", "B3", "D4"],        arp: ["G3", "D4", "G4", "B4", "D5", "E5", "D5", "B4"] },
      { bass: "A2", pad: ["A3", "Cs4", "E4", "A4"], arp: ["A3", "E4", "A4", "Cs5", "E5", "Cs5", "A4", "E4"] }
    ],
    melodyPasses: [
      // Pass 1: Long serene cantabile lines
      [
        [["Fs5", 0, 3.8]],
        [["E5", 0, 3.8]],
        [["D5", 0, 3.8]],
        [["Cs5", 0, 3.8]],
        [["B4", 0, 3.8]],
        [["A4", 0, 3.8]],
        [["B4", 0, 3.8]],
        [["Cs5", 0, 3.8]]
      ],
      // Pass 2: Lyrical rising theme
      [
        [["A5", 0, 1.9], ["Fs5", 2, 1.8]],
        [["E5", 0, 1.9], ["A5", 2, 1.8]],
        [["Fs5", 0, 1.9], ["D5", 2, 1.8]],
        [["Cs5", 0, 1.9], ["E5", 2, 1.8]],
        [["D5", 0, 1.9], ["G5", 2, 1.8]],
        [["Fs5", 0, 1.9], ["A5", 2, 1.8]],
        [["G5", 0, 1.9], ["B5", 2, 1.8]],
        [["A5", 0, 1.8], ["G5", 2, 0.9], ["E5", 3, 0.9]]
      ],
      // Pass 3: Delicate expressive variation
      [
        [["D6", 0, 1.4], ["Cs6", 1.5, 0.5], ["B5", 2, 0.9], ["A5", 3, 0.9]],
        [["A5", 0, 1.4], ["G5", 1.5, 0.5], ["Fs5", 2, 0.9], ["E5", 3, 0.9]],
        [["Fs5", 0, 1.9], ["D5", 2, 1.0], ["Fs5", 3, 0.8]],
        [["E5", 0, 1.4], ["Fs5", 1.5, 0.5], ["E5", 2, 1.8]],
        [["D5", 0, 1.0], ["G5", 1, 1.0], ["Fs5", 2, 1.0], ["E5", 3, 0.9]],
        [["D5", 0, 1.8], ["A4", 2, 1.0], ["D5", 3, 0.9]],
        [["B4", 0, 1.0], ["D5", 1, 1.0], ["G5", 2, 1.8]],
        [["Fs5", 0, 1.5], ["E5", 1.5, 1.0], ["D5", 2.5, 1.3]]
      ]
    ]
  };

  /* Track 2: Sacred Vows (G Major, warm sanctuary hymn meditation) */
  const HYMN_TRACK = {
    id: "hymn",
    title: "Sacred Vows",
    beatSec: 1.04,
    chords: [
      { bass: "G3", pad: ["G3", "B3", "D4"],     arp: ["G4", "B4", "D5", "G5", "D5", "B4", "G4", "B4"] },
      { bass: "E3", pad: ["E3", "G3", "B3"],     arp: ["E4", "G4", "B4", "E5", "B4", "G4", "E4", "G4"] },
      { bass: "C3", pad: ["C3", "E3", "G3"],     arp: ["C4", "G4", "C5", "E5", "C5", "G4", "E4", "G4"] },
      { bass: "D3", pad: ["D3", "Fs3", "A3"],    arp: ["D4", "A4", "D5", "Fs5", "D5", "A4", "Fs4", "A4"] },
      { bass: "B2", pad: ["B3", "D4", "Fs4"],    arp: ["B3", "Fs4", "B4", "D5", "B4", "Fs4", "D4", "Fs4"] },
      { bass: "E3", pad: ["E3", "G3", "B3"],     arp: ["E4", "B4", "E5", "G5", "E5", "B4", "G4", "B4"] },
      { bass: "A2", pad: ["A3", "C4", "E4"],     arp: ["A3", "E4", "A4", "C5", "E5", "C5", "A4", "E4"] },
      { bass: "D3", pad: ["D3", "Fs3", "A3"],    arp: ["D4", "A4", "D5", "Fs5", "A5", "Fs5", "D5", "A4"] }
    ],
    melodyPasses: [
      [
        [["B4", 0, 2.0], ["D5", 2, 1.8]],
        [["G5", 0, 2.5], ["Fs5", 2.5, 1.2]],
        [["E5", 0, 2.0], ["C5", 2, 1.8]],
        [["D5", 0, 3.6]],
        [["D5", 0, 1.9], ["Fs5", 2, 1.8]],
        [["G5", 0, 2.0], ["B5", 2, 1.8]],
        [["A5", 0, 2.0], ["E5", 2, 1.8]],
        [["Fs5", 0, 3.6]]
      ],
      [
        [["G5", 0, 1.8], ["D5", 2, 1.0], ["B4", 3, 0.9]],
        [["E5", 0, 2.0], ["B4", 2, 1.8]],
        [["C5", 0, 1.5], ["E5", 1.5, 1.0], ["G5", 2.5, 1.3]],
        [["Fs5", 0, 2.0], ["A5", 2, 1.8]],
        [["B5", 0, 1.8], ["A5", 2, 1.0], ["Fs5", 3, 0.9]],
        [["G5", 0, 2.5], ["E5", 2.5, 1.3]],
        [["E5", 0, 1.8], ["C5", 2, 1.8]],
        [["D5", 0, 3.6]]
      ]
    ]
  };

  class WeddingAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.dryGain = null;
      this.wetGain = null;
      this.reverbNode = null;
      this.compressor = null;

      this.isPlaying = false;
      this.volume = 0.65;
      this.trackKey = "canon";
      this.tracks = { canon: CANON_TRACK, hymn: HYMN_TRACK };

      this.schedulerTimer = null;
      this.nextMeasureTime = 0;
      this.measureIndex = 0;

      // Optional custom local MP3 override
      this.customAudio = null;
      this.usingCustomAudio = false;
      this.listeners = new Set();
    }

    onChange(cb) {
      this.listeners.add(cb);
    }

    emit() {
      const state = {
        isPlaying: this.isPlaying,
        trackKey: this.trackKey,
        trackTitle: this.usingCustomAudio ? "Custom Song" : this.tracks[this.trackKey].title,
        volume: this.volume
      };
      this.listeners.forEach((cb) => cb(state));
    }

    ensureContext() {
      if (this.ctx) return this.ctx;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Gentle mastering compressor to keep sound plush & clip-free
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 3;
      comp.attack.value = 0.015;
      comp.release.value = 0.25;
      this.compressor = comp;

      const master = ctx.createGain();
      master.gain.value = 0.0001;
      this.masterGain = master;

      const dry = ctx.createGain();
      dry.gain.value = 0.72;
      this.dryGain = dry;

      const wet = ctx.createGain();
      wet.gain.value = 0.56;
      this.wetGain = wet;

      // Synthesized cathedral convolution reverb impulse response (3.2s warm decay)
      const reverb = ctx.createConvolver();
      reverb.buffer = this.createCathedralImpulse(ctx, 3.2, 2.3);
      this.reverbNode = reverb;

      const reverbTone = ctx.createBiquadFilter();
      reverbTone.type = "lowpass";
      reverbTone.frequency.value = 2800;

      dry.connect(comp);
      wet.connect(reverb);
      reverb.connect(reverbTone);
      reverbTone.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      return ctx;
    }

    createCathedralImpulse(ctx, durationSec, decay) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * durationSec);
      const buffer = ctx.createBuffer(2, length, rate);

      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        let prev = 0;
        for (let i = 0; i < length; i++) {
          const t = i / length;
          // Soft envelope with subtle pre-delay bloom
          const attack = Math.min(1, i / (rate * 0.025));
          const env = attack * Math.pow(1 - t, decay);
          const white = Math.random() * 2 - 1;
          // One-pole lowpass smooths noise into lush velvety hall tail
          prev = prev * 0.62 + white * 0.38;
          data[i] = prev * env * 0.55;
        }
      }
      return buffer;
    }

    // Soft felt-piano note (warm fundamental + tender 2nd/3rd harmonics)
    playPiano(noteName, startTime, duration, velocity = 0.22, pan = 0) {
      const freq = NOTE_FREQ[noteName];
      if (!freq || !this.ctx) return;

      const ctx = this.ctx;
      const env = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(3400, freq * 5.2), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 1.6), startTime + duration);

      const osc1 = ctx.createOscillator();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);

      const osc2 = ctx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      const g2 = ctx.createGain();
      g2.gain.value = 0.16;

      const osc3 = ctx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq, startTime);
      osc3.detune.value = 3.5; // warm acoustic chorus feel
      const g3 = ctx.createGain();
      g3.gain.value = 0.24;

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 0.022);
      env.gain.exponentialRampToValueAtTime(velocity * 0.48, startTime + 0.32);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(filter);
      osc2.connect(g2); g2.connect(filter);
      osc3.connect(g3); g3.connect(filter);
      filter.connect(env);

      if (panner) {
        panner.pan.value = pan;
        env.connect(panner);
        panner.connect(this.dryGain);
        panner.connect(this.wetGain);
      } else {
        env.connect(this.dryGain);
        env.connect(this.wetGain);
      }

      osc1.start(startTime); osc2.start(startTime); osc3.start(startTime);
      const stopAt = startTime + duration + 0.08;
      osc1.stop(stopAt); osc2.stop(stopAt); osc3.stop(stopAt);
    }

    // Lush slow cathedral string pad
    playStringPad(noteNames, startTime, duration, velocity = 0.05) {
      if (!this.ctx) return;
      const ctx = this.ctx;

      noteNames.forEach((name, idx) => {
        const freq = NOTE_FREQ[name];
        if (!freq) return;

        [-4, 4].forEach((detuneCents) => {
          const osc = ctx.createOscillator();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, startTime);
          osc.detune.value = detuneCents;

          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(420, startTime);
          lp.frequency.linearRampToValueAtTime(880, startTime + duration * 0.45);
          lp.frequency.linearRampToValueAtTime(380, startTime + duration);

          const env = ctx.createGain();
          const gainAmt = velocity / (noteNames.length * 0.72);
          env.gain.setValueAtTime(0.0001, startTime);
          env.gain.linearRampToValueAtTime(gainAmt, startTime + duration * 0.28);
          env.gain.setValueAtTime(gainAmt * 0.88, startTime + duration * 0.72);
          env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.6);

          osc.connect(lp);
          lp.connect(env);

          if (ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = (idx % 2 === 0 ? -0.35 : 0.35) * (detuneCents > 0 ? 1 : 0.6);
            env.connect(p);
            p.connect(this.wetGain);
            p.connect(this.dryGain);
          } else {
            env.connect(this.wetGain);
          }

          osc.start(startTime);
          osc.stop(startTime + duration + 0.65);
        });
      });
    }

    // Tender harp pluck
    playHarp(noteName, startTime, duration = 2.0, velocity = 0.085, pan = 0) {
      const freq = NOTE_FREQ[noteName];
      if (!freq || !this.ctx) return;

      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      const overtone = ctx.createOscillator();
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, startTime);
      const ovGain = ctx.createGain();
      ovGain.gain.value = 0.1;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(env);
      overtone.connect(ovGain);
      ovGain.connect(env);

      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        env.connect(p);
        p.connect(this.dryGain);
        p.connect(this.wetGain);
      } else {
        env.connect(this.dryGain);
        env.connect(this.wetGain);
      }

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + duration + 0.06);
      overtone.stop(startTime + duration + 0.06);
    }

    // Shimmering unity chime played as the two hands clasp together
    playUnityGlissando() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const now = ctx.currentTime + 0.05;
      // Gently raise master if muted so chime blooms warmly
      if (this.masterGain.gain.value < 0.01) {
        this.masterGain.gain.setValueAtTime(0.0001, now);
        this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.85, now + 0.35);
      }

      const notes = ["D4", "Fs4", "A4", "D5", "Fs5", "A5", "D6"];
      notes.forEach((note, i) => {
        const t = now + i * 0.12;
        this.playHarp(note, t, 3.2, 0.11, -0.45 + i * 0.15);
      });
    }

    scheduleMeasure() {
      if (!this.isPlaying || !this.ctx || this.usingCustomAudio) return;

      const track = this.tracks[this.trackKey];
      const beat = track.beatSec;
      const measureDur = beat * 4;
      const chordIdx = this.measureIndex % track.chords.length;
      const passIdx = Math.floor(this.measureIndex / track.chords.length) % track.melodyPasses.length;
      const chord = track.chords[chordIdx];
      const t0 = this.nextMeasureTime;

      // Deep warm bass piano note
      this.playPiano(chord.bass, t0, measureDur * 1.18, 0.2, -0.25);

      // Cathedral string pad wash
      this.playStringPad(chord.pad, t0, measureDur * 1.04, 0.085);

      // Delicate rolling harp arpeggio across 8 eighth-notes
      chord.arp.forEach((note, i) => {
        const stepTime = t0 + i * (beat * 0.5);
        const pan = -0.4 + (i / (chord.arp.length - 1)) * 0.8;
        this.playHarp(note, stepTime, beat * 2.4, 0.055, pan);
      });

      // Singing piano melody
      const melodyBar = track.melodyPasses[passIdx][chordIdx] || [];
      melodyBar.forEach(([note, beatOffset, durBeats]) => {
        const nt = t0 + beatOffset * beat;
        this.playPiano(note, nt, durBeats * beat * 1.25, 0.165, 0.12);
      });

      this.nextMeasureTime += measureDur;
      this.measureIndex += 1;
    }

    start() {
      if (this.usingCustomAudio && this.customAudio) {
        this.customAudio.volume = this.volume;
        this.customAudio.play().catch(() => {});
        this.isPlaying = true;
        this.emit();
        return;
      }

      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      if (this.isPlaying) return;
      this.isPlaying = true;

      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 1.2);

      this.nextMeasureTime = now + 0.12;
      this.scheduleMeasure();

      this.schedulerTimer = window.setInterval(() => {
        if (!this.isPlaying || !this.ctx) return;
        while (this.nextMeasureTime < this.ctx.currentTime + 1.6) {
          this.scheduleMeasure();
        }
      }, 280);

      this.emit();
    }

    stop() {
      if (this.usingCustomAudio && this.customAudio) {
        this.customAudio.pause();
        this.isPlaying = false;
        this.emit();
        return;
      }

      this.isPlaying = false;
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }

      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      }
      this.emit();
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
      } else {
        this.start();
      }
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, Number(val)));
      if (this.customAudio) {
        this.customAudio.volume = this.volume;
      }
      if (this.ctx && this.masterGain && this.isPlaying && !this.usingCustomAudio) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
      }
      this.emit();
    }

    setTrack(key) {
      if (!this.tracks[key]) return;
      this.usingCustomAudio = false;
      if (this.customAudio) {
        this.customAudio.pause();
      }
      this.trackKey = key;
      this.measureIndex = 0;

      if (this.isPlaying) {
        // Restart scheduler cleanly on the new track
        if (this.schedulerTimer) clearInterval(this.schedulerTimer);
        this.nextMeasureTime = this.ctx.currentTime + 0.08;
        this.scheduleMeasure();
        this.schedulerTimer = window.setInterval(() => {
          if (!this.isPlaying || !this.ctx) return;
          while (this.nextMeasureTime < this.ctx.currentTime + 1.6) {
            this.scheduleMeasure();
          }
        }, 280);
      }
      this.emit();
    }

    loadCustomFile(file) {
      if (!file) return;
      const url = URL.createObjectURL(file);
      if (this.customAudio) {
        this.customAudio.pause();
        URL.revokeObjectURL(this.customAudio.src);
      }
      // Pause built-in engine first
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      }

      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = this.volume;
      this.customAudio = audio;
      this.usingCustomAudio = true;
      audio.play().catch(() => {});
      this.isPlaying = true;
      this.emit();
    }
  }

  window.WeddingAudio = new WeddingAudioEngine();
})();
