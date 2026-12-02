/**
 * MIAMI BREAKER — Motor de Audio Hotline Miami + Reproductores Locales
 * - Efectos de sonido arcade (Web Audio API)
 * - Playlist normal (carpeta musica) y playlist exclusiva (carpeta modo imposible)
 */
(function (global) {
  "use strict";

  const MUTE_STORAGE_KEY = "miami_breaker_muted";

  class HotlineAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.outputNode = null;
      this.noiseBuffer = null;
      this.muted = this.loadMuteState();

      // Dos listas separadas: "normal" y "impossible"
      this.playlists = {
        normal: [],
        impossible: []
      };
      this.activeMode = "normal";
      this.currentTrackIndex = -1;
      this.bgmAudio = new global.Audio();
      this.bgmAudio.preload = "auto";
      this.bgmVolume = 0.45;
      this.bgmAudio.volume = this.muted ? 0 : this.bgmVolume;
      this.bgmAudio.muted = this.muted;
      this.onTrackChange = null;

      this.bgmAudio.addEventListener("ended", () => {
        this.playRandomTrack(this.activeMode);
      });
    }

    loadMuteState() {
      try {
        return global.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
      } catch (_err) {
        return false;
      }
    }

    saveMuteState() {
      try {
        global.localStorage.setItem(MUTE_STORAGE_KEY, this.muted ? "1" : "0");
      } catch (_err) {
        // Ignorar si localStorage no está disponible
      }
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }

      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.75, this.ctx.currentTime);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.outputNode = compressor;

      this.noiseBuffer = this.createNoiseBuffer(1.0);
      return true;
    }

    unlock() {
      this.ensureContext();
    }

    createNoiseBuffer(durationSeconds) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * durationSeconds);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    isMuted() {
      return this.muted;
    }

    toggleMute() {
      this.muted = !this.muted;
      this.saveMuteState();
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.75, this.ctx.currentTime);
      }
      this.bgmAudio.muted = this.muted;
      this.bgmAudio.volume = this.muted ? 0 : this.bgmVolume;
      return this.muted;
    }

    canPlay() {
      return !this.muted && this.ensureContext();
    }

    // =========================================================================
    // Reproductor de música local por modo (normal vs modo imposible)
    // =========================================================================

    normalizeMode(mode) {
      return mode === "impossible" ? "impossible" : "normal";
    }

    hasTracks(mode) {
      const target = this.normalizeMode(mode || this.activeMode);
      return this.playlists[target].length > 0;
    }

    setMusicMode(mode) {
      const target = this.normalizeMode(mode);
      if (this.activeMode === target) return;

      this.activeMode = target;
      this.currentTrackIndex = -1;
      this.bgmAudio.pause();
      this.bgmAudio.removeAttribute("src");

      if (this.playlists[target].length > 0) {
        this.playRandomTrack(target);
      } else if (typeof this.onTrackChange === "function") {
        this.onTrackChange(
          target === "impossible" ? "CARGA MÚSICA: MODO IMPOSIBLE" : "SIN MÚSICA LOCAL"
        );
      }
    }

    clearPlaylist(mode) {
      const target = this.normalizeMode(mode);
      const list = this.playlists[target];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].isObjectUrl) {
          global.URL.revokeObjectURL(list[i].url);
        }
      }
      this.playlists[target] = [];
      if (this.activeMode === target) {
        this.bgmAudio.pause();
        this.bgmAudio.removeAttribute("src");
        this.currentTrackIndex = -1;
      }
    }

    setTracksFromFiles(fileList, mode) {
      const target = this.normalizeMode(mode || this.activeMode);
      const audioExtensions = /\.(mp3|wav|ogg|m4a|flac|aac|webm|opus)$/i;
      const validFiles = Array.from(fileList || []).filter(
        (file) => file.type.startsWith("audio/") || audioExtensions.test(file.name)
      );

      if (validFiles.length === 0) {
        return 0;
      }

      this.clearPlaylist(target);
      this.playlists[target] = validFiles.map((file) => ({
        name: file.name.replace(/\.[^/.]+$/, ""),
        url: global.URL.createObjectURL(file),
        isObjectUrl: true
      }));

      this.activeMode = target;
      this.playRandomTrack(target);
      return this.playlists[target].length;
    }

    playRandomTrack(mode) {
      const target = this.normalizeMode(mode || this.activeMode);
      const list = this.playlists[target];
      if (list.length === 0) return null;

      let nextIndex = Math.floor(Math.random() * list.length);
      if (list.length > 1 && nextIndex === this.currentTrackIndex) {
        nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
      }

      this.currentTrackIndex = nextIndex;
      const track = list[nextIndex];
      this.bgmAudio.src = track.url;
      this.bgmAudio.muted = this.muted;
      this.bgmAudio.volume = this.muted ? 0 : this.bgmVolume;
      this.bgmAudio.play().catch(() => {});

      if (typeof this.onTrackChange === "function") {
        this.onTrackChange(track.name);
      }
      return track.name;
    }

    pauseBackgroundMusic() {
      if (!this.bgmAudio.paused) {
        this.bgmAudio.pause();
      }
    }

    resumeBackgroundMusic() {
      const list = this.playlists[this.activeMode];
      if (list.length === 0) {
        this.pauseBackgroundMusic();
        return;
      }
      if (this.bgmAudio.src && this.bgmAudio.paused) {
        this.bgmAudio.play().catch(() => {});
      } else if (!this.bgmAudio.src) {
        this.playRandomTrack(this.activeMode);
      }
    }

    // =========================================================================
    // Efectos de sonido estilo Hotline Miami (Web Audio API)
    // =========================================================================

    playNoiseBurst(options) {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime;
      const duration = options.duration || 0.15;

      const source = this.ctx.createBufferSource();
      source.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = options.filterType || "lowpass";
      filter.frequency.setValueAtTime(options.startFreq || 1200, now);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, options.endFreq || 100),
        now + duration
      );
      if (options.q) {
        filter.Q.setValueAtTime(options.q, now);
      }

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(options.volume || 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.outputNode);

      source.start(now);
      source.stop(now + duration);
    }

    playTone(options) {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime + (options.delay || 0);
      const duration = options.duration || 0.12;

      const osc = this.ctx.createOscillator();
      osc.type = options.type || "sawtooth";
      osc.frequency.setValueAtTime(options.startFreq || 220, now);
      if (options.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFreq), now + duration);
      }

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(options.cutoffStart || 2800, now);
      if (options.cutoffEnd) {
        filter.frequency.exponentialRampToValueAtTime(
          Math.max(60, options.cutoffEnd),
          now + duration
        );
      }

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(options.volume || 0.2, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.outputNode);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    playStart() {
      this.playNoiseBurst({
        duration: 0.08,
        filterType: "bandpass",
        startFreq: 1800,
        endFreq: 500,
        volume: 0.25
      });
      this.playTone({ type: "sawtooth", startFreq: 110, endFreq: 220, duration: 0.18, volume: 0.22 });
      this.playTone({
        type: "sawtooth",
        startFreq: 330,
        endFreq: 440,
        duration: 0.22,
        delay: 0.06,
        volume: 0.18
      });
    }

    playLaunch() {
      this.playTone({
        type: "sawtooth",
        startFreq: 240,
        endFreq: 680,
        duration: 0.14,
        cutoffStart: 3200,
        cutoffEnd: 900,
        volume: 0.2
      });
    }

    playWallHit() {
      this.playTone({
        type: "triangle",
        startFreq: 190,
        endFreq: 85,
        duration: 0.06,
        cutoffStart: 1200,
        volume: 0.16
      });
    }

    playPaddleHit() {
      this.playTone({
        type: "sawtooth",
        startFreq: 310,
        endFreq: 520,
        duration: 0.09,
        cutoffStart: 2400,
        cutoffEnd: 700,
        volume: 0.2
      });
    }

    playBrickBreak(combo) {
      const pitchBoost = Math.min(1.6, 1 + (combo - 1) * 0.06);
      this.playNoiseBurst({
        duration: 0.09,
        filterType: "bandpass",
        startFreq: 1600 * pitchBoost,
        endFreq: 280,
        q: 1.4,
        volume: 0.28
      });
      this.playTone({
        type: "square",
        startFreq: 280 * pitchBoost,
        endFreq: 95,
        duration: 0.09,
        cutoffStart: 2200,
        cutoffEnd: 350,
        volume: 0.18
      });
    }

    playArmoredHit() {
      this.playTone({
        type: "square",
        startFreq: 680,
        endFreq: 460,
        duration: 0.08,
        cutoffStart: 3000,
        volume: 0.17
      });
      this.playTone({
        type: "triangle",
        startFreq: 1020,
        endFreq: 820,
        duration: 0.07,
        volume: 0.14
      });
    }

    playExplosion() {
      this.playNoiseBurst({
        duration: 0.38,
        filterType: "lowpass",
        startFreq: 950,
        endFreq: 65,
        volume: 0.48
      });
      this.playTone({
        type: "sine",
        startFreq: 140,
        endFreq: 28,
        duration: 0.34,
        cutoffStart: 800,
        cutoffEnd: 90,
        volume: 0.42
      });
    }

    playComboMilestone() {
      const notes = [440, 523.25, 659.25, 880];
      for (let i = 0; i < notes.length; i += 1) {
        this.playTone({
          type: "sawtooth",
          startFreq: notes[i],
          duration: 0.11,
          delay: i * 0.045,
          cutoffStart: 3000,
          cutoffEnd: 900,
          volume: 0.13
        });
      }
    }

    playLifeLost() {
      this.playNoiseBurst({
        duration: 0.26,
        filterType: "bandpass",
        startFreq: 900,
        endFreq: 110,
        volume: 0.32
      });
      this.playTone({
        type: "sawtooth",
        startFreq: 320,
        endFreq: 52,
        duration: 0.36,
        cutoffStart: 1800,
        cutoffEnd: 140,
        volume: 0.28
      });
    }

    playLevelClear() {
      const chord = [220, 277.18, 329.63, 440];
      for (let i = 0; i < chord.length; i += 1) {
        this.playTone({
          type: "sawtooth",
          startFreq: chord[i],
          duration: 0.26,
          delay: i * 0.06,
          cutoffStart: 3200,
          cutoffEnd: 1100,
          volume: 0.15
        });
      }
    }

    playGameOver() {
      const notes = [329.63, 261.63, 220, 146.83];
      for (let i = 0; i < notes.length; i += 1) {
        this.playTone({
          type: "sawtooth",
          startFreq: notes[i],
          endFreq: notes[i] * 0.92,
          duration: 0.22,
          delay: i * 0.11,
          cutoffStart: 1500,
          cutoffEnd: 220,
          volume: 0.2
        });
      }
    }
  }

  global.MiamiBreaker = Object.assign(global.MiamiBreaker || {}, {
    HotlineAudio
  });
})(window);
