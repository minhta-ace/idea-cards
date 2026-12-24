// Hand-drawn scenes for the question cards, on a 240 x 120 sheet with the ground at y = 112.
// A scene is a list of parts separated by "|":
//   "walk/happy 60"        a person standing on the ground at x = 60 (pose/face)
//   "house 180 1.2"        an object on the ground, 1.2 times as large
//   "clock 200,30 .5"      an object floating with its centre at 200,30
//   "-walk 170"            a minus sign turns a part to face left
// Objects come from PARTS below or from DOODLES in doodles.js.
const ring = (x, y, r) => `M${x - r} ${y}C${x - r} ${y - r * 1.33} ${x + r} ${y - r * 1.3} ${x + r} ${y}C${x + r} ${y + r * 1.33} ${x - r} ${y + r * 1.3} ${x - r} ${y}`;

// Each part: width, height, path. Straight lines get a slight bend when drawn, so they look handmade.
const PARTS = {
  // furniture and places
  desk: [70, 34, 'M2 4L68 4M8 4L6 34M62 4L64 34'],
  chair: [22, 42, 'M3 0L3 42M3 22L19 22L19 42'],
  door: [36, 68, `M2 68L2 2L34 2L34 68${ring(27, 36, 1.5)}`],
  bed: [72, 34, 'M2 2L2 34M2 24L70 24L70 34M2 16Q12 6 22 15L66 15Q70 17 70 24'],
  shop: [66, 62, 'M5 22L11 5L55 5L61 22ZM21 5L18 22M33 5L33 22M45 5L48 22M9 22L9 62M57 22L57 62M15 62L15 34L29 34L29 62M35 34L51 34L51 48L35 48Z'],
  building: [42, 84, 'M2 84L2 2L40 2L40 84M9 12L16 12M26 12L33 12M9 25L16 25M26 25L33 25M9 38L16 38M26 38L33 38M9 51L16 51M26 51L33 51M15 84L15 66L27 66L27 84'],
  tree: [38, 68, 'M19 68L19 34M19 50L27 41M19 36C3 38 0 24 8 18C7 4 28 0 30 15C40 20 36 37 19 36'],
  fence: [66, 32, 'M4 32L4 7L8 1L12 7L12 32M22 32L22 7L26 1L30 7L30 32M40 32L40 7L44 1L48 7L48 32M57 32L57 7L61 1L65 7L65 32M0 14L66 14M0 24L66 24'],
  mountain: [92, 62, 'M2 62L35 8L51 34L61 20L90 62M26 22L34 27L43 21'],
  shelf: [64, 78, 'M2 2L2 78M62 2L62 78M2 26L62 26M2 52L62 52M2 76L62 76M10 26L10 14L24 14L24 26M52 26L46 12L38 26M12 52L12 38L22 38L22 52M54 76L54 62L34 62L34 76'],
  wall: [18, 84, 'M2 84L2 2L16 2L16 84M2 18L16 18M2 34L16 34M2 50L16 50M2 66L16 66M9 2L9 18M9 34L9 50M9 66L9 84'],
  podium: [96, 46, 'M2 46L2 26L32 26L32 4L64 4L64 34L94 34L94 46M32 26L32 46M64 34L64 46'],
  maze: [96, 78, 'M2 14L2 76L94 76L94 2L14 2M14 14L14 64L36 64M26 2L26 50L48 50L48 76M38 14L38 38L62 38L62 64L82 64M50 14L50 26L74 26L74 52M62 2L62 14L84 14L84 40'],
  descend: [132, 78, 'M2 4L28 4L28 22L54 22L54 40L80 40L80 58L106 58L106 76L130 76'],
  spotlight: [84, 104, 'M36 2L48 2L52 12L32 12ZM32 12L4 100M52 12L80 100M4 100Q42 110 80 100Q42 92 4 100'],
  // things people use
  laptop: [30, 20, 'M7 2L28 2L25 15L4 15ZM0 18L27 18'],
  microwave: [46, 30, 'M2 2L44 2L44 28L2 28ZM6 6L31 6L31 24L6 24ZM37 8L39 8M37 15L39 15M37 22L39 22'],
  lunch: [40, 24, 'M3 9L37 9L34 23L6 23ZM1 9L4 2L36 2L39 9ZM17 9L17 14L23 14L23 9'],
  steam: [26, 20, 'M4 20Q-1 14 4 10Q9 5 4 0M13 20Q8 14 13 10Q18 5 13 0M22 20Q17 14 22 10Q27 5 22 0'],
  pot: [48, 34, 'M5 10L43 10L40 32L8 32ZM0 13L5 13M43 13L48 13M20 10L20 5L28 5L28 10'],
  cup: [26, 26, 'M3 4L18 4L16 24L5 24ZM18 8Q27 9 17 18'],
  phonebig: [30, 52, `M7 2L23 2Q28 2 28 7L28 45Q28 50 23 50L7 50Q2 50 2 45L2 7Q2 2 7 2ZM2 10L28 10M2 40L28 40${ring(15, 45, 1.5)}`],
  paper: [36, 44, 'M3 2L25 2L33 10L33 42L3 42ZM25 2L25 10L33 10M9 19L26 19M9 26L27 26M9 33L20 33'],
  bill: [36, 52, 'M3 2L33 2L33 50L28 44L23 50L18 44L13 50L8 44L3 50ZM9 11L27 11M9 19L20 19M25 19L27 19M9 27L20 27M25 27L27 27M9 36L27 36'],
  poster: [46, 58, `M2 2L44 2L44 56L2 56ZM8 10L38 10M8 17L30 17${ring(23, 33, 8)}M11 49L35 49`],
  tag: [44, 28, `M12 3L42 3L42 25L12 25L2 14Z${ring(12, 14, 2)}M21 11L35 11M21 18L31 18`],
  moneybag: [44, 48, 'M15 13L10 3Q22 8 33 3L28 13ZM15 13C1 22 -1 46 12 46L32 46C45 46 43 22 28 13M26 23Q16 20 17 27Q19 31 25 31Q29 36 24 38Q19 39 17 36M21 18L21 42'],
  suitcase: [38, 36, 'M3 11L35 11L35 34L3 34ZM13 11L13 4L25 4L25 11M3 21L35 21'],
  gift: [40, 40, 'M3 14L37 14L37 21L3 21ZM6 21L6 38L34 38L34 21M20 14L20 38M20 14Q6 12 9 4Q17 0 20 14Q23 0 31 4Q34 12 20 14'],
  camera: [50, 40, `M4 11L16 11L20 4L32 4L36 11L46 11L46 37L4 37Z${ring(26, 23, 9)}${ring(26, 23, 4)}`],
  film: [46, 74, `M2 10L30 10L30 30L2 30ZM30 17L42 11L42 29L30 23M16 30L16 44M16 44L4 74M16 44L28 74M16 44L16 72${ring(9, 5, 4)}${ring(22, 5, 4)}`],
  photo: [92, 62, 'M2 2L90 2L90 60L2 60ZM7 7L85 7L85 55L7 55Z'],
  map: [66, 46, 'M2 7L22 2L43 8L64 3L64 39L43 44L22 38L2 43ZM22 2L22 38M43 8L43 44'],
  comic6: [90, 60, 'M2 2L88 2L88 58L2 58ZM2 30L88 30M30 2L30 58M59 2L59 58'],
  axes: [72, 72, 'M5 2L5 67L70 67M1 8L5 2L9 8M64 63L70 67L64 71M5 35L66 35M37 6L37 67'],
  scales: [64, 62, 'M32 5L32 60M20 60L44 60M8 14L56 10M8 14L1 34L16 34ZM56 10L48 30L63 30ZM1 34Q8 41 16 34M48 30Q56 37 63 30'],
  gavel: [50, 42, 'M10 13L22 3L33 16L21 26ZM27 21L47 38M2 40L28 40'],
  thermo: [24, 72, `M5 54L5 8Q9 1 13 8L13 54${ring(9, 61, 8)}M9 54L9 26M17 14L21 14M17 25L21 25M17 36L21 36M17 47L21 47`],
  cannon: [66, 44, `M12 24L52 4L59 17L22 38${ring(18, 32, 11)}${ring(18, 32, 2)}M62 5L66 2M64 12L69 12`],
  dominos: [116, 58, 'M8 12L18 10L28 54L18 57ZM30 8L39 12L37 57L48 57M39 12L30 8M50 6L60 6L60 57L50 57ZM74 6L84 6L84 57L74 57ZM98 6L108 6L108 57L98 57Z'],
  ball: [44, 52, `${ring(22, 21, 19)}M10 40L34 40L39 50L5 50ZM12 15Q14 9 20 7`],
  cast: [48, 58, 'M8 2L8 40Q8 45 4 47L4 55L42 55Q47 46 36 42L27 40L25 2M7 12L26 9M8 22L26 19M8 32L27 29M9 42L28 37M22 47L18 55'],
  cane: [14, 44, 'M4 44L4 8Q5 0 12 6'],
  ghostbox: [54, 46, 'M2 12L8 10M14 8L20 6M26 4L32 6M38 8L44 10M50 12L51 18M51 25L51 31M51 37L46 40M39 42L33 44M26 45L20 43M13 41L7 39M3 36L2 30M2 24L2 18M12 15L18 17M24 19L30 18M37 16L43 14M27 24L27 30M27 35L27 40'],
  plant: [30, 46, 'M7 28L23 28L21 45L9 45ZM15 28L15 9M15 20Q3 20 4 8Q13 8 15 18M15 15Q26 15 27 3Q16 3 15 12'],
  shoes: [84, 14, `${ring(6, 9, 3)}${ring(22, 4, 3)}${ring(38, 9, 3)}${ring(54, 4, 3)}${ring(70, 9, 3)}`],
  trophy: [36, 42, 'M9 3L27 3L26 16Q24 26 18 26Q12 26 10 16ZM9 7Q0 7 3 14Q5 19 11 19M27 7Q36 7 33 14Q31 19 25 19M18 26L18 34M12 34L24 34M9 40L27 40'],
  mosquito: [44, 36, `${ring(9, 19, 4)}M5 21L0 28M13 19Q24 12 40 24M18 16Q10 1 22 3Q26 9 23 16M25 16Q28 1 37 5Q38 12 31 18M17 20L12 34M23 20L23 35M29 21L35 34`],
  // sky, signs and thoughts
  sun: [46, 46, `${ring(23, 23, 9)}M23 3L23 8M23 38L23 43M3 23L8 23M38 23L43 23M9 9L13 13M34 34L37 37M37 9L34 13M9 37L13 33`],
  moon: [32, 34, 'M21 3C6 4 1 22 12 30C19 34 28 31 30 25C17 26 12 13 21 3Z'],
  rain: [60, 48, 'M14 28C2 28 1 14 12 13C14 0 34 0 37 10C52 6 60 26 46 28ZM16 35L12 44M29 35L25 44M42 35L38 44'],
  bubble: [66, 48, 'M9 2L57 2Q64 2 64 9L64 28Q64 35 57 35L28 35L14 46L17 35L9 35Q2 35 2 28L2 9Q2 2 9 2Z'],
  cloud: [72, 60, `M18 40C4 42 0 27 10 21C8 6 26 0 35 8C45 -2 63 4 61 19C73 25 67 42 53 40C46 48 26 48 18 40Z${ring(15, 50, 3.2)}${ring(8, 57, 1.8)}`],
  bell: [40, 46, 'M20 5C9 6 9 18 8 27L3 35L37 35L32 27C31 18 31 6 20 5ZM15 39Q20 45 25 39M20 5L20 1'],
  noise: [20, 34, 'M3 10Q9 17 3 24M10 4Q20 17 10 30'],
  wand: [52, 46, 'M3 44L33 17M38 2L41 10L50 11L43 17L45 25L38 20L30 24L33 16L27 10L35 10Z'],
  bolt: [28, 44, 'M17 2L4 25L13 25L9 42L24 18L15 18Z'],
  rings3: [92, 84, `${ring(46, 42, 13)}${ring(46, 42, 26)}${ring(46, 42, 40)}`],
  arrow: [42, 18, 'M2 9L38 9M29 2L39 9L29 16'],
  bang: [8, 26, 'M4 2L4 17M4 23L4 24'],
  tick: [28, 24, 'M3 13L11 21L25 3'],
  cross: [22, 22, 'M3 3L19 19M19 3L3 19'],
  plus: [20, 20, 'M10 2L10 18M2 10L18 10'],
  equals: [20, 14, 'M2 3L18 3M2 11L18 11'],
  quote: [34, 16, 'M7 2Q1 7 4 13Q9 13 7 8M16 2Q10 7 13 13Q18 13 16 8M24 13Q30 9 28 3Q23 3 24 8M32 13Q38 9 36 3Q31 3 32 8']
};

// People are 44 wide and 78 high, with the neck at 22,28 and the hips at 22,52.
const LEGS = { stand: 'M22 52L14 78M22 52L30 78', walk: 'M22 52L12 77L8 75M22 52L31 63L33 78L38 77', run: 'M22 52L10 60L3 72M22 52L34 56L36 73L42 72', sit: 'M22 54L38 55L39 78L44 78' };
const POSES = {
  stand: ['stand', 'M22 33L12 49M22 33L32 49'],
  walk: ['walk', 'M22 33L13 42L16 51M22 33L32 41L37 36'],
  run: ['run', 'M22 33L11 38L8 30M22 33L33 41L41 34'],
  sit: ['sit', 'M22 34L32 45L42 44M22 34L30 48L40 48'],
  hold: ['stand', 'M22 33L32 42L42 38M22 35L31 47L42 45'],
  up: ['stand', 'M22 33L10 25L6 12M22 33L34 25L38 12'],
  wave: ['stand', 'M22 33L12 49M22 33L34 30L39 15'],
  point: ['stand', 'M22 33L12 49M22 33L44 30'],
  think: ['stand', 'M22 33L12 41L20 48M22 35L33 40L28 27'],
  talk: ['stand', 'M22 33L13 41L18 50M22 33L33 38L41 29'],
  shrug: ['stand', 'M22 33L11 40L4 30M22 33L33 40L40 30'],
  slump: ['stand', 'M22 34L17 53M22 34L27 53']
};
const FACES = { happy: 'M16 18Q22 25 28 17', sad: 'M17 22Q22 16 27 22', flat: 'M18 20L26 20', wow: 'M21 19Q19 23 22 23Q25 23 23 19Q22 18 21 19' };

function personPath(pose, face = 'flat') {
  const [legs, arms] = POSES[pose];
  const eyes = 'M18 12L18 14M26 12L26 14';
  return `${ring(22, 16, 12)}M22 28L22 52${LEGS[legs]}${arms}${eyes}${FACES[face]}`;
}

// Bend every straight line a little, always the same way for the same line.
function handmade(path) {
  let x = 0, y = 0, n = 0;
  return path.replace(/([MLQCZ])([^MLQCZ]*)/g, (_, command, rest) => {
    const p = (rest.match(/-?\d*\.?\d+/g) || []).map(Number);
    let out = `${command}${p.join(' ')}`;
    if (command === 'L') {
      const [toX, toY] = p, bend = (n++ % 2 ? 1 : -1) * 0.035;
      out = `Q${((x + toX) / 2 - (toY - y) * bend).toFixed(1)} ${((y + toY) / 2 + (toX - x) * bend).toFixed(1)} ${toX} ${toY}`;
    }
    if (p.length) [x, y] = p.slice(-2);
    return out;
  });
}

function drawScene(scene) {
  const parts = scene.split('|').map(text => {
    const [name, place, size = '1'] = text.trim().split(/\s+/);
    const turned = name.startsWith('-');
    const [kind, face] = name.replace('-', '').split('/');
    const [width, height, path] = POSES[kind] ? [44, 78, handmade(personPath(kind, face))]
      : PARTS[kind] ? [PARTS[kind][0], PARTS[kind][1], handmade(PARTS[kind][2])] : [64, 57, DOODLES[kind]];
    const scale = Number(size), [x, y] = place.split(',').map(Number);
    const top = y === undefined ? 112 - height * scale : y - height * scale / 2;
    return svg('path', {
      d: path, 'stroke-width': (2.3 / scale).toFixed(2),
      transform: `translate(${x} ${top.toFixed(1)}) scale(${turned ? -scale : scale} ${scale}) translate(${-width / 2} 0)`
    });
  });
  return svg('svg', { viewBox: '0 0 240 120', class: 'drawing-scene', 'aria-hidden': 'true' },
    ...parts, svg('path', { d: 'M6 114Q40 111 75 114T145 113T234 114', 'stroke-width': 1.5 }));
}
