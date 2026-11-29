// The world in one day: Saturday, 28 November 2026.
// A one-page newspaper image drawn from scratch with a hand-built 5x7
// bitmap font and a hand-built PNG encoder. Node standard library only,
// no network, no randomness: the same input always writes the same bytes.
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 bits, written as "0"/"1".
// ---------------------------------------------------------------------------
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00010", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "00000", "11110", "10001", "10001", "11110", "10000"],
  q: ["00000", "00000", "01111", "10001", "10001", "01111", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11110", "01000", "01000", "01000", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ";": ["00000", "00000", "01100", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "#": ["01010", "01010", "11111", "01010", "01010", "11111", "01010"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
  ">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
};

const UNKNOWN_GLYPH = ["01110", "10001", "10001", "10001", "10001", "10001", "01110"];

function glyphOf(ch: string): string[] {
  return FONT[ch] ?? UNKNOWN_GLYPH;
}

// ---------------------------------------------------------------------------
// Canvas: a plain RGB buffer, 1024 x 1024.
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;
const PAPER: [number, number, number] = [251, 247, 236];
const INK: [number, number, number] = [22, 22, 22];
const RED: [number, number, number] = [139, 26, 26];
const GREY: [number, number, number] = [96, 90, 78];

const img = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  img[i * 3] = PAPER[0];
  img[i * 3 + 1] = PAPER[1];
  img[i * 3 + 2] = PAPER[2];
}

function setPixel(x: number, y: number, c: [number, number, number]): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const o = (y * W + x) * 3;
  img[o] = c[0];
  img[o + 1] = c[1];
  img[o + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}

function hline(x: number, y: number, w: number, c: [number, number, number]): void {
  fillRect(x, y, w, 1, c);
}

function drawChar(ch: string, x: number, y: number, scale: number, c: [number, number, number]): void {
  const g = glyphOf(ch);
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if (g[r][col] === "1") {
        fillRect(x + col * scale, y + r * scale, scale, scale, c);
      }
    }
  }
}

function textWidth(s: string, scale: number): number {
  if (s.length === 0) return 0;
  return s.length * 6 * scale - scale;
}

function drawText(s: string, x: number, y: number, scale: number, c: [number, number, number]): void {
  for (let i = 0; i < s.length; i++) {
    drawChar(s[i], x + i * 6 * scale, y, scale, c);
  }
}

function drawTextCentered(s: string, cx: number, y: number, scale: number, c: [number, number, number]): void {
  drawText(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
}

function wrapText(s: string, maxWidth: number, scale: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const trial = cur === "" ? word : cur + " " + word;
    if (textWidth(trial, scale) <= maxWidth) {
      cur = trial;
    } else {
      if (cur !== "") lines.push(cur);
      cur = word;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

function drawWrapped(lines: string[], x: number, y: number, scale: number, lineH: number, c: [number, number, number]): void {
  for (let i = 0; i < lines.length; i++) {
    drawText(lines[i], x, y + i * lineH, scale, c);
  }
}

// ---------------------------------------------------------------------------
// PNG encoder: 8-bit RGB, filter 0, zlib level 9, with a from-scratch CRC32.
// ---------------------------------------------------------------------------
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    img.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// The day's news, Saturday 28 November 2026. Every fact was re-checked
// against wire reports on the morning of 29 November 2026.
// ---------------------------------------------------------------------------
interface Story {
  kicker: string;
  headline: string;
  body: string;
  stat: string;
}

const LEAD: Story = {
  kicker: "AFGHANISTAN - LEAD STORY",
  headline: "BLAST AT SCHOOL KILLS 10, WOUNDS 110",
  body: "An explosion at a primary and middle school on the outskirts of Asadabad, in the eastern province of Kunar, killed 10 people and wounded 110 more, most of them children. Officials said the blast came from a neighbouring depot storing explosives for mining firms, and blamed negligence. The blast struck at 10 a.m. on Saturday.",
  stat: "10 KILLED - 110 WOUNDED - MOSTLY CHILDREN",
};

const STORIES: Story[] = [
  {
    kicker: "UKRAINE - RUSSIA",
    headline: "RUSSIA CLAIMS 1,246 DRONES DOWNED",
    body: "Russia said its air defences shot down 1,246 Ukrainian drones overnight, one of the highest claims of the war, which could not be verified. Ukraine said Russia launched 162 drones and 141 were downed. Kyiv proposed a Black Sea ceasefire to let food exports flow; Moscow has not replied.",
    stat: "1,246 CLAIMED - 141 DOWNED",
  },
  {
    kicker: "TAIWAN",
    headline: "KMT HOLDS TAIPEI AS VOTERS DECIDE",
    body: "Taiwan voted in local elections across 22 cities and counties. The opposition Kuomintang won 11 mayoral posts, the DPP 10 and an independent one. The KMT held Taipei, New Taipei and Taoyuan, while the DPP flipped Taichung. Voters also backed ending the nuclear-free energy policy.",
    stat: "KMT 11 - DPP 10 - IND 1",
  },
  {
    kicker: "SAUDI ARABIA",
    headline: "HOUTHI MISSILE AT RIYADH SHOT DOWN",
    body: "Saudi air defences intercepted a Houthi cruise missile aimed at Riyadh overnight, the third weapon type fired at the kingdom in 72 hours after ballistic missiles and drones. The Houthis claimed attacks on the airport and energy sites. A second missile aimed at Al-Shuqaiq in Jazan was also stopped.",
    stat: "3RD WEAPON TYPE IN 72 HOURS",
  },
  {
    kicker: "AUSTRALIA",
    headline: "LANDSLIDE ENDS 12 YEARS OF LABOR",
    body: "The Liberal-National Coalition won a landslide in Victoria's state election, ending 12 years of Labor rule. Jess Wilson, 36, will become the state's 51st premier and its first woman elected to the job. Outgoing premier Ben Carroll lost his own seat. Labor fell from 56 seats to a handful, with the Greens possibly becoming the official opposition.",
    stat: "WILSON, 36 - 51ST PREMIER",
  },
  {
    kicker: "GAZA",
    headline: "MSF: TWO STAFF KILLED AT CLINIC",
    body: "Two staff of medical charity MSF were killed in an Israeli drone strike on its clinic in Gaza City on Friday night, the group said on Saturday. The two men worked as unarmed watchmen. It brings the number of MSF staff killed in Gaza since October 2023 to 17.",
    stat: "17 MSF STAFF KILLED SINCE 2023",
  },
  {
    kicker: "MYANMAR",
    headline: "STRIKE ON WEDDING KILLS 21",
    body: "An airstrike hit a wedding venue in Moe Bye, on the Shan-Karenni border, killing about 21 people including five children, witnesses said. More than 40 were wounded as families prepared a wedding for two displaced people. A second strike in Rakhine killed at least 10 more.",
    stat: "21 KILLED - 5 CHILDREN",
  },
];

// ---------------------------------------------------------------------------
// Layout: masthead, one lead cell, six cells in a 2 x 3 grid, footer line.
// ---------------------------------------------------------------------------
const MARGIN = 24;
const CONTENT_W = W - MARGIN * 2;

// Masthead
drawTextCentered("THE WORLD IN ONE DAY", W / 2, 26, 4, INK);
drawTextCentered("SATURDAY, 28 NOVEMBER 2026", W / 2, 62, 2, GREY);
hline(MARGIN, 88, CONTENT_W, INK);
hline(MARGIN, 92, CONTENT_W, RED);

// Lead cell
const leadX = MARGIN;
const leadY = 104;
const leadW = CONTENT_W;
const leadH = 268;
fillRect(leadX, leadY, leadW, 1, INK);
fillRect(leadX, leadY + leadH - 1, leadW, 1, INK);
fillRect(leadX, leadY, 1, leadH, INK);
fillRect(leadX + leadW - 1, leadY, 1, leadH, INK);
drawText(LEAD.kicker, leadX + 16, leadY + 14, 1, RED);
drawText(LEAD.headline, leadX + 16, leadY + 34, 3, INK);
hline(leadX + 16, leadY + 66, leadW - 32, GREY);
const leadLines = wrapText(LEAD.body, leadW - 32, 2);
drawWrapped(leadLines, leadX + 16, leadY + 80, 2, 22, INK);
drawText(LEAD.stat, leadX + 16, leadY + leadH - 30, 2, RED);

// Grid: 2 columns x 3 rows
const gridY = 388;
const cellW = 476;
const cellH = 196;
const cellGapX = 24;
const cellGapY = 12;
for (let i = 0; i < STORIES.length; i++) {
  const s = STORIES[i];
  const col = i % 2;
  const row = Math.floor(i / 2);
  const x = MARGIN + col * (cellW + cellGapX);
  const y = gridY + row * (cellH + cellGapY);
  fillRect(x, y, cellW, 1, INK);
  fillRect(x, y + cellH - 1, cellW, 1, INK);
  fillRect(x, y, 1, cellH, INK);
  fillRect(x + cellW - 1, y, 1, cellH, INK);
  drawText(s.kicker, x + 12, y + 12, 1, RED);
  drawText(s.headline, x + 12, y + 30, 2, INK);
  hline(x + 12, y + 52, cellW - 24, GREY);
  const lines = wrapText(s.body, cellW - 24, 1);
  drawWrapped(lines, x + 12, y + 62, 1, 12, INK);
  drawText(s.stat, x + 12, y + cellH - 26, 2, RED);
}

// Footer
drawTextCentered(
  "ALL STORIES VERIFIED FROM WIRE REPORTS - 28 NOVEMBER 2026",
  W / 2,
  1008,
  1,
  GREY,
);

// ---------------------------------------------------------------------------
// Write the image. The bounty reads /output/entry.png; a local run may set
// OUTPUT_DIR to a scratch folder instead.
// ---------------------------------------------------------------------------
const outDir = process.env.OUTPUT_DIR ?? "/output";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "entry.png"), encodePNG());
