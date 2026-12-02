/**
 * HOTLINE RUSH MIAMI — Audio Web Audio API (DOOM / Hotline Miami) + Música Local Opcional
 */
(function (global) {
  "use strict";

  const MUTE_KEY = "hotline_doom_muted";

  class HotlineDoomAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.outputNode = null;
      this.noiseBuffer = null;
      this.muted = this.loadMute();

      this.tracks = [];
      this.trackIndex = -1;
      this.bgm = new global.Audio();
      this.bgm.preload = "auto";
      this.bgm.volume = this.muted ? 0 : 0.4;
      this.bgm.muted = this.muted;
      this.bgm.addEventListener("ended", () => this.playRandomTrack());
    }

    loadMute() {
      try {
        return global.localStorage.getItem(MUTE_KEY) === "1";
      } catch (_err) {
        return false;
      }
    }

    saveMute() {
      try {
        global.localStorage.setItem(MUTE_KEY, this.muted ? "1" : "0");
      } catch (_err) {
        // Ignorar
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
      compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.outputNode = compressor;
      this.noiseBuffer = this.buildNoiseBuffer(1.0);
      return true;
    }

    unlock() {
      this.ensureContext();
    }

    buildNoiseBuffer(seconds) {
      const length = Math.floor(this.ctx.sampleRate * seconds);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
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
      this.saveMute();
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime);
      }
      this.bgm.muted = this.muted;
      this.bgm.volume = this.muted ? 0 : 0.4;
      return this.muted;
    }

    canPlay() {
      return !this.muted && this.ensureContext();
    }

    setTracksFromFiles(fileList) {
      const valid = Array.from(fileList || []).filter(
        (f) => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(f.name)
      );
      if (valid.length === 0) return 0;

      for (let i = 0; i < this.tracks.length; i += 1) {
        global.URL.revokeObjectURL(this.tracks[i].url);
      }
      this.tracks = valid.map((file) => ({
        name: file.name,
        url: global.URL.createObjectURL(file)
      }));
      this.trackIndex = -1;
      this.playRandomTrack();
      return this.tracks.length;
    }

    playRandomTrack() {
      if (this.tracks.length === 0) return null;
      let idx = Math.floor(Math.random() * this.tracks.length);
      if (this.tracks.length > 1 && idx === this.trackIndex) {
        idx = (idx + 1) % this.tracks.length;
      }
      this.trackIndex = idx;
      this.bgm.src = this.tracks[idx].url;
      this.bgm.muted = this.muted;
      this.bgm.play().catch(() => {});
      return this.tracks[idx].name;
    }

    pauseMusic() {
      if (!this.bgm.paused) this.bgm.pause();
    }

    resumeMusic() {
      if (this.tracks.length > 0 && this.bgm.src && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
    }

    noiseBurst(duration, startFreq, endFreq, volume, filterType) {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType || "lowpass";
      filter.frequency.setValueAtTime(startFreq, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.outputNode);
      src.start(now);
      src.stop(now + duration);
    }

    tone(type, startFreq, endFreq, duration, volume, delay) {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.outputNode);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    playMeleeSwing() {
      this.noiseBurst(0.09, 1400, 320, 0.22, "bandpass");
    }

    playMeleeHit() {
      this.noiseBurst(0.11, 900, 120, 0.36, "lowpass");
      this.tone("square", 180, 55, 0.11, 0.26);
    }

    playPistol() {
      this.noiseBurst(0.12, 2200, 240, 0.34, "bandpass");
      this.tone("sawtooth", 240, 65, 0.1, 0.22);
    }

    playShotgun() {
      this.noiseBurst(0.28, 1600, 90, 0.52, "lowpass");
      this.tone("sine", 140, 34, 0.24, 0.38);
      this.tone("square", 520, 340, 0.06, 0.12, 0.18);
    }

    playUzi() {
      this.noiseBurst(0.07, 2600, 420, 0.24, "bandpass");
      this.tone("square", 320, 110, 0.06, 0.14);
    }

    playEnemyFire() {
      this.noiseBurst(0.1, 1600, 220, 0.22, "lowpass");
      this.tone("sawtooth", 190, 75, 0.09, 0.14);
    }

    playEnemyDown() {
      this.noiseBurst(0.14, 700, 90, 0.28, "lowpass");
      this.tone("sawtooth", 260, 70, 0.18, 0.2);
    }

    playPlayerHurt() {
      this.noiseBurst(0.18, 1100, 140, 0.36, "bandpass");
      this.tone("sawtooth", 160, 52, 0.2, 0.28);
    }

    playDoor() {
      this.tone("triangle", 130, 210, 0.16, 0.16);
      this.noiseBurst(0.14, 480, 180, 0.12, "bandpass");
    }

    playPickup() {
      this.tone("sawtooth", 440, 660, 0.08, 0.16);
      this.tone("sawtooth", 660, 880, 0.1, 0.15, 0.06);
    }

    playFloorClear() {
      const notes = [220, 277.18, 329.63, 440];
      for (let i = 0; i < notes.length; i += 1) {
        this.tone("sawtooth", notes[i], notes[i] * 1.02, 0.22, 0.15, i * 0.06);
      }
    }

    playGameOver() {
      const notes = [293.66, 220, 174.61, 110];
      for (let i = 0; i < notes.length; i += 1) {
        this.tone("sawtooth", notes[i], notes[i] * 0.9, 0.22, 0.2, i * 0.1);
      }
    }
  }

  global.HotlineDoom = Object.assign(global.HotlineDoom || {}, {
    HotlineDoomAudio
  });
})(window);
