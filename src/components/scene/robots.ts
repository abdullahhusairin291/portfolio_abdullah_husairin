// Voxel robot heads. Each head is a box of cells (optionally with cut corners), hollowed to its surface,
// with a face drawn on the front plane from a character map:
//   #  ink, flush        .  recess (socket one cell deep)
//   r  red, flush        R  red, sticking out one cell (eyes, lights)
//   =  ink, sticking out (brows, grilles)
// Rows run top to bottom and must be exactly `w` characters wide.
// `eyes` and `mouth` name face rows (first and last, inclusive): red cells in the eye rows blink,
// every cell in the mouth rows moves and lights up while the robot talks.

// part: 0 plain, 1 mouth, 2 eye, 3 back wall. box: the head's extent in local units, antenna and ears included.
export type Formation = {
  pos: Float32Array;
  red: Uint8Array;
  part: Uint8Array;
  box: { minX: number; maxX: number; minY: number; maxY: number };
};

export type RobotSpec = {
  w: number;
  h: number;
  d: number;
  face: string[];
  round?: number;
  antenna?: 0 | 1 | 2;
  ears?: boolean;
  eyes: [number, number];
  mouth: [number, number];
};

type Cell = { x: number; y: number; z: number; red: boolean; prio: number; part: number };

export function robot(count: number, spec: RobotSpec, cell: number): Formation {
  const { w, h, d, face, round = 0, antenna = 0, ears = false, eyes, mouth } = spec;
  const cut = (x: number, y: number) => Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) < round;
  const inside = (x: number, y: number, z: number) =>
    x >= 0 && x < w && y >= 0 && y < h && z >= 0 && z < d && !cut(x, y);

  const cells = new Map<string, Cell>();
  const put = (x: number, y: number, z: number, red: boolean, prio: number, part = 0) => {
    const k = `${x},${y},${z}`;
    const prev = cells.get(k);
    if (!prev || prio <= prev.prio) cells.set(k, { x, y, z, red, prio, part });
  };
  const drop = (x: number, y: number, z: number) => cells.delete(`${x},${y},${z}`);

  const interior: Cell[] = [];
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++)
      for (let z = 0; z < d; z++) {
        if (!inside(x, y, z)) continue;
        const surface =
          !inside(x - 1, y, z) || !inside(x + 1, y, z) || !inside(x, y - 1, z) ||
          !inside(x, y + 1, z) || !inside(x, y, z - 1) || !inside(x, y, z + 1);
        if (!surface) {
          interior.push({ x, y, z, red: false, prio: 9, part: 0 });
          continue;
        }
        const prio = z === d - 1 ? 0 : z === 0 || y === 0 ? 3 : 2;
        put(x, y, z, false, prio, z === 0 ? 3 : 0);
      }

  // Face on the front plane.
  const fz = d - 1;
  for (let row = 0; row < h; row++) {
    const y = h - 1 - row;
    const line = face[row] ?? "";
    const isMouth = row >= mouth[0] && row <= mouth[1];
    const isEyes = row >= eyes[0] && row <= eyes[1];
    for (let x = 0; x < w; x++) {
      if (!inside(x, y, fz)) continue;
      const ch = line[x] ?? "#";
      const red = ch === "r" || ch === "R";
      const part = isMouth ? 1 : isEyes && red ? 2 : 0;
      if (ch === ".") {
        drop(x, y, fz);
        put(x, y, fz - 1, false, 1, part);
      } else if (red) {
        put(x, y, fz, true, 0, part);
        if (ch === "R") put(x, y, fz + 1, true, 0, part);
      } else if (ch === "=") {
        put(x, y, fz + 1, false, 0, part);
      } else if (part) {
        put(x, y, fz, false, 0, part);
      }
    }
  }

  // Antennas: a stalk from the top with a red light.
  const mz = Math.floor(d / 2);
  const stalks = antenna === 1 ? [Math.floor(w / 2)] : antenna === 2 ? [Math.floor(w / 4), w - 1 - Math.floor(w / 4)] : [];
  for (const ax of stalks) {
    for (let k = 0; k < 3; k++) put(ax, h + k, mz, false, 1);
    put(ax, h + 3, mz, true, 1);
  }

  // Ears: a block on each side with a red bolt.
  if (ears) {
    const my = Math.floor(h / 2);
    for (const side of [-1, w]) {
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) put(side, my + dy, mz + dz, false, 2);
      put(side < 0 ? -2 : w + 1, my, mz, true, 2);
    }
  }

  const list = [...cells.values()].sort((a, b) => a.prio - b.prio);
  // Not enough surface: hide the rest inside the head. Too many: the back goes first.
  let k = 0;
  while (list.length < count) list.push(interior.length ? interior[k++ % interior.length] : list[k++ % list.length]);

  const pos = new Float32Array(count * 3);
  const red = new Uint8Array(count);
  const part = new Uint8Array(count);
  const box = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  for (let i = 0; i < count; i++) {
    const c = list[i];
    const x = (c.x - (w - 1) / 2) * cell;
    const y = (c.y - (h - 1) / 2) * cell;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = (c.z - (d - 1) / 2) * cell;
    red[i] = c.red ? 1 : 0;
    part[i] = c.part;
    box.minX = Math.min(box.minX, x - cell / 2);
    box.maxX = Math.max(box.maxX, x + cell / 2);
    box.minY = Math.min(box.minY, y - cell / 2);
    box.maxY = Math.max(box.maxY, y + cell / 2);
  }
  return { pos, red, part, box };
}

// The head seen straight on, as rows of characters: "#" ink, "r" red, "." a recess, " " empty.
// The splash screen draws its 2D robot from this, so it matches the 3D one.
export function frontView(spec: RobotSpec): string[] {
  const { w, h, face, round = 0, antenna = 0, ears = false } = spec;
  const ox = ears ? 2 : 0;
  const oy = antenna ? 4 : 0;
  const grid = Array.from({ length: h + oy }, () => Array<string>(w + ox * 2).fill(" "));
  const cut = (x: number, y: number) => Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) < round;
  for (let row = 0; row < h; row++)
    for (let x = 0; x < w; x++) {
      if (cut(x, h - 1 - row)) continue;
      const ch = face[row]?.[x] ?? "#";
      grid[oy + row][ox + x] = ch === "." ? "." : ch === "r" || ch === "R" ? "r" : "#";
    }
  const stalks = antenna === 1 ? [Math.floor(w / 2)] : antenna === 2 ? [Math.floor(w / 4), w - 1 - Math.floor(w / 4)] : [];
  for (const ax of stalks) {
    grid[0][ox + ax] = "r";
    for (let k = 1; k < 4; k++) grid[k][ox + ax] = "#";
  }
  if (ears) {
    const mid = oy + (h - 1 - Math.floor(h / 2));
    for (const r of [mid - 1, mid, mid + 1]) {
      grid[r][1] = "#";
      grid[r][ox + w] = "#";
    }
    grid[mid][0] = "r";
    grid[mid][ox + w + 1] = "r";
  }
  return grid.map((r) => r.join(""));
}

// One head per section, in page order.
export const heads: RobotSpec[] = [
  // Intro: the classic. Square eyes, grille mouth, one antenna, ears.
  {
    w: 14, h: 13, d: 10, antenna: 1, ears: true, eyes: [4, 5], mouth: [8, 9],
    face: [
      "##############",
      "##############",
      "##==######==##",
      "##############",
      "##RR######RR##",
      "##RR######RR##",
      "##############",
      "##############",
      "###.#.#.#.#.##",
      "###.#.#.#.#.##",
      "##############",
      "##############",
      "##############",
    ],
  },
  // About: a visor across the eyes, two antennas, cut corners.
  {
    w: 13, h: 12, d: 10, antenna: 2, round: 2, eyes: [4, 4], mouth: [8, 8],
    face: [
      "#############",
      "#############",
      "#############",
      "#...........#",
      "#..R.....R..#",
      "#...........#",
      "#############",
      "#############",
      "####=====####",
      "#############",
      "#############",
      "#############",
    ],
  },
  // Experience: tall and narrow to fit the column gap. One eye, a vertical grille.
  {
    w: 7, h: 17, d: 7, antenna: 1, eyes: [3, 3], mouth: [7, 13],
    face: [
      "#######",
      "#######",
      "##...##",
      "##.R.##",
      "##...##",
      "#######",
      "#######",
      "###.###",
      "#######",
      "###.###",
      "#######",
      "###.###",
      "#######",
      "###.###",
      "#######",
      "#######",
      "#######",
    ],
  },
  // Work: a wide screen-face with a pixel smile.
  {
    w: 18, h: 11, d: 8, ears: true, eyes: [3, 4], mouth: [6, 7],
    face: [
      "##################",
      "#................#",
      "#................#",
      "#...rr......rr...#",
      "#...rr......rr...#",
      "#................#",
      "#...r........r...#",
      "#....rrrrrrrr....#",
      "#................#",
      "##################",
      "##################",
    ],
  },
  // Clients: round head, big ring eyes.
  {
    w: 13, h: 13, d: 11, round: 3, antenna: 2, eyes: [4, 4], mouth: [8, 8],
    face: [
      "#############",
      "#############",
      "#############",
      "##===###===##",
      "##.R.###.R.##",
      "##===###===##",
      "#############",
      "#############",
      "####.....####",
      "#############",
      "#############",
      "#############",
      "#############",
    ],
  },
  // Stack: a cube head with </> on an LED mouth.
  {
    w: 13, h: 13, d: 13, ears: true, eyes: [3, 3], mouth: [6, 10],
    face: [
      "#############",
      "#############",
      "###==###==###",
      "###RR###RR###",
      "#############",
      "#############",
      "#...........#",
      "#..r..r..r..#",
      "#.r..r....r.#",
      "#..r.r...r..#",
      "#...........#",
      "#############",
      "#############",
    ],
  },
  // Social: a speaker head. Mesh mouth, small eyes, antenna.
  {
    w: 12, h: 12, d: 9, antenna: 1, round: 1, ears: true, eyes: [3, 3], mouth: [6, 9],
    face: [
      "############",
      "############",
      "############",
      "###R####R###",
      "############",
      "############",
      "##.#.#.#.###",
      "###.#.#.#.##",
      "##.#.#.#.###",
      "###.#.#.#.##",
      "############",
      "############",
    ],
  },
  // Contact: the friendly one. Happy ^ ^ eyes and a smile.
  {
    w: 14, h: 12, d: 10, antenna: 2, round: 1, ears: true, eyes: [2, 3], mouth: [7, 9],
    face: [
      "##############",
      "##############",
      "###R######R###",
      "##R#R####R#R##",
      "##############",
      "##############",
      "##############",
      "###r######r###",
      "####r####r####",
      "#####rrrr#####",
      "##############",
      "##############",
    ],
  },
];
