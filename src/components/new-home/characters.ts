/**
 * The eight characters. Pure strings, so the server can draw them before any script runs.
 * `.lid` closes for a blink or at night, `.pu` is a pupil that follows the pointer.
 */
const INK = "#1a0f1f";

const eye = (x: number, y: number, r: number, pupil: number) =>
  `<g class="lid"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pu" data-x="${x}" data-y="${y}" data-m="${r - pupil - 1}" cx="${x}" cy="${y}" r="${pupil}" fill="${INK}"/></g>`;

const line = (d: string, width = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const dome = (w: number, h: number, color: string, r = w / 2) => `<path fill="${color}" d="M0 ${h + 70}V${r}A${w / 2} ${r} 0 0 1 ${w} ${r}V${h + 70}Z"/>`;

const petals = ["#ffd02e", "#ff5a3c", "#7fd6ff", "#c79bff", "#ff8fc4"]
  .map((c, i) => `<circle cx="${[14, 48, 105, 162, 196][i]}" cy="${[82, 24, 0, 24, 82][i]}" r="46" fill="${c}"/>`)
  .join("");

export type Box = readonly [number, number, number, number];

export const BLUE = 0;
export const LIME = 2;
export const DOG = 4;
export const SMILEY = 6;

export const CHARACTERS: { width: number; says: string; art: string }[] = [
  {
    width: 190,
    says: "I want to build great things, great ecosystems, great people.",
    art:
      dome(190, 420, "#3d6bff") +
      eye(62, 118, 30, 13) +
      eye(130, 118, 30, 13) +
      line("M62 118m-37 0a37 37 0 1 0 74 0a37 37 0 1 0 -74 0M130 118m-37 0", 8) +
      line("M130 118m-37 0a37 37 0 1 0 74 0a37 37 0 1 0 -74 0", 8) +
      line("M72 190Q96 206 124 188"),
  },
  {
    width: 210,
    says: "I use this coloring app called Lake, and I color often.",
    art:
      petals +
      dome(210, 350, "#ffb3d6") +
      eye(72, 128, 22, 12) +
      eye(138, 128, 22, 12) +
      `<circle cx="42" cy="172" r="17" fill="#ff6f9f"/><circle cx="168" cy="172" r="17" fill="#ff6f9f"/><path d="M72 170H138A33 33 0 0 1 72 170Z" fill="${INK}"/>`,
  },
  {
    width: 230,
    says: "I love spending time studying the people leading these products.",
    art: dome(230, 395, "#c8f04a", 90) + eye(70, 118, 52, 27) + eye(160, 118, 52, 27) + line("M100 200H130"),
  },
  {
    width: 128,
    says: "In everything I do, I love to do it well.",
    art:
      `<path fill="#ff8fc4" d="M0 525V40Q0 0 40 0H88Q128 0 128 40V525Z"/>` +
      eye(38, 92, 18, 9) +
      eye(92, 92, 18, 9) +
      line("M18 60H56M74 50L112 36", 9) +
      line("M46 146H88"),
  },
  {
    width: 270,
    says: "I love pets.",
    art:
      `<path data-ear fill="#8a3b12" d="M34 48C-34 44-44 150 0 186C32 176 46 110 58 72Z"/><path fill="#8a3b12" d="M236 48C304 44 314 150 270 186C238 176 224 110 212 72Z"/><path fill="#ff9a3c" d="M28 310V104C28 36 78 8 135 8S242 36 242 104V310Z"/>` +
      eye(92, 88, 21, 12) +
      eye(178, 88, 21, 12) +
      `<path d="M108 176H162V206A27 27 0 0 1 108 206Z" fill="#ff5a78"/><path d="M135 176V206" stroke="#c42f52" stroke-width="5" stroke-linecap="round"/><ellipse cx="135" cy="126" rx="29" ry="20" fill="${INK}"/>` +
      line("M135 142V160M84 158Q110 186 135 162Q160 186 186 158"),
  },
  {
    width: 190,
    says: "I think that I am also a workaholic.",
    art:
      `<path fill="#ff4b33" d="M0 335V62L32 0L64 44L95 0L126 44L158 0L190 62V335Z"/>` +
      eye(60, 116, 25, 10) +
      eye(130, 116, 25, 10) +
      `<path d="M32 88H88V114H32ZM102 88H158V114H102Z" fill="#ff4b33"/>` +
      line("M35 114H85M105 114H155M42 152Q60 162 78 152M112 152Q130 162 148 152") +
      line("M66 196L82 186L98 196L114 186L130 196"),
  },
  {
    width: 236,
    says: "I work all round.",
    art:
      `<circle cx="118" cy="118" r="118" fill="#ffd02e"/><path fill="#ffd02e" d="M40 200H196V292H40Z"/>` +
      eye(80, 98, 19, 10) +
      eye(156, 98, 19, 10) +
      line("M70 142Q118 196 166 142", 8),
  },
  {
    width: 200,
    says: "I want to be part of the people shaping the way people experience life.",
    art:
      dome(200, 200, "#7fd6ff") + eye(100, 84, 40, 19) + `<path d="M58 142H142A42 42 0 0 1 58 142Z" fill="${INK}"/><path d="M70 142H130V154H70Z" fill="#fff"/>`,
  },
];

/** The order the hero character changes in, with the crop that shows each one's head. */
export const HEADS: readonly (readonly [number, Box])[] = [
  [1, [-50, -52, 310, 287]],
  [7, [-8, -8, 216, 200]],
  [LIME, [-8, -4, 246, 228]],
  [5, [-14, -4, 218, 202]],
  [DOG, [-40, -8, 350, 260]],
  [SMILEY, [-10, -6, 256, 237]],
  [BLUE, [-8, -6, 206, 206]],
  [3, [-36, -4, 200, 185]],
];

/** Contact row: which character, and how tall it stands against its width. */
export const CAST: readonly (readonly [number, number])[] = [
  [BLUE, 1.551],
  [3, 2.065],
  [DOG, 0.863],
  [5, 1.275],
  [SMILEY, 0.893],
];

export const castBox = (who: number, ratio: number): Box => {
  const width = who === DOG ? 342 : CHARACTERS[who].width;
  return [who === DOG ? -36 : 0, 0, width, Math.round(width * ratio)];
};

export const characterSvg = (who: number, box: Box) =>
  `<svg viewBox="${box.join(" ")}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${CHARACTERS[who].art}</svg>`;
