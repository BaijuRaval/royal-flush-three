import { Howl, Howler } from 'howler';

export type SfxName =
  | 'card_shuffle'
  | 'card_deal'
  | 'card_peek'
  | 'card_flip'
  | 'chip_clink'
  | 'chip_stack'
  | 'chip_pot_win'
  | 'fold'
  | 'showdown_reveal'
  | 'turn_chime'
  | 'win_chime'
  | 'lose_tone'
  | 'button_click';

const SFX_FILES: Record<SfxName, { src: string; volume: number; pitchJitter?: number }> = {
  card_shuffle: { src: 'assets/audio/card_shuffle.wav', volume: 0.56, pitchJitter: 0.04 },
  card_deal: { src: 'assets/audio/card_deal.wav', volume: 0.48, pitchJitter: 0.08 },
  card_peek: { src: 'assets/audio/card_peek.wav', volume: 0.58, pitchJitter: 0.05 },
  card_flip: { src: 'assets/audio/card_flip.wav', volume: 0.55, pitchJitter: 0.06 },
  chip_clink: { src: 'assets/audio/chip_clink.wav', volume: 0.56, pitchJitter: 0.08 },
  chip_stack: { src: 'assets/audio/chip_stack.wav', volume: 0.64, pitchJitter: 0.06 },
  chip_pot_win: { src: 'assets/audio/chip_pot_win.wav', volume: 0.65 },
  fold: { src: 'assets/audio/fold.wav', volume: 0.52, pitchJitter: 0.05 },
  showdown_reveal: { src: 'assets/audio/showdown_reveal.wav', volume: 0.52 },
  turn_chime: { src: 'assets/audio/turn_chime.wav', volume: 0.36 },
  win_chime: { src: 'assets/audio/win_chime.wav', volume: 0.58 },
  lose_tone: { src: 'assets/audio/lose_tone.wav', volume: 0.42 },
  button_click: { src: 'assets/audio/button_click.wav', volume: 0.36, pitchJitter: 0.04 },
};

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private muted = false;
  private unlocked = false;
  private initialized = false;

  public init(initialMuted: boolean): void {
    this.muted = initialMuted;
    Howler.mute(this.muted);
    if (this.initialized) return;
    this.initialized = true;

    this.bgm = new Howl({
      src: ['assets/audio/lounge_bgm.mp3'],
      loop: true,
      volume: 0.24,
      preload: true,
    });

    (Object.keys(SFX_FILES) as SfxName[]).forEach((key) => {
      const cfg = SFX_FILES[key];
      this.sfx[key] = new Howl({
        src: [cfg.src],
        volume: cfg.volume,
        preload: true,
      });
    });
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio context resume errors in headless environments
    }
    if (this.bgm && !this.bgm.playing()) {
      try {
        this.bgm.play();
      } catch {
        // Ignore playback errors
      }
    }
  }

  public play(name: SfxName): void {
    if (!this.unlocked || this.muted) return;
    const sound = this.sfx[name];
    if (!sound) return;
    try {
      const id = sound.play();
      const jitter = SFX_FILES[name].pitchJitter;
      if (jitter && typeof id === 'number') {
        const rate = 1 + (Math.random() * 2 - 1) * jitter;
        sound.rate(rate, id);
      }
    } catch {
      // Ignore playback errors
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(this.muted);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      this.play('button_click');
    }
    return this.muted;
  }
}
