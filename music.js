// The playlist. All pieces are performed by Kevin MacLeod (incompetech.com) and licensed under
// Creative Commons Attribution 4.0. The licence requires the visible credit on the Music page: keep it.
const SONGS = [
  { step: 'empathize', file: 'friday-morning', title: 'Friday Morning', en: 'Calm solo piano', vi: 'Piano độc tấu êm dịu' },
  { step: 'empathize', file: 'morning', title: 'Morning', en: 'Guitar, harp and flutes', vi: 'Guitar, đàn hạc và sáo' },
  { step: 'define', file: 'gymnopedie-no-1', title: 'Gymnopedie No. 1', en: 'Slow, elegant piano', vi: 'Piano chậm rãi, thanh lịch' },
  { step: 'define', file: 'clear-air', title: 'Clear Air', en: 'Acoustic guitar and piano', vi: 'Guitar mộc và piano' },
  { step: 'ideate', file: 'dream-culture', title: 'Dream Culture', en: 'Dreamy piano with a beat', vi: 'Piano mơ màng có nhịp' },
  { step: 'ideate', file: 'vision-of-persistence', title: 'Vision of Persistence', en: 'Bright, rhythmic piano', vi: 'Piano tươi sáng, giàu nhịp điệu' },
  { step: 'prototype', file: 'easy-lemon', title: 'Easy Lemon', en: 'Light guitar and marimba', vi: 'Guitar và marimba nhẹ nhàng' },
  { step: 'prototype', file: 'study-and-relax', title: 'Study And Relax', en: 'Laid-back saxophone and piano', vi: 'Saxophone và piano thư thả' },
  { step: 'test', file: 'windswept', title: 'Windswept', en: 'Relaxed guitar and strings', vi: 'Guitar và đàn dây thư giãn' },
  { step: 'test', file: 'reawakening', title: 'Reawakening', en: 'Warm piano and cello', vi: 'Piano và cello ấm áp' }
];

const VOLUME_STORE = 'idea-cards-volume';
const music = {
  audio: new Audio(), // a song is only fetched when someone plays it
  index: -1,
  failed: false,
  volume: Number(localStorage.getItem(VOLUME_STORE) ?? 0.6),
  onchange: () => {},

  get playing() { return !this.audio.paused; },
  play(index = this.index) {
    if (index !== this.index || this.failed) {
      this.index = index;
      this.failed = false;
      this.audio.src = `songs/${SONGS[index].file}.mp3`;
      this.audio.volume = this.volume;
    }
    // Rejected when the file cannot load (see "error" below) or when a newer choice replaced this one.
    this.audio.play().catch(() => this.onchange());
  },
  toggle(index = this.index) {
    if (this.playing && index === this.index) this.audio.pause();
    else this.play(index);
  },
  next() { this.play((this.index + 1) % SONGS.length); },
  setVolume(volume) {
    this.volume = volume;
    this.audio.volume = volume;
    localStorage.setItem(VOLUME_STORE, volume);
  }
};
// Listening to the player itself also covers headphone buttons and the lock screen.
music.audio.addEventListener('play', () => music.onchange());
music.audio.addEventListener('pause', () => music.onchange());
music.audio.addEventListener('ended', () => music.next());
music.audio.addEventListener('error', () => {
  music.failed = true;
  music.audio.pause();
  music.onchange();
});
