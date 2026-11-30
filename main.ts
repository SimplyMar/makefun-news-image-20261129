// An original, self-contained front page for the 29 November 2026 edition.
// Run with Node 22: node main.ts

const SIZE = 1024;
const SCALE = 2;
const SIDE = SIZE * SCALE;
const pixels = new Uint8Array(SIDE * SIDE * 3);
let bounds = [0, 0, SIDE, SIDE];

const paper = [249, 240, 222];
const ink = [33, 32, 31];
const rust = [163, 47, 37];
const dusk = [113, 34, 39];
const gold = [255, 192, 86];
const cream = [255, 224, 159];
const teal = [27, 87, 91];
const deepTeal = [22, 58, 64];
const muted = [111, 89, 77];
const rule = [183, 159, 137];

function span(y, x0, x1, color) {
  const end = Math.min(bounds[2], x1);
  let x = Math.max(bounds[0], x0);
  let offset = (y * SIDE + x) * 3;
  for (; x < end; x++, offset += 3) {
    pixels[offset] = color[0];
    pixels[offset + 1] = color[1];
    pixels[offset + 2] = color[2];
  }
}

function rect(x, y, w, h, color) {
  const x0 = Math.round(x * SCALE);
  const x1 = Math.round((x + w) * SCALE);
  const end = Math.min(bounds[3], Math.round((y + h) * SCALE));
  for (let row = Math.max(bounds[1], Math.round(y * SCALE)); row < end; row++) {
    span(row, x0, x1, color);
  }
}

function polygon(points, color) {
  const vertices = points.map(([x, y]) => [x * SCALE, y * SCALE]);
  const start = Math.max(bounds[1], Math.ceil(Math.min(...vertices.map(p => p[1])) - 0.5));
  const end = Math.min(bounds[3], Math.ceil(Math.max(...vertices.map(p => p[1])) - 0.5));
  for (let row = start; row < end; row++) {
    const y = row + 0.5;
    const edges = [];
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
      const [x0, y0] = vertices[j];
      const [x1, y1] = vertices[i];
      if ((y0 > y) !== (y1 > y)) edges.push(x0 + (y - y0) * (x1 - x0) / (y1 - y0));
    }
    edges.sort((a, b) => a - b);
    for (let i = 0; i < edges.length; i += 2) {
      span(row, Math.ceil(edges[i] - 0.5), Math.ceil(edges[i + 1] - 0.5), color);
    }
  }
}

function ellipse(x, y, rx, ry, color) {
  const start = Math.max(bounds[1], Math.ceil((y - ry) * SCALE - 0.5));
  const end = Math.min(bounds[3], Math.ceil((y + ry) * SCALE - 0.5));
  for (let row = start; row < end; row++) {
    const dy = ((row + 0.5) / SCALE - y) / ry;
    const dx = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
    span(row, Math.ceil((x - dx) * SCALE - 0.5), Math.ceil((x + dx) * SCALE - 0.5), color);
  }
}

function line(x0, y0, x1, y1, width, color) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const dx = (y1 - y0) * width / (2 * length);
  const dy = (x0 - x1) * width / (2 * length);
  polygon([[x0 + dx, y0 + dy], [x1 + dx, y1 + dy], [x1 - dx, y1 - dy], [x0 - dx, y0 - dy]], color);
}

function path(points, width, color) {
  for (let i = 1; i < points.length; i++) {
    line(...points[i - 1], ...points[i], width, color);
    if (i < points.length - 1) ellipse(...points[i], width / 2, width / 2, color);
  }
}

function clipped(x, y, w, h, draw) {
  const previous = bounds;
  bounds = [Math.max(previous[0], x * SCALE), Math.max(previous[1], y * SCALE),
    Math.min(previous[2], (x + w) * SCALE), Math.min(previous[3], (y + h) * SCALE)];
  draw();
  bounds = previous;
}

// Original five-column letterforms. Each number encodes one row, left bit first.
const font = {
  A: [14, 27, 17, 17, 31, 17, 17], B: [30, 19, 17, 30, 17, 19, 30],
  C: [15, 24, 16, 16, 16, 24, 15], D: [28, 22, 19, 17, 19, 22, 28],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 24, 16, 23, 17, 25, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 18, 18, 12],
  K: [17, 19, 22, 28, 22, 19, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 31, 21, 17, 17, 17], N: [17, 25, 29, 23, 19, 17, 17],
  O: [14, 27, 17, 17, 17, 27, 14], P: [30, 19, 17, 19, 30, 16, 16],
  Q: [14, 27, 17, 17, 21, 26, 13], R: [30, 19, 17, 19, 30, 22, 19],
  S: [15, 24, 16, 14, 1, 3, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 27, 14], V: [17, 17, 17, 17, 27, 14, 4],
  W: [17, 17, 17, 21, 31, 27, 17], X: [17, 27, 14, 4, 14, 27, 17],
  Y: [17, 17, 27, 14, 4, 4, 4], Z: [31, 3, 6, 12, 24, 16, 31],
  '0': [14, 27, 19, 21, 25, 27, 14], '1': [4, 12, 4, 4, 4, 4, 14],
  '2': [14, 27, 1, 6, 12, 24, 31], '3': [30, 3, 1, 14, 1, 3, 30],
  '4': [6, 14, 22, 22, 31, 6, 6], '5': [31, 16, 30, 3, 1, 3, 30],
  '6': [7, 12, 16, 30, 17, 27, 14], '7': [31, 3, 6, 6, 12, 12, 12],
  '8': [14, 27, 17, 14, 17, 27, 14], '9': [14, 27, 17, 15, 1, 6, 28],
  '+': [0, 4, 4, 31, 4, 4, 0], '/': [1, 3, 2, 4, 8, 24, 16],
  '.': [0, 0, 0, 0, 0, 12, 12], "'": [6, 6, 4, 0, 0, 0, 0],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

function advance(char) {
  return char === ' ' ? 4 : char === "'" || char === '.' ? 4 : 6;
}

function textWidth(value, sx) {
  return ([...value].reduce((width, char) => width + advance(char), 0) - 1) * sx;
}

function letters(value, x, y, sx, sy, color = ink) {
  for (const char of value) {
    const glyph = font[char === 'Á' ? 'A' : char];
    if (!glyph) throw new Error(`Missing glyph for ${char}`);
    for (let row = 0; row < 7; row++) {
      for (let column = 0; column < 5; column++) {
        if (glyph[row] & (16 >> column)) rect(x + column * sx, y + row * sy, sx, sy, color);
      }
    }
    if (char === 'Á') {
      rect(x + 3 * sx, y - 2 * sy, sx, sy, color);
      rect(x + 2 * sx, y - sy, sx, sy, color);
    }
    x += advance(char) * sx;
  }
}

function lines(values, x, y, sx, sy, leading, color = ink) {
  values.forEach((value, index) => letters(value, x, y + index * leading, sx, sy, color));
}

function screenBand(x, y, w, h, color, spacing) {
  for (let row = 0; row < h; row += spacing) {
    for (let col = (row / spacing % 2) * spacing / 2; col < w; col += spacing) {
      rect(x + col, y + row, 1, 1, color);
    }
  }
}

function spainIllustration() {
  clipped(503, 172, 477, 417, () => {
    rect(503, 172, 477, 417, rust);
    screenBand(515, 181, 456, 270, [192, 63, 44], 6);
    ellipse(760, 344, 193, 156, gold);
    ellipse(760, 344, 174, 140, [255, 202, 105]);
    for (let i = 0; i < 7; i++) {
      const y = 198 + i * 8;
      const half = 185 * Math.sqrt(1 - ((y - 344) / 155) ** 2);
      rect(760 - half, y, half * 2, 1, [238, 156, 71]);
    }

    // The flag, pediment, and columns evoke the Congress of Deputies in Madrid.
    rect(712, 224, 2, 38, dusk);
    polygon([[714, 225], [731, 222], [750, 227], [765, 224], [765, 242], [749, 246], [730, 240], [714, 243]], dusk);
    polygon([[714, 230], [731, 227], [750, 232], [765, 229], [765, 237], [749, 241], [730, 235], [714, 238]], gold);
    polygon([[503, 389], [555, 362], [884, 353], [980, 401], [980, 589], [503, 589]], [128, 39, 42]);
    rect(503, 370, 91, 127, [163, 68, 53]);
    rect(503, 375, 91, 7, cream);
    rect(503, 402, 92, 3, [219, 117, 71]);
    for (let x = 513; x < 589; x += 20) {
      rect(x, 415, 10, 26, dusk);
      rect(x + 2, 415, 2, 23, gold);
    }
    polygon([[539, 350], [714, 255], [903, 350]], dusk);
    polygon([[553, 347], [714, 263], [884, 347]], cream);
    polygon([[574, 343], [714, 274], [858, 343]], [203, 91, 58]);
    polygon([[591, 338], [714, 281], [840, 338]], [225, 124, 69]);
    path([[543, 350], [714, 257], [897, 350]], 3, [255, 235, 179]);
    path([[581, 342], [714, 276], [853, 342]], 1.5, dusk);
    ellipse(713, 313, 17, 17, dusk);
    ellipse(713, 313, 13, 13, gold);
    polygon([[705, 311], [708, 307], [713, 311], [718, 307], [721, 311], [719, 319], [707, 319]], rust);
    for (let x = 617; x < 689; x += 11) {
      const y = 335 - (x - 617) * 0.34;
      line(x, 337, x + 6, y, 1.5, rust);
      line(1430 - x, 337, 1424 - x, y, 1.5, rust);
    }
    rect(554, 348, 338, 13, cream);
    rect(549, 358, 348, 6, dusk);
    rect(564, 365, 321, 9, gold);
    rect(572, 374, 304, 115, [141, 50, 46]);
    for (let x = 584; x <= 844; x += 50) {
      rect(x, 375, 29, 7, [255, 230, 171]);
      polygon([[x + 4, 382], [x + 25, 382], [x + 23, 472], [x + 1, 472]], [246, 181, 102]);
      polygon([[x + 5, 382], [x + 12, 382], [x + 9, 472], [x + 2, 472]], cream);
      for (let flute = 15; flute <= 22; flute += 4) {
        line(x + flute, 387, x + flute - 2, 467, 1, [187, 87, 56]);
      }
      rect(x, 472, 29, 7, cream);
    }
    for (let step = 0; step < 6; step++) {
      const x = 557 - step * 12;
      const y = 480 + step * 9;
      rect(x, y, 333 + step * 24, 9, step % 2 ? [213, 103, 64] : [232, 139, 78]);
      rect(x, y, 333 + step * 24, 2, cream);
    }

    polygon([[503, 559], [572, 549], [780, 557], [980, 530], [980, 589], [503, 589]], dusk);
    screenBand(509, 565, 461, 23, [177, 71, 58], 5);
    polygon([[589, 570], [743, 532], [948, 545], [980, 580], [879, 589], [666, 589]], [68, 29, 36]);

    // The paper passes behind the front lip of the slot.
    polygon([[687, 470], [873, 441], [957, 476], [764, 513]], cream);
    polygon([[687, 470], [764, 513], [764, 589], [687, 548]], deepTeal);
    polygon([[764, 513], [957, 476], [957, 566], [866, 589], [764, 589]], teal);
    polygon([[718, 473], [865, 451], [918, 476], [765, 504]], [237, 164, 92]);
    polygon([[751, 481], [854, 462], [881, 472], [775, 493]], deepTeal);

    polygon([[757, 379], [852, 359], [878, 472], [775, 491]], [77, 36, 38]);
    polygon([[746, 374], [840, 354], [869, 473], [775, 491]], paper);
    polygon([[749, 377], [786, 369], [801, 425], [763, 434]], cream);
    path([[767, 397], [773, 416], [792, 412], [787, 393], [767, 397]], 2.3, dusk);
    path([[773, 403], [781, 408], [798, 386]], 4, rust);
    for (let i = 0; i < 3; i++) {
      line(799 + i * 3, 391 + i * 11, 834 + i * 3, 383 + i * 11, 2, [168, 116, 92]);
    }
    line(766, 445, 852, 426, 2, [193, 133, 97]);
    line(769, 456, 855, 438, 2, [193, 133, 97]);
    polygon([[751, 487], [775, 491], [881, 472], [879, 477], [774, 498]], dusk);
    line(764, 513, 956, 476, 2, [255, 233, 170]);
    line(764, 515, 764, 589, 2, [12, 43, 51]);
    path([[782, 579], [782, 527], [940, 496], [940, 551], [798, 584]], 1.5, [96, 154, 147]);
    for (let i = 0; i < 7; i++) {
      line(698 + i * 8, 493 + i * 4, 698 + i * 8, 544 + i * 4, 1, [49, 104, 105]);
    }
    polygon([[844, 533], [867, 528], [867, 550], [844, 555]], rust);
    polygon([[844, 539], [867, 534], [867, 544], [844, 549]], gold);
  });
}

function ukraineIllustration() {
  clipped(203, 623, 139, 61, () => {
    rect(203, 623, 139, 61, deepTeal);
    polygon([[203, 642], [223, 634], [248, 643], [272, 631], [290, 650], [321, 644], [342, 654], [342, 684], [203, 684]], [48, 109, 113]);
    polygon([[203, 669], [222, 655], [245, 655], [259, 668], [281, 668], [300, 653], [310, 660], [342, 656], [342, 684], [203, 684]], [69, 130, 130]);
    screenBand(205, 627, 137, 58, [83, 142, 138], 5);
    const front = [[248, 622], [255, 632], [253, 640], [269, 648], [264, 656], [276, 666], [271, 677], [281, 685]];
    for (let i = 1; i < front.length; i++) {
      const [x, y] = front[i - 1];
      const [x1, y1] = front[i];
      line(x, y, (x + x1) / 2, (y + y1) / 2, 2, gold);
    }
    rect(297, 634, 28, 10, [120, 180, 196]);
    rect(297, 644, 28, 10, gold);
  });
}

function opecIllustration() {
  clipped(523, 623, 139, 61, () => {
    rect(523, 623, 139, 61, [247, 190, 117]);
    screenBand(525, 625, 137, 59, [206, 132, 75], 5);
    polygon([[525, 681], [575, 665], [652, 651], [672, 672], [613, 684]], [221, 148, 83]);
    for (const [x, y, w, h, color] of [[617, 627, 31, 42, dusk], [592, 635, 33, 45, rust], [558, 641, 37, 44, deepTeal]]) {
      ellipse(x + w / 2, y + h - 6, w / 2, 7, color);
      rect(x, y + 5, w, h - 11, color);
      rect(x + 4, y + 8, 4, h - 15, [189, 111, 77]);
      rect(x, y + 16, w, 2, ink);
      rect(x, y + h - 15, w, 2, ink);
      ellipse(x + w / 2, y + 5, w / 2, 6, cream);
      ellipse(x + w / 2, y + 5, w / 2 - 4, 3, color);
    }
    polygon([[544, 628], [548, 635], [551, 640], [550, 646], [545, 648], [540, 645], [539, 641]], dusk);
  });
}

function taiwanIllustration() {
  clipped(841, 623, 139, 61, () => {
    rect(841, 623, 139, 61, [215, 225, 207]);
    screenBand(843, 626, 137, 59, [131, 176, 164], 5);
    polygon([[841, 623], [880, 623], [872, 631], [878, 637], [865, 643], [866, 651], [852, 650], [841, 663]], teal);
    polygon([[892, 639], [900, 630], [909, 627], [911, 635], [908, 643], [906, 651], [901, 658], [898, 670], [892, 675], [886, 666], [885, 655]], deepTeal);
    line(899, 639, 891, 666, 2, [85, 145, 130]);
    ellipse(879, 657, 1.4, 2.3, teal);
    polygon([[927, 632], [968, 632], [968, 655], [948, 655], [937, 665], [938, 655], [927, 655]], rust);
    for (let x = 937; x <= 957; x += 10) ellipse(x, 643, 2, 2, cream);
  });
}

function karachiIllustration() {
  clipped(350, 830, 150, 146, () => {
    const sand = [232, 170, 115];
    rect(350, 830, 150, 146, [243, 205, 151]);
    screenBand(352, 833, 148, 119, sand, 5);
    polygon([[350, 891], [366, 891], [366, 865], [389, 865], [389, 891], [411, 891], [411, 850], [432, 850], [432, 902], [457, 902], [457, 873], [474, 873], [474, 898], [500, 898], [500, 976], [350, 976]], sand);
    polygon([[350, 951], [373, 944], [385, 927], [409, 936], [426, 913], [440, 921], [461, 903], [478, 917], [500, 915], [500, 976], [350, 976]], [191, 105, 73]);
    polygon([[350, 949], [386, 930], [421, 948], [456, 939], [500, 954], [500, 976], [350, 976]], dusk);
    polygon([[365, 917], [400, 883], [431, 895], [414, 924], [388, 929]], [252, 224, 174]);
    polygon([[365, 917], [388, 929], [414, 924], [414, 937], [388, 942], [365, 930]], rust);
    polygon([[414, 924], [431, 895], [433, 910], [414, 937]], [127, 63, 56]);
    path([[381, 910], [393, 911], [403, 902], [414, 908]], 2, dusk);
    polygon([[423, 935], [463, 916], [490, 928], [478, 942], [445, 949]], cream);
    polygon([[423, 935], [445, 949], [478, 942], [478, 953], [445, 961], [423, 947]], rust);
    polygon([[478, 942], [490, 928], [490, 939], [478, 953]], [127, 63, 56]);
    path([[448, 930], [457, 934], [468, 929], [480, 934]], 2, dusk);
    for (const [x, y] of [[370, 945], [387, 955], [409, 947], [450, 965], [484, 956]]) {
      polygon([[x, y], [x + 9, y - 4], [x + 16, y + 2], [x + 7, y + 6]], sand);
    }
  });
}

function racingIllustration() {
  clipped(830, 830, 150, 146, () => {
    rect(830, 830, 150, 146, deepTeal);
    screenBand(831, 833, 149, 142, [47, 102, 106], 5);
    polygon([[830, 915], [954, 830], [980, 830], [980, 907], [888, 976], [830, 976]], [40, 56, 63]);
    line(830, 911, 948, 830, 2, [99, 160, 151]);
    line(857, 976, 980, 888, 3, [103, 169, 156]);
    line(877, 976, 980, 902, 2, [190, 129, 96]);
    for (let i = 0; i < 7; i++) {
      const x = 838 + i * 9;
      const y = 882 - i * 6;
      line(x, y, x, y + 12, 1, cream);
      ellipse(x, y, 1.9, 1.9, cream);
    }
    polygon([[840, 950], [854, 911], [917, 876], [946, 876], [961, 886], [926, 932], [872, 956]], [18, 40, 46]);
    for (const [x, y, w, h] of [[864, 922, 12, 8], [897, 935, 12, 8], [915, 882, 10, 6], [945, 902, 10, 6]]) {
      ellipse(x, y, w, h, ink);
      ellipse(x - 1, y - 1, w - 3, h - 2, [44, 52, 57]);
      ellipse(x, y, 4, 3, [129, 145, 139]);
    }
    polygon([[855, 935], [869, 924], [874, 912], [889, 903], [898, 906], [923, 891], [934, 886], [949, 889], [931, 899], [915, 916], [907, 930], [894, 936], [883, 932], [870, 944]], [85, 183, 170]);
    polygon([[871, 933], [886, 917], [895, 915], [917, 902], [932, 890], [937, 891], [922, 906], [906, 916], [890, 928], [879, 938]], paper);
    polygon([[879, 920], [881, 911], [892, 906], [902, 909], [901, 915], [893, 922], [884, 925]], deepTeal);
    ellipse(890, 914, 5, 4, gold);
    polygon([[845, 934], [853, 928], [876, 941], [871, 947], [861, 947]], [212, 81, 55]);
    polygon([[922, 879], [930, 873], [956, 887], [952, 895], [942, 892]], [212, 81, 55]);
    line(832, 962, 853, 948, 2, gold);
    line(837, 968, 857, 954, 1, [114, 166, 153]);
    line(899, 947, 916, 936, 2, gold);
  });
}

function draw() {
  rect(0, 0, SIZE, SIZE, paper);
  rect(44, 39, 936, 4, ink);
  letters('WORLD BRIEF', 43, 61, 10.65, 10, ink);
  const date = 'SUN 29 NOV 2026';
  const dateWidth = textWidth(date, 2.9) + 16;
  const dateX = 980 - dateWidth;
  rect(dateX, 92, dateWidth, 39, rust);
  letters(date, dateX + 8, 99, 2.9, 3.5, paper);
  rect(44, 149, 936, 3, ink);
  rect(44, 149, 133, 3, rust);

  letters('SPAIN / ELECTION', 44, 176, 3, 3, rust);
  letters('PP AND VOX', 42, 213, 7.9, 9.8);
  letters('WIN A SEAT', 42, 294, 7.9, 9.8);
  letters('MAJORITY', 42, 375, 9.2, 9.8, rust);
  letters('SÁNCHEZ CONCEDES', 44, 459, 2.95, 2.8);
  const ppSeats = 132;
  const voxSeats = 52;
  const seatsWon = ppSeats + voxSeats;
  const chamberSeats = 350;
  const majority = 176;
  const barWidth = 415;
  const seatX = seats => 44 + barWidth * seats / chamberSeats;
  const majorityX = seatX(majority);
  const threshold = `${majority} MAJORITY`;
  const margin = `+${seatsWon - majority} SEATS`;

  rect(44, 489, barWidth, 1, rule);
  letters(`${seatsWon} / ${chamberSeats} SEATS`, 44, 497, 3.55, 4.1);
  letters(`PP ${ppSeats}`, 44, 532, 2.6, 2.45, teal);
  letters('+', 149, 532, 2.6, 2.45, muted);
  letters(`VOX ${voxSeats}`, 171, 532, 2.6, 2.45, rust);
  rect(44, 555, barWidth, 13, [221, 205, 180]);
  rect(44, 555, seatX(ppSeats) - 44, 13, teal);
  rect(seatX(ppSeats), 555, seatX(seatsWon) - seatX(ppSeats), 13, rust);
  rect(44, 568, barWidth, 2, rule);
  rect(majorityX, 568, seatX(seatsWon) - majorityX, 5, rust);
  rect(majorityX - 1.5, 551, 3, 24, ink);
  letters(threshold, majorityX - textWidth(threshold, 2.2) / 2, 578, 2.2, 2.25);
  letters(margin, seatX(chamberSeats) - textWidth(margin, 2.4), 578, 2.4, 2.25, rust);
  spainIllustration();

  rect(44, 606, 936, 3, ink);
  rect(353, 623, 2, 175, rule);
  rect(673, 623, 2, 175, rule);
  ukraineIllustration();
  opecIllustration();
  taiwanIllustration();
  letters('UKRAINE', 44, 628, 3, 3, teal);
  letters('OPEC+', 366, 628, 3, 3, rust);
  letters('TAIWAN', 686, 628, 3, 3, teal);
  lines(['ZELENSKYY SAYS', 'UKRAINE IS READY', 'TO PAUSE ALONG', 'CURRENT FRONT LINE'], 44, 693, 2.87, 3.1, 25.5);
  lines(['FUTURE OUTPUT', 'TARGETS UP FOR', 'REVIEW IN', 'JUNE 2027'], 366, 693, 3.02, 3.1, 25.5);
  lines(['BEIJING RENEWS', 'UNIFICATION CALL', "AFTER SATURDAY'S", 'LOCAL VOTE'], 686, 693, 3.02, 3.1, 25.5);

  rect(44, 813, 936, 2, ink);
  rect(512, 830, 2, 146, rule);
  karachiIllustration();
  racingIllustration();
  letters('KARACHI', 44, 831, 3, 3, rust);
  lines(['COLLAPSE TOLL', 'RISES TO 16', 'ON SUNDAY'], 44, 861, 3.7, 3.9, 32);
  letters('BUILDING FELL WEDNESDAY', 44, 961, 2.07, 2, muted);
  letters('FORMULA 1', 528, 831, 3, 3, teal);
  lines(['KIMI ANTONELLI', 'WINS QATAR', 'GRAND PRIX'], 528, 861, 3.25, 3.9, 32);
  letters('LUSAIL / QATAR', 528, 959, 2.55, 2.4, muted);
  rect(44, 989, 936, 3, ink);
}

function encodePng(deflateSync) {
  const crcTable = new Uint32Array(256);
  for (let index = 0; index < crcTable.length; index++) {
    let crc = index;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    crcTable[index] = crc >>> 0;
  }

  function chunk(name, bytes) {
    const result = Buffer.alloc(bytes.length + 12);
    result.writeUInt32BE(bytes.length, 0);
    result.write(name, 4, 4, 'ascii');
    bytes.copy(result, 8);
    let crc = 0xffffffff;
    for (let i = 4; i < result.length - 4; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ result[i]) & 255];
    result.writeUInt32BE((crc ^ 0xffffffff) >>> 0, result.length - 4);
    return result;
  }

  const stride = SIZE * 3;
  const scanlines = Buffer.alloc((stride + 1) * SIZE);
  let previous = Buffer.alloc(stride);
  let current = Buffer.alloc(stride);
  for (let y = 0; y < SIZE; y++) {
    const offset = y * (stride + 1);
    for (let x = 0; x < stride; x++) {
      const source = y * 2 * SIDE * 3 + Math.floor(x / 3) * 6 + x % 3;
      current[x] = (pixels[source] + pixels[source + 3] + pixels[source + SIDE * 3] + pixels[source + SIDE * 3 + 3] + 2) >> 2;
    }
    let subScore = 0;
    let upScore = 0;
    for (let x = 0; x < stride; x++) {
      const sub = Math.abs(current[x] - (x < 3 ? 0 : current[x - 3]));
      const up = Math.abs(current[x] - previous[x]);
      subScore += Math.min(sub, 256 - sub);
      upScore += Math.min(up, 256 - up);
    }
    const useSub = subScore <= upScore;
    scanlines[offset] = useSub ? 1 : 2;
    for (let x = 0; x < stride; x++) {
      const predictor = useSub ? (x < 3 ? 0 : current[x - 3]) : previous[x];
      scanlines[offset + x + 1] = (current[x] - predictor) & 255;
    }
    [previous, current] = [current, previous];
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(SIZE, 0);
  header.writeUInt32BE(SIZE, 4);
  header[8] = 8;
  header[9] = 2; // Truecolor RGB, eight bits per channel.
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

async function main() {
  const [{ mkdirSync, writeFileSync }, { join }, { deflateSync }] = await Promise.all([
    import('node:fs'), import('node:path'), import('node:zlib'),
  ]);
  draw();
  const png = encodePng(deflateSync);
  if (png.length >= 1024 * 1024) throw new Error(`PNG exceeds the 1 MiB limit (${png.length} bytes)`);
  const directory = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'entry.png'), png);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
