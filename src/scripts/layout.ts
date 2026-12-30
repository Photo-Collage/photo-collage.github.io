// Layout model: a tree of splits. A "row" places children side by side,
// a "col" stacks them. Leaves are photo cells, numbered in reading order.

export type Leaf = { t: 'leaf' };
export type Split = { t: 'row' | 'col'; c: Node[]; s: number[] };
export type Node = Leaf | Split;

export type Rect = { x: number; y: number; w: number; h: number };
export type Divider = {
  rect: Rect; // hit area
  split: Split;
  i: number; // between children i and i+1
  dir: 'row' | 'col';
  span: number; // total length available to the split's children (without gaps)
};

export const L = (): Leaf => ({ t: 'leaf' });

function mk(t: 'row' | 'col', args: (Node | number[])[]): Split {
  let sizes: number[] | null = null;
  if (Array.isArray(args[0]) && typeof (args[0] as number[])[0] === 'number') {
    sizes = args.shift() as number[];
  }
  const c = args as Node[];
  return { t, c, s: sizes ?? c.map(() => 1) };
}
export const R = (...a: (Node | number[])[]) => mk('row', a);
export const C = (...a: (Node | number[])[]) => mk('col', a);

export const grid = (rows: number, cols: number): Node => {
  if (rows === 1 && cols === 1) return L();
  if (rows === 1) return R(...Array.from({ length: cols }, L));
  if (cols === 1) return C(...Array.from({ length: rows }, L));
  return C(...Array.from({ length: rows }, () => R(...Array.from({ length: cols }, L))));
};

export const clone = (n: Node): Node =>
  n.t === 'leaf' ? { t: 'leaf' } : { t: n.t, c: n.c.map(clone), s: [...n.s] };

export const countLeaves = (n: Node): number =>
  n.t === 'leaf' ? 1 : n.c.reduce((a, b) => a + countLeaves(b), 0);

/** Compute leaf rects (reading order) and draggable dividers. */
export function compute(root: Node, area: Rect, gap: number, dividerHit = 12) {
  const cells: Rect[] = [];
  const dividers: Divider[] = [];
  const walk = (n: Node, r: Rect) => {
    if (n.t === 'leaf') {
      cells.push(r);
      return;
    }
    const horiz = n.t === 'row';
    const len = horiz ? r.w : r.h;
    const span = Math.max(0, len - gap * (n.c.length - 1));
    const sum = n.s.reduce((a, b) => a + b, 0);
    let pos = horiz ? r.x : r.y;
    n.c.forEach((child, i) => {
      const size = (span * n.s[i]) / sum;
      const cr: Rect = horiz
        ? { x: pos, y: r.y, w: size, h: r.h }
        : { x: r.x, y: pos, w: r.w, h: size };
      walk(child, cr);
      pos += size;
      if (i < n.c.length - 1) {
        const mid = pos + gap / 2;
        const hw = Math.max(dividerHit, gap) / 2;
        dividers.push({
          rect: horiz
            ? { x: mid - hw, y: r.y, w: hw * 2, h: r.h }
            : { x: r.x, y: mid - hw, w: r.w, h: hw * 2 },
          split: n,
          i,
          dir: n.t,
          span,
        });
        pos += gap;
      }
    });
  };
  walk(root, area);
  return { cells, dividers };
}

export type Template = { id: string; n: number; tree: () => Node };

const T = (id: string, tree: () => Node): Template => ({ id, n: countLeaves(tree()), tree });

export const TEMPLATES: Template[] = [
  T('1', () => L()),

  T('2h', () => R(L(), L())),
  T('2v', () => C(L(), L())),
  T('2h-big', () => R([2, 1], L(), L())),
  T('2v-big', () => C([2, 1], L(), L())),

  T('3h', () => R(L(), L(), L())),
  T('3v', () => C(L(), L(), L())),
  T('3-left', () => R(L(), C(L(), L()))),
  T('3-top', () => C(L(), R(L(), L()))),
  T('3-right', () => R(C(L(), L()), L())),
  T('3-bottom', () => C(R(L(), L()), L())),

  T('4-grid', () => grid(2, 2)),
  T('4-left', () => R([2, 1], L(), C(L(), L(), L()))),
  T('4-top', () => C([2, 1], L(), R(L(), L(), L()))),
  T('4-h', () => R(L(), L(), L(), L())),
  T('4-mason', () => R(C([3, 2], L(), L()), C([2, 3], L(), L()))),

  T('5-top', () => C(R(L(), L()), R(L(), L(), L()))),
  T('5-left', () => R([3, 2], L(), C(L(), L(), L(), L()))),
  T('5-center', () => R([1, 1.4, 1], C(L(), L()), L(), C(L(), L()))),
  T('5-mason', () => R(C([3, 2], L(), L()), C(L(), L(), L()))),

  T('6-grid', () => grid(2, 3)),
  T('6-grid-v', () => grid(3, 2)),
  T('6-feature', () => C([2, 1], R([2, 1], L(), C(L(), L())), R(L(), L(), L()))),

  T('7-feature', () => C([3, 2], R([2, 1], L(), C(L(), L())), R(L(), L(), L(), L()))),
  T('7-rows', () => C(R(L(), L()), R(L(), L(), L()), R(L(), L()))),

  T('8-grid', () => grid(2, 4)),
  T('8-feature', () => R([2, 1], C([2, 1], L(), R(L(), L(), L())), C(L(), L(), L(), L()))),

  T('9-grid', () => grid(3, 3)),
  T('9-feature', () => C([2, 1], R([2, 1], L(), C(L(), L(), L())), R(L(), L(), L(), L(), L()))),

  T('10-rows', () => C(R(L(), L(), L()), R(L(), L(), L(), L()), R(L(), L(), L()))),
  T('12-grid', () => grid(3, 4)),
  T('16-grid', () => grid(4, 4)),
];

/** Template for stitching photos edge to edge at their natural ratios. */
export function stitchTree(ratios: number[], dir: 'row' | 'col'): Node {
  // ratios = width / height of each photo
  if (ratios.length === 0) return L();
  if (ratios.length === 1) return L();
  const sizes = dir === 'col' ? ratios.map((r) => 1 / r) : ratios.slice();
  return { t: dir, c: ratios.map(L), s: sizes };
}

export const RATIOS = [
  { id: '1:1', w: 1, h: 1 },
  { id: '4:5', w: 4, h: 5 },
  { id: '3:4', w: 3, h: 4 },
  { id: '2:3', w: 2, h: 3 },
  { id: '9:16', w: 9, h: 16 },
  { id: '16:9', w: 16, h: 9 },
  { id: '3:2', w: 3, h: 2 },
  { id: '4:3', w: 4, h: 3 },
  { id: 'A4', w: 1, h: Math.SQRT2 },
];
