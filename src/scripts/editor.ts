import {
  TEMPLATES,
  RATIOS,
  compute,
  clone,
  countLeaves,
  grid,
  stitchTree,
  type Node,
  type Rect,
  type Divider,
} from './layout';
import { presetFor, TEXT_FONTS, type Preset } from '../tools';
import { isNative, saveToGallery, shareFile } from './native';
import scrapData from '../data/scrap.json';

/* ---------- types ---------- */

type Photo = {
  id: string;
  name: string;
  full: CanvasImageSource;
  preview: CanvasImageSource;
  url: string;
  w: number;
  h: number;
};
type Slot = { pid: string | null; zoom: number; cx: number; cy: number; rot: number; flip: boolean };
type Mode = 'templates' | 'grid' | 'stitch' | 'scrap';
type TextStyle = 'plain' | 'shadow' | 'box';
type TextLayer = {
  id: string;
  text: string;
  x: number; // centre, 0..1 of the canvas
  y: number;
  size: number; // per-mille of the short side
  color: string;
  font: string;
  style: TextStyle;
  align: 'left' | 'center' | 'right';
};
type OverlayShape = 'rect' | 'round' | 'circle';
type OverlayLayer = {
  id: string;
  pid: string;
  x: number; // centre, 0..1 of the canvas
  y: number;
  w: number; // frame width as a fraction of the canvas width
  aspect: number; // frame height / width
  zoom: number;
  cx: number; // pan inside the frame, 0..1
  cy: number;
  rot: number; // degrees
  opacity: number; // 0..1
  shape: OverlayShape;
  border: boolean;
  shadow: boolean;
  sticker?: boolean; // emoji or sticker art: contain fit, no frame
  flip?: boolean;
};
type Doc = {
  mode: Mode;
  tpl: string;
  rows: number;
  cols: number;
  stitchDir: 'col' | 'row';
  tree: Node;
  slots: Slot[];
  order: string[]; // photos in the tray
  ratio: string;
  gap: number; // per-mille of the short side
  pad: number;
  radius: number;
  bg: string;
  auto: boolean; // choose a template from the photo count
  texts: TextLayer[];
  overlays: OverlayLayer[];
  overlayFlow?: boolean; // after the background photo, new photos become overlays
  scrap?: string; // scrapbook theme: illustrated page with photo spots
  frame?: string; // decorative frame drawn over the photos
};
type Cell = Rect & { rot?: number; oval?: boolean };
type ScrapSlot = { x: number; y: number; w: number; h: number; rot: number; shape: 'rect' | 'oval' };
type Prefs = { format: 'jpeg' | 'png' | 'webp'; size: number; quality: number };
type Geo = { W: number; H: number; unit: number; cells: Cell[]; dividers: Divider[] };

type Strings = {
  copied: string;
  downloaded: string;
  copyFailed: string;
  loadError: string;
  emptyExport: string;
  removePhoto: string;
  textPlaceholder: string;
  sampleCaption: string;
  savedToGallery: string;
  saveFailed: string;
};

const ACCENT = '#2f4fe0';
const PLACEHOLDER = '#dfe2e7';
const PREVIEW_MAX = 1800;
const LOGICAL = 1000; // layout units used for the on-screen preview
const STORE_KEY = 'collage:prefs:v1';
const ASSETS = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/assets`;
const SCRAP = scrapData as Record<string, Record<'square' | 'portrait', ScrapSlot[]>>;

/** Which drawing of a two-format asset fits the canvas, and whether to turn it for landscape. */
function variantFor(W: number, H: number) {
  const r = H / W;
  if (r >= 1.2) return { v: 'portrait' as const, turn: false };
  if (r <= 1 / 1.2) return { v: 'portrait' as const, turn: true };
  return { v: 'square' as const, turn: false };
}

const newSlot = (pid: string | null = null): Slot => ({ pid, zoom: 1, cx: 0.5, cy: 0.5, rot: 0, flip: false });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const uid = () => Math.random().toString(36).slice(2, 10);

export function initEditor(root: HTMLElement) {
  const S: Strings = JSON.parse(root.dataset.strings || '{}');
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const $$ = <T extends Element = HTMLElement>(sel: string) => [...root.querySelectorAll(sel)] as T[];

  const canvas = $<HTMLCanvasElement>('#canvas');
  const ctx = canvas.getContext('2d')!;
  const wrap = $('#wrap');
  const fileInput = $<HTMLInputElement>('#file');
  const toastEl = $('#toast');

  const photos = new Map<string, Photo>();

  /* ---------- document & prefs ---------- */

  const firstTpl = TEMPLATES.find((t) => t.n === 4)!;
  let doc: Doc = {
    mode: 'templates',
    tpl: firstTpl.id,
    rows: 2,
    cols: 2,
    stitchDir: 'col',
    tree: firstTpl.tree(),
    slots: Array.from({ length: firstTpl.n }, () => newSlot()),
    order: [],
    ratio: '1:1',
    gap: 12,
    pad: 12,
    radius: 0,
    bg: '#ffffff',
    auto: true,
    texts: [],
    overlays: [],
  };
  let prefs: Prefs = { format: 'jpeg', size: 1080, quality: 92 };

  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved) {
      for (const k of ['ratio', 'gap', 'pad', 'radius', 'bg'] as const) if (k in saved) (doc as any)[k] = saved[k];
      for (const k of ['format', 'size', 'quality'] as const) if (k in saved) (prefs as any)[k] = saved[k];
    }
  } catch {}
  const savePrefs = () => {
    try {
      localStorage.setItem(
        STORE_KEY,
        JSON.stringify({ ratio: doc.ratio, gap: doc.gap, pad: doc.pad, radius: doc.radius, bg: doc.bg.startsWith('tpl:') ? '#ffffff' : doc.bg, ...prefs }),
      );
    } catch {}
  };

  /* ---------- history ---------- */

  const history: string[] = [];
  let hIndex = -1;
  const snapshot = () => JSON.stringify(doc);
  function commit() {
    const snap = snapshot();
    if (history[hIndex] === snap) return;
    history.splice(hIndex + 1);
    history.push(snap);
    if (history.length > 100) history.shift();
    hIndex = history.length - 1;
    savePrefs();
    syncUI();
  }
  function restore(i: number) {
    if (i < 0 || i >= history.length) return;
    hIndex = i;
    if (editing) closeEditor(false);
    doc = JSON.parse(history[i]);
    sel = -1;
    selText = null;
    selOv = null;
    syncUI();
    layoutCanvas();
  }

  /* ---------- slots ---------- */

  const used = () =>
    new Set([...(doc.slots.map((s) => s.pid).filter(Boolean) as string[]), ...(doc.overlays ?? []).map((o) => o.pid)]);
  const unused = () => {
    const u = used();
    return doc.order.filter((id) => !u.has(id));
  };
  function autofill() {
    const free = unused();
    for (const s of doc.slots) {
      if (!free.length) break;
      if (!s.pid || !photos.has(s.pid) || !doc.order.includes(s.pid)) Object.assign(s, newSlot(free.shift()!));
    }
  }
  function setTree(tree: Node) {
    const n = countLeaves(tree);
    const old = doc.slots;
    doc.tree = tree;
    doc.slots = Array.from({ length: n }, (_, i) => old[i] ?? newSlot());
    autofill();
  }
  function rebuildStitch() {
    const byPid = new Map(doc.slots.map((s) => [s.pid, s]));
    doc.slots = doc.order.map((id) => {
      const prev = byPid.get(id);
      return { ...newSlot(id), rot: prev?.rot ?? 0, flip: prev?.flip ?? false };
    });
    if (!doc.slots.length) doc.slots = [newSlot()];
    const ratios = doc.slots.map((s) => {
      const p = s.pid ? photos.get(s.pid) : null;
      if (!p) return 1;
      return s.rot % 2 ? p.h / p.w : p.w / p.h;
    });
    doc.tree = stitchTree(ratios, doc.stitchDir);
  }
  const aspectOf = (id: string) => {
    const p = photos.get(id)!;
    return p.w / p.h;
  };
  /** Pick the template whose cells best match the photos' proportions, and place each photo in the closest cell. */
  function chooseAutoTemplate() {
    const n = doc.order.length;
    if (!doc.auto || doc.mode !== 'templates' || n === 0) return;
    const candidates = TEMPLATES.filter((t) => t.n === n);
    if (!candidates.length) {
      const cols = Math.ceil(Math.sqrt(n));
      const rows = Math.ceil(n / cols);
      doc.mode = 'grid';
      doc.rows = rows;
      doc.cols = cols;
      setTree(grid(rows, cols));
      return;
    }
    const ids = doc.order.slice().sort((a, b) => aspectOf(a) - aspectOf(b));
    let best: { cost: number; tpl: (typeof candidates)[number]; slots: Slot[] } | null = null;
    for (const tpl of candidates) {
      const tree = tpl.tree();
      const saved = doc.tree;
      doc.tree = tree;
      const g = geometry(LOGICAL);
      doc.tree = saved;
      const cells = g.cells.map((c, i) => ({ i, a: c.w / c.h })).sort((x, y) => x.a - y.a);
      let cost = 0;
      const slots: Slot[] = Array.from({ length: n }, () => newSlot());
      cells.forEach((c, k) => {
        cost += Math.abs(Math.log(c.a / aspectOf(ids[k])));
        slots[c.i] = newSlot(ids[k]);
      });
      if (!best || cost < best.cost - 1e-6) best = { cost, tpl, slots };
    }
    doc.tpl = best!.tpl.id;
    doc.tree = best!.tpl.tree();
    doc.slots = best!.slots;
  }
  function refreshLayout() {
    if (doc.mode === 'stitch') rebuildStitch();
    else autofill();
  }

  /* ---------- geometry ---------- */

  function geometry(short: number, hitPx = 0): Geo {
    let W: number, H: number, unit: number;
    const pad = () => doc.pad * unit;
    const gap = () => doc.gap * unit;
    if (doc.mode === 'stitch') {
      unit = short / 1000;
      const ratios = doc.slots.map((s) => {
        const p = s.pid ? photos.get(s.pid) : null;
        if (!p) return 1;
        return s.rot % 2 ? p.h / p.w : p.w / p.h;
      });
      const n = ratios.length;
      if (doc.stitchDir === 'col') {
        W = short;
        const inner = W - 2 * pad();
        H = 2 * pad() + gap() * (n - 1) + ratios.reduce((a, r) => a + inner / r, 0);
      } else {
        H = short;
        const inner = H - 2 * pad();
        W = 2 * pad() + gap() * (n - 1) + ratios.reduce((a, r) => a + inner * r, 0);
      }
    } else {
      const r = RATIOS.find((x) => x.id === doc.ratio) ?? RATIOS[0];
      if (r.w <= r.h) {
        W = short;
        H = (short * r.h) / r.w;
      } else {
        H = short;
        W = (short * r.w) / r.h;
      }
      unit = short / 1000;
    }
    W = Math.round(W);
    H = Math.round(H);
    if (doc.mode === 'scrap') {
      const set = SCRAP[doc.scrap ?? ''];
      const slots = set ? set[variantFor(W, H).v] : [];
      const cells: Cell[] = slots.map((s) => ({
        x: (s.x - s.w / 2) * W,
        y: (s.y - s.h / 2) * H,
        w: s.w * W,
        h: s.h * H,
        rot: (s.rot * Math.PI) / 180,
        oval: s.shape === 'oval',
      }));
      return { W, H, unit, cells, dividers: [] };
    }
    const p = pad();
    const { cells, dividers } = compute(
      doc.tree,
      { x: p, y: p, w: W - 2 * p, h: H - 2 * p },
      gap(),
      hitPx,
    );
    return { W, H, unit, cells, dividers };
  }

  /* ---------- drawing ---------- */

  const assetImgs = new Map<string, HTMLImageElement>();
  /** Returns the decoded image, or null while it loads (a redraw follows). */
  function assetImg(url: string) {
    let im = assetImgs.get(url);
    if (!im) {
      im = new Image();
      im.decoding = 'async';
      im.onload = () => requestDraw();
      im.src = url;
      assetImgs.set(url, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  }
  function whenAssetsReady() {
    return Promise.all(
      [...assetImgs.values()].map((im) => (im.complete ? null : im.decode().catch(() => null))),
    );
  }
  function drawCover(c: CanvasRenderingContext2D, im: CanvasImageSource, iw: number, ih: number, W: number, H: number) {
    const k = Math.max(W / iw, H / ih);
    c.drawImage(im, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
  }
  function drawBackground(c: CanvasRenderingContext2D, geo: Geo, opaque?: boolean) {
    const { W, H } = geo;
    const bg = doc.bg;
    const solid = (col: string) => {
      c.fillStyle = col;
      c.fillRect(0, 0, W, H);
    };
    if (bg === 'transparent') return opaque && solid('#ffffff');
    if (bg.startsWith('#')) return solid(bg);
    const [kind, name] = bg.split(':');
    const v = variantFor(W, H).v;
    const url =
      kind === 'pat' ? `${ASSETS}/backgrounds/patterns/${name}.webp`
      : kind === 'tex' ? `${ASSETS}/backgrounds/textures/${name}-${v}.webp`
      : `${ASSETS}/templates/${name}/background-${v}.webp`;
    const im = assetImg(url);
    solid('#ffffff');
    if (!im) return;
    if (kind === 'pat') {
      const pat = c.createPattern(im, 'repeat');
      if (!pat) return;
      const k = Math.max(W, H) / 3 / im.naturalWidth;
      pat.setTransform(new DOMMatrix().scale(k));
      c.fillStyle = pat;
      c.fillRect(0, 0, W, H);
    } else if (kind === 'tex') drawCover(c, im, im.naturalWidth, im.naturalHeight, W, H);
    else c.drawImage(im, 0, 0, W, H);
  }
  /** Tape and stickers of a scrapbook theme that sit on top of the photos. */
  function drawScrapTop(c: CanvasRenderingContext2D, geo: Geo) {
    if (doc.mode !== 'scrap' || !doc.scrap) return;
    const im = assetImg(`${ASSETS}/templates/${doc.scrap}/top-${variantFor(geo.W, geo.H).v}.webp`);
    if (im) c.drawImage(im, 0, 0, geo.W, geo.H);
  }
  function drawFrame(c: CanvasRenderingContext2D, geo: Geo) {
    if (!doc.frame) return;
    const { v, turn } = variantFor(geo.W, geo.H);
    const im = assetImg(`${ASSETS}/frames/${doc.frame}-${v}.webp`);
    if (!im) return;
    if (!turn) return c.drawImage(im, 0, 0, geo.W, geo.H);
    c.save();
    c.translate(geo.W, 0);
    c.rotate(Math.PI / 2);
    c.drawImage(im, 0, 0, geo.H, geo.W);
    c.restore();
  }
  /** Rotates the context around a cell's centre so the cell can be drawn upright. */
  function enterCell(c: CanvasRenderingContext2D, cell: Cell) {
    if (!cell.rot) return;
    const cx = cell.x + cell.w / 2;
    const cy = cell.y + cell.h / 2;
    c.translate(cx, cy);
    c.rotate(cell.rot);
    c.translate(-cx, -cy);
  }
  function cellPath(c: CanvasRenderingContext2D, cell: Cell, rad: number) {
    if (!cell.oval) return roundRectPath(c, cell, rad);
    c.beginPath();
    c.ellipse(cell.x + cell.w / 2, cell.y + cell.h / 2, cell.w / 2, cell.h / 2, 0, 0, Math.PI * 2);
  }

  function roundRectPath(c: CanvasRenderingContext2D, r: Rect, rad: number) {
    c.beginPath();
    const rr = Math.max(0, Math.min(rad, r.w / 2, r.h / 2));
    if (rr > 0 && c.roundRect) c.roundRect(r.x, r.y, r.w, r.h, rr);
    else c.rect(r.x, r.y, r.w, r.h);
  }

  function photoBox(p: Photo, slot: Slot, cell: Rect) {
    const swapped = slot.rot % 2 === 1;
    const iw = swapped ? p.h : p.w;
    const ih = swapped ? p.w : p.h;
    const fit = doc.mode === 'stitch' ? Math.max(cell.w / iw, cell.h / ih) : Math.max(cell.w / iw, cell.h / ih) * slot.zoom;
    const dw = iw * fit;
    const dh = ih * fit;
    const ex = dw - cell.w;
    const ey = dh - cell.h;
    return { dw, dh, ex, ey, x: cell.x - ex * slot.cx, y: cell.y - ey * slot.cy, swapped };
  }

  function draw(
    c: CanvasRenderingContext2D,
    geo: Geo,
    o: { scale: number; full: boolean; preview: boolean; opaque?: boolean },
  ) {
    c.setTransform(o.scale, 0, 0, o.scale, 0, 0);
    c.clearRect(0, 0, geo.W, geo.H);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    drawBackground(c, geo, o.opaque);
    const rad = doc.mode === 'scrap' ? 0 : doc.radius * geo.unit;
    geo.cells.forEach((cell, i) => {
      const slot = doc.slots[i];
      const p = slot?.pid ? photos.get(slot.pid) : undefined;
      c.save();
      enterCell(c, cell);
      cellPath(c, cell, rad);
      c.clip();
      if (p) {
        const b = photoBox(p, slot, cell);
        c.translate(b.x + b.dw / 2, b.y + b.dh / 2);
        if (slot.flip) c.scale(-1, 1);
        c.rotate((slot.rot * Math.PI) / 2);
        const uw = b.swapped ? b.dh : b.dw;
        const uh = b.swapped ? b.dw : b.dh;
        c.drawImage(o.full ? p.full : p.preview, -uw / 2, -uh / 2, uw, uh);
      } else if (o.preview) {
        c.fillStyle = PLACEHOLDER;
        c.fillRect(cell.x, cell.y, cell.w, cell.h);
        const s = Math.min((18 * devicePixelRatio) / o.scale, cell.w / 5, cell.h / 5);
        const cx = cell.x + cell.w / 2;
        const cy = cell.y + cell.h / 2;
        c.strokeStyle = '#8b919b';
        c.lineWidth = (2 * devicePixelRatio) / o.scale;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cx - s / 2, cy);
        c.lineTo(cx + s / 2, cy);
        c.moveTo(cx, cy - s / 2);
        c.lineTo(cx, cy + s / 2);
        c.stroke();
      }
      c.restore();
    });

    drawScrapTop(c, geo);
    drawFrame(c, geo);
    drawOverlays(c, geo, o.full, o.preview, devicePixelRatio / o.scale);
    drawTexts(c, geo, o.preview, devicePixelRatio / o.scale);

    if (o.preview) {
      const px = devicePixelRatio / o.scale; // one CSS pixel in layout units
      const outline = (i: number, dashed: boolean) => {
        const cell = geo.cells[i];
        if (!cell) return;
        c.save();
        c.lineWidth = 2.5 * px;
        c.strokeStyle = ACCENT;
        if (dashed) c.setLineDash([6 * px, 5 * px]);
        const inset = 1.25 * px;
        enterCell(c, cell);
        cellPath(c, { ...cell, x: cell.x + inset, y: cell.y + inset, w: cell.w - 2 * inset, h: cell.h - 2 * inset }, rad);
        c.stroke();
        c.restore();
      };
      if (hoverDivider) {
        const d = hoverDivider;
        const r = d.rect;
        c.save();
        c.fillStyle = ACCENT;
        const t = 3 * px;
        if (d.dir === 'row') c.fillRect(r.x + r.w / 2 - t / 2, r.y, t, r.h);
        else c.fillRect(r.x, r.y + r.h / 2 - t / 2, r.w, t);
        c.restore();
      }
      if (sel >= 0) outline(sel, false);
      if (dropTarget >= 0 && dropTarget !== sel) outline(dropTarget, true);
    }
  }

  /* ---------- photo overlays ---------- */

  const DEG = Math.PI / 180;
  function ovFrame(o: OverlayLayer, geo: Geo) {
    const fw = o.w * geo.W;
    return { cx: o.x * geo.W, cy: o.y * geo.H, fw, fh: fw * o.aspect, rad: o.rot * DEG };
  }
  function ovPath(c: CanvasRenderingContext2D, o: OverlayLayer, fw: number, fh: number) {
    c.beginPath();
    if (o.shape === 'circle') c.ellipse(0, 0, fw / 2, fh / 2, 0, 0, Math.PI * 2);
    else if (o.shape === 'round' && c.roundRect) c.roundRect(-fw / 2, -fh / 2, fw, fh, Math.min(fw, fh) * 0.08);
    else c.rect(-fw / 2, -fh / 2, fw, fh);
  }
  function drawOverlays(c: CanvasRenderingContext2D, geo: Geo, full: boolean, preview: boolean, cssPx: number) {
    for (const o of doc.overlays ?? []) {
      const p = photos.get(o.pid);
      if (!p) continue;
      const f = ovFrame(o, geo);
      if (o.sticker) {
        c.save();
        c.translate(f.cx, f.cy);
        c.rotate(f.rad);
        if (o.flip) c.scale(-1, 1);
        c.globalAlpha = o.opacity;
        c.drawImage(full ? p.full : p.preview, -f.fw / 2, -f.fh / 2, f.fw, f.fh);
        c.restore();
        if (preview && selOv === o.id) drawOvHandles(c, o, f, cssPx);
        continue;
      }
      const bw = o.border ? Math.max(f.fw, f.fh) * 0.03 : 0;
      c.save();
      c.translate(f.cx, f.cy);
      c.rotate(f.rad);
      c.globalAlpha = o.opacity;
      if (o.shadow || o.border) {
        c.save();
        if (o.shadow) {
          c.shadowColor = 'rgba(0,0,0,0.35)';
          c.shadowBlur = Math.max(f.fw, f.fh) * 0.06;
          c.shadowOffsetY = Math.max(f.fw, f.fh) * 0.015;
        }
        ovPath(c, o, f.fw + bw * 2, f.fh + bw * 2);
        c.fillStyle = o.border ? '#ffffff' : 'rgba(0,0,0,0.01)';
        c.fill();
        c.restore();
      }
      c.save();
      ovPath(c, o, f.fw, f.fh);
      c.clip();
      const s = Math.max(f.fw / p.w, f.fh / p.h) * o.zoom;
      const dw = p.w * s;
      const dh = p.h * s;
      c.drawImage(full ? p.full : p.preview, -f.fw / 2 - (dw - f.fw) * o.cx, -f.fh / 2 - (dh - f.fh) * o.cy, dw, dh);
      c.restore();
      c.restore();

      if (preview && selOv === o.id) drawOvHandles(c, o, f, cssPx);
    }
  }
  function drawOvHandles(c: CanvasRenderingContext2D, o: OverlayLayer, f: ReturnType<typeof ovFrame>, cssPx: number) {
    {
      {
        c.save();
        c.translate(f.cx, f.cy);
        c.rotate(f.rad);
        c.strokeStyle = ACCENT;
        c.lineWidth = 2 * cssPx;
        if (ovCrop) c.setLineDash([6 * cssPx, 4 * cssPx]);
        c.strokeRect(-f.fw / 2, -f.fh / 2, f.fw, f.fh);
        c.setLineDash([]);
        const hs = 6 * cssPx;
        const handle = (hx: number, hy: number, round = false) => {
          c.beginPath();
          if (round) c.arc(hx, hy, hs, 0, Math.PI * 2);
          else c.rect(hx - hs, hy - hs, hs * 2, hs * 2);
          c.fillStyle = '#fff';
          c.fill();
          c.stroke();
        };
        const top = -f.fh / 2 - ROT_GAP * cssPx;
        c.beginPath();
        c.moveTo(0, -f.fh / 2);
        c.lineTo(0, top);
        c.stroke();
        handle(0, top, true);
        handle(f.fw / 2, f.fh / 2);
        handle(-f.fw / 2, -f.fh / 2);
        handle(f.fw / 2, -f.fh / 2);
        handle(-f.fw / 2, f.fh / 2);
        if (!o.sticker) {
          handle(f.fw / 2, 0, true);
          handle(0, f.fh / 2, true);
        }
        c.restore();
      }
    }
  }
  const ROT_GAP = 26; // CSS px between the frame and the rotate handle

  /* ---------- text layers ---------- */

  const fontOf = (id: string) => TEXT_FONTS.find((f) => f.id === id) ?? TEXT_FONTS[0];
  const textCss = (t: TextLayer, px: number) => `${fontOf(t.font).weight} ${px}px ${fontOf(t.font).family}`;
  const LINE = 1.2;
  function luminance(hex: string) {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
    if (!m) return 1;
    const [r, g, b] = m.slice(1).map((v) => {
      const c = parseInt(v, 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const inkOn = (bg: string) => (luminance(bg) > 0.4 ? '#1e2126' : '#ffffff');

  const loadedFonts = new Set<string>();
  function fontsReady(): Promise<unknown> {
    const jobs: Promise<unknown>[] = [];
    for (const t of doc.texts) {
      const f = fontOf(t.font);
      const key = f.id + ':' + t.text;
      if (loadedFonts.has(key)) continue;
      loadedFonts.add(key);
      jobs.push(document.fonts.load(`${f.weight} 32px ${f.family}`, t.text || 'A').catch(() => {}));
    }
    return Promise.all(jobs);
  }

  let textBoxes: { id: string; x: number; y: number; w: number; h: number }[] = [];
  function drawTexts(c: CanvasRenderingContext2D, geo: Geo, preview: boolean, cssPx: number) {
    if (preview) textBoxes = [];
    for (const t of doc.texts) {
      const px = t.size * geo.unit;
      const lines = (t.text || ' ').split('\n');
      c.save();
      c.font = textCss(t, px);
      const lh = px * LINE;
      const w = Math.max(...lines.map((l) => c.measureText(l).width), px * 0.5);
      const h = lines.length * lh;
      const cx = t.x * geo.W;
      const cy = t.y * geo.H;
      const pad = t.style === 'box' ? px * 0.38 : px * 0.12;
      const box = { x: cx - w / 2 - pad, y: cy - h / 2 - pad, w: w + pad * 2, h: h + pad * 2 };
      if (preview) textBoxes.push({ id: t.id, ...box });
      const hidden = preview && editing === t.id;
      if (!hidden) {
        let ink = t.color;
        if (t.style === 'box') {
          c.fillStyle = t.color;
          roundRectPath(c, box, px * 0.28);
          c.fill();
          ink = inkOn(t.color);
        } else if (t.style === 'shadow') {
          c.shadowColor = 'rgba(0,0,0,0.45)';
          c.shadowBlur = px * 0.22;
          c.shadowOffsetY = px * 0.05;
        }
        c.fillStyle = ink;
        c.textBaseline = 'middle';
        c.textAlign = t.align;
        const ax = t.align === 'left' ? cx - w / 2 : t.align === 'right' ? cx + w / 2 : cx;
        lines.forEach((l, i) => c.fillText(l, ax, cy - h / 2 + lh * (i + 0.5)));
      }
      c.restore();
      if (preview && selText === t.id && !hidden) {
        c.save();
        c.strokeStyle = ACCENT;
        c.lineWidth = 2 * cssPx;
        c.setLineDash([5 * cssPx, 4 * cssPx]);
        c.strokeRect(box.x - 3 * cssPx, box.y - 3 * cssPx, box.w + 6 * cssPx, box.h + 6 * cssPx);
        c.restore();
      }
    }
  }

  /* ---------- preview canvas sizing ---------- */

  let geo: Geo = geometry(LOGICAL);
  let viewScale = 1; // CSS px per layout unit
  let frame = 0;
  const requestDraw = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      paint();
    });
  };
  function paint() {
    fontsReady().then((r) => (r as unknown[]).length && requestDraw());
    geo = geometry(LOGICAL, 14 / viewScale);
    draw(ctx, geo, { scale: viewScale * devicePixelRatio, full: false, preview: true });
  }
  function layoutCanvas() {
    geo = geometry(LOGICAL);
    const style = getComputedStyle(wrap);
    const availW = wrap.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const availH = wrap.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    viewScale = Math.max(0.05, Math.min(availW / geo.W, availH / geo.H));
    const cssW = Math.floor(geo.W * viewScale);
    const cssH = Math.floor(geo.H * viewScale);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    root.style.setProperty('--ar', String(geo.H / geo.W));
    if (editing) {
      const t = textById(editing);
      if (t) requestAnimationFrame(() => placeEditor(t));
    }
    canvas.width = Math.round(cssW * devicePixelRatio);
    canvas.height = Math.round(cssH * devicePixelRatio);
    paint();
  }
  new ResizeObserver(() => layoutCanvas()).observe(wrap);

  /* ---------- loading photos ---------- */

  async function decode(file: File): Promise<{ img: CanvasImageSource; w: number; h: number }> {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
      return { img: bmp, w: bmp.width, h: bmp.height };
    } catch {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      await img.decode();
      return { img, w: img.naturalWidth, h: img.naturalHeight };
    }
  }
  async function makePreview(img: CanvasImageSource, w: number, h: number) {
    const k = PREVIEW_MAX / Math.max(w, h);
    if (k >= 1) return img;
    const cw = Math.round(w * k);
    const ch = Math.round(h * k);
    try {
      return await createImageBitmap(img as ImageBitmap, { resizeWidth: cw, resizeHeight: ch, resizeQuality: 'high' });
    } catch {
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const x = c.getContext('2d')!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, 0, 0, cw, ch);
      return c;
    }
  }

  async function addFiles(files: File[], targetCell = -1) {
    const images = files.filter((f) => f.type.startsWith('image/') || /\.(heic|heif|avif|webp)$/i.test(f.name));
    if (!images.length) return;
    const added: string[] = [];
    for (const f of images) {
      try {
        const { img, w, h } = await decode(f);
        const id = uid();
        photos.set(id, {
          id,
          name: f.name,
          full: img,
          preview: await makePreview(img, w, h),
          url: URL.createObjectURL(f),
          w,
          h,
        });
        added.push(id);
      } catch {
        toast(S.loadError.replace('{name}', f.name));
      }
    }
    if (!added.length) return;
    doc.order.push(...added);
    const asOverlay = pickerMode === 'overlay';
    pickerMode = 'cells';
    if (asOverlay || (doc.overlayFlow && doc.mode !== 'stitch')) {
      let k = 0;
      for (const id of added) {
        const bg = doc.slots[0];
        if (!asOverlay && doc.slots.length === 1 && (!bg.pid || !photos.has(bg.pid))) doc.slots[0] = newSlot(id);
        else {
          const o = addOverlay(id, k++);
          selOv = o.id;
        }
      }
      sel = -1;
      selText = null;
      commit();
      layoutCanvas();
      return;
    }
    if (doc.mode === 'stitch') rebuildStitch();
    else if (doc.auto && doc.mode === 'templates') chooseAutoTemplate();
    else {
      if (targetCell >= 0 && doc.slots[targetCell]) doc.slots[targetCell] = newSlot(added[0]);
      autofill();
    }
    commit();
    layoutCanvas();
  }

  function openPicker(target = -1) {
    pickerMode = 'cells';
    pickerTarget = target;
    fileInput.value = '';
    fileInput.click();
  }
  let pickerTarget = -1;
  let pickerMode: 'cells' | 'overlay' = 'cells';
  fileInput.addEventListener('change', () => {
    if (fileInput.files?.length) addFiles([...fileInput.files], pickerTarget);
  });
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => openPicker(-1)));

  document.addEventListener('paste', (e) => {
    const t = e.target as HTMLElement;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    const files = [...(e.clipboardData?.files ?? [])];
    if (files.length) {
      e.preventDefault();
      addFiles(files, sel);
    }
  });

  /* ---------- drag & drop from the OS and from the tray ---------- */

  const dropzone = $('#dropzone');
  let dragDepth = 0;
  const hasFiles = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  window.addEventListener('dragenter', (e) => {
    if (!hasFiles(e)) return;
    dragDepth++;
    dropzone.hidden = false;
  });
  window.addEventListener('dragleave', (e) => {
    if (!hasFiles(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) dropzone.hidden = true;
  });
  window.addEventListener('dragover', (e) => {
    if (hasFiles(e) || e.dataTransfer?.types.includes('text/x-photo')) e.preventDefault();
    if (e.target instanceof Node && wrap.contains(e.target)) {
      const nt = cellAt(...toLayout(e.clientX, e.clientY));
      if (nt !== dropTarget) {
        dropTarget = nt;
        requestDraw();
      }
    }
  });
  window.addEventListener('drop', (e) => {
    if (!hasFiles(e) && !e.dataTransfer?.types.includes('text/x-photo')) return;
    e.preventDefault();
    dragDepth = 0;
    dropzone.hidden = true;
    const overCanvas = e.target instanceof Node && wrap.contains(e.target);
    const target = overCanvas ? cellAt(...toLayout(e.clientX, e.clientY)) : -1;
    dropTarget = -1;
    const pid = e.dataTransfer?.getData('text/x-photo');
    if (pid) {
      if (target >= 0) placePhoto(pid, target);
      requestDraw();
      return;
    }
    addFiles([...(e.dataTransfer?.files ?? [])], target);
  });

  function placePhoto(pid: string, cell: number) {
    if (doc.mode === 'stitch' || !doc.slots[cell]) return;
    const from = doc.slots.findIndex((s) => s.pid === pid);
    if (from === cell) return;
    if (from >= 0) {
      const tmp = doc.slots[cell];
      doc.slots[cell] = doc.slots[from];
      doc.slots[from] = tmp;
    } else {
      doc.slots[cell] = newSlot(pid);
    }
    sel = cell;
    commit();
    requestDraw();
  }

  /* ---------- pointer interaction on the canvas ---------- */

  let sel = -1;
  let dropTarget = -1;
  let hoverDivider: Divider | null = null;
  type DragDivider = { kind: 'divider'; d: Divider; start: number; s0: number[] };
  type DragCell = { kind: 'cell'; i: number; x: number; y: number; moved: boolean };
  type DragText = { kind: 'text'; id: string; x: number; y: number; moved: boolean; wasSelected: boolean };
  let drag: DragDivider | DragCell | DragText | DragOv | null = null;
  let selText: string | null = null;
  let selOv: string | null = null;
  let ovCrop = false;
  type OvPart = 'body' | 'scale' | 'cropX' | 'cropY' | 'rotate';
  type DragOv = { kind: 'ov'; id: string; part: OvPart; x: number; y: number; moved: boolean; o0: OverlayLayer };
  let editing: string | null = null;
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch: { dist: number; zoom: number } | null = null;
  let pinchOv: { dist: number; w: number; zoom: number } | null = null;

  function toLayout(clientX: number, clientY: number): [number, number] {
    const r = canvas.getBoundingClientRect();
    return [((clientX - r.left) / r.width) * geo.W, ((clientY - r.top) / r.height) * geo.H];
  }
  const inRect = (x: number, y: number, r: Rect) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const textAt = (x: number, y: number) => {
    for (let k = textBoxes.length - 1; k >= 0; k--) if (inRect(x, y, textBoxes[k])) return textBoxes[k].id;
    return null;
  };
  const textById = (id: string | null) => doc.texts.find((t) => t.id === id);
  const ovById = (id: string | null) => (doc.overlays ?? []).find((o) => o.id === id);
  function toLocal(o: OverlayLayer, x: number, y: number) {
    const f = ovFrame(o, geo);
    const dx = x - f.cx;
    const dy = y - f.cy;
    const cos = Math.cos(-f.rad);
    const sin = Math.sin(-f.rad);
    return { lx: dx * cos - dy * sin, ly: dx * sin + dy * cos, f };
  }
  function overlayAt(x: number, y: number): { id: string; part: OvPart } | null {
    const hr = 11 / viewScale; // handle radius in layout units
    const cur = ovById(selOv);
    if (cur) {
      const { lx, ly, f } = toLocal(cur, x, y);
      const near = (hx: number, hy: number) => Math.hypot(lx - hx, ly - hy) <= hr;
      if (near(0, -f.fh / 2 - ROT_GAP / viewScale)) return { id: cur.id, part: 'rotate' };
      for (const [hx, hy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) if (near((hx * f.fw) / 2, (hy * f.fh) / 2)) return { id: cur.id, part: 'scale' };
      if (!cur.sticker && near(f.fw / 2, 0)) return { id: cur.id, part: 'cropX' };
      if (!cur.sticker && near(0, f.fh / 2)) return { id: cur.id, part: 'cropY' };
    }
    const list = doc.overlays ?? [];
    for (let k = list.length - 1; k >= 0; k--) {
      const { lx, ly, f } = toLocal(list[k], x, y);
      if (Math.abs(lx) <= f.fw / 2 && Math.abs(ly) <= f.fh / 2) return { id: list[k].id, part: 'body' };
    }
    return null;
  }
  function selectOverlay(id: string | null) {
    if (selOv !== id) ovCrop = false;
    selOv = id;
    if (id) {
      sel = -1;
      selText = null;
    }
    syncCellTools();
    requestDraw();
  }
  /** Point in a cell's own upright frame. */
  function toCell(cell: Cell, x: number, y: number) {
    if (!cell.rot) return [x, y] as const;
    const cx = cell.x + cell.w / 2;
    const cy = cell.y + cell.h / 2;
    const s = Math.sin(-cell.rot);
    const k = Math.cos(-cell.rot);
    return [cx + (x - cx) * k - (y - cy) * s, cy + (x - cx) * s + (y - cy) * k] as const;
  }
  const cellAt = (x: number, y: number) => {
    // later cells sit on top in a scrapbook page
    for (let i = geo.cells.length - 1; i >= 0; i--) {
      const c = geo.cells[i];
      const [lx, ly] = toCell(c, x, y);
      if (inRect(lx, ly, c)) return i;
    }
    return -1;
  };
  const dividerAt = (x: number, y: number) =>
    doc.mode === 'stitch' ? null : geo.dividers.find((d) => inRect(x, y, d.rect)) ?? null;
  const slotPhoto = (i: number) => {
    const s = doc.slots[i];
    return s?.pid ? photos.get(s.pid) : undefined;
  };

  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus({ preventScroll: true });
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    if (pointers.size === 2 && selOv && ovById(selOv)) {
      const [a, b] = [...pointers.values()];
      pinchOv = { dist: Math.hypot(a.x - b.x, a.y - b.y), w: ovById(selOv)!.w, zoom: ovById(selOv)!.zoom };
      drag = null;
      return;
    }
    if (pointers.size === 2 && sel >= 0 && slotPhoto(sel)) {
      const [a, b] = [...pointers.values()];
      pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: doc.slots[sel].zoom };
      drag = null;
      dropTarget = -1;
      return;
    }
    if (pointers.size > 1) return;
    const [x, y] = toLayout(e.clientX, e.clientY);
    const hitText = textAt(x, y);
    if (editing && editing !== hitText) closeEditor(true);
    if (hitText) {
      drag = { kind: 'text', id: hitText, x, y, moved: false, wasSelected: selText === hitText };
      selText = hitText;
      selOv = null;
      sel = -1;
      syncCellTools();
      requestDraw();
      return;
    }
    if (selText) {
      selText = null;
      syncCellTools();
    }
    const hitOv = overlayAt(x, y);
    if (hitOv) {
      selectOverlay(hitOv.id);
      const o = ovById(hitOv.id)!;
      drag = { kind: 'ov', id: o.id, part: hitOv.part, x, y, moved: false, o0: { ...o } };
      return;
    }
    if (selOv) selectOverlay(null);
    const d = dividerAt(x, y);
    if (d) {
      drag = { kind: 'divider', d, start: d.dir === 'row' ? x : y, s0: [...d.split.s] };
      return;
    }
    const i = cellAt(x, y);
    if (i >= 0) {
      sel = i;
      drag = { kind: 'cell', i, x, y, moved: false };
      syncCellTools();
      requestDraw();
    } else {
      sel = -1;
      syncCellTools();
      requestDraw();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [x, y] = toLayout(e.clientX, e.clientY);

    if (pinchOv && pointers.size === 2 && selOv) {
      const o = ovById(selOv);
      if (o) {
        const [a, b] = [...pointers.values()];
        const k = Math.hypot(a.x - b.x, a.y - b.y) / pinchOv.dist;
        if (ovCrop) o.zoom = clamp(pinchOv.zoom * k, 1, 6);
        else o.w = clamp(pinchOv.w * k, 0.05, 3);
        requestDraw();
      }
      return;
    }
    if (pinch && pointers.size === 2 && sel >= 0) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      doc.slots[sel].zoom = clamp((pinch.zoom * dist) / pinch.dist, 1, 6);
      requestDraw();
      return;
    }

    if (!drag) {
      const ovHit = textAt(x, y) ? null : overlayAt(x, y);
      if (ovHit) {
        canvas.style.cursor =
          ovHit.part === 'rotate' ? 'grab' : ovHit.part === 'scale' ? 'nwse-resize' : ovHit.part === 'cropX' ? 'ew-resize' : ovHit.part === 'cropY' ? 'ns-resize' : ovCrop && selOv === ovHit.id ? 'grab' : 'move';
        if (hoverDivider) {
          hoverDivider = null;
          requestDraw();
        }
        return;
      }
      if (textAt(x, y)) {
        canvas.style.cursor = 'move';
        if (hoverDivider) {
          hoverDivider = null;
          requestDraw();
        }
        return;
      }
      const d = dividerAt(x, y);
      if (d !== hoverDivider) {
        hoverDivider = d;
        requestDraw();
      }
      const i = d ? -1 : cellAt(x, y);
      canvas.style.cursor = d
        ? d.dir === 'row'
          ? 'col-resize'
          : 'row-resize'
        : i >= 0
          ? slotPhoto(i)
            ? 'grab'
            : 'pointer'
          : 'default';
      return;
    }

    if (drag.kind === 'ov') {
      const o = ovById(drag.id);
      if (!o) return;
      if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 3 / viewScale) return;
      drag.moved = true;
      const o0 = drag.o0;
      const { lx, ly } = toLocal(o0, x, y);
      const W = geo.W;
      if (drag.part === 'body') {
        if (ovCrop) {
          const { lx: sx, ly: sy } = toLocal(o0, drag.x, drag.y);
          const p = photos.get(o.pid)!;
          const fw = o0.w * W;
          const fh = fw * o0.aspect;
          const sc = Math.max(fw / p.w, fh / p.h) * o0.zoom;
          const ex = p.w * sc - fw;
          const ey = p.h * sc - fh;
          if (ex > 0.5) o.cx = clamp(o0.cx - (lx - sx) / ex, 0, 1);
          if (ey > 0.5) o.cy = clamp(o0.cy - (ly - sy) / ey, 0, 1);
        } else {
          o.x = clamp(o0.x + (x - drag.x) / geo.W, -0.2, 1.2);
          o.y = clamp(o0.y + (y - drag.y) / geo.H, -0.2, 1.2);
        }
      } else if (drag.part === 'scale') {
        const half = Math.hypot((o0.w * W) / 2, (o0.w * W * o0.aspect) / 2);
        const k = Math.hypot(lx, ly) / half;
        o.w = clamp(o0.w * k, 0.05, 3);
      } else if (drag.part === 'cropX') {
        const fh = o0.w * W * o0.aspect;
        const fw = clamp(Math.abs(lx) * 2, 24, W * 3);
        o.w = fw / W;
        o.aspect = fh / fw;
      } else if (drag.part === 'cropY') {
        const fw = o0.w * W;
        o.aspect = clamp((Math.abs(ly) * 2) / fw, 0.1, 10);
      } else if (drag.part === 'rotate') {
        const f = ovFrame(o0, geo);
        let deg = (Math.atan2(y - f.cy, x - f.cx) / DEG + 90 + 360) % 360;
        for (const snap of [0, 90, 180, 270, 360]) if (Math.abs(deg - snap) < 4) deg = snap % 360;
        o.rot = deg > 180 ? deg - 360 : deg;
      }
      requestDraw();
      return;
    }

    if (drag.kind === 'text') {
      const t = textById(drag.id);
      if (!t) return;
      if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 3 / viewScale) return;
      drag.moved = true;
      t.x = clamp(t.x + (x - drag.x) / geo.W, 0, 1);
      t.y = clamp(t.y + (y - drag.y) / geo.H, 0, 1);
      drag.x = x;
      drag.y = y;
      requestDraw();
      return;
    }

    if (drag.kind === 'divider') {
      const { d, s0, start } = drag;
      const pos = d.dir === 'row' ? x : y;
      const sum = s0.reduce((a, b) => a + b, 0);
      const perUnit = d.span / sum;
      const pair = s0[d.i] + s0[d.i + 1];
      const min = Math.min(pair / 2, 40 / perUnit);
      const a = clamp(s0[d.i] + (pos - start) / perUnit, min, pair - min);
      d.split.s[d.i] = a;
      d.split.s[d.i + 1] = pair - a;
      doc.auto = false;
      requestDraw();
      return;
    }

    // cell drag: pan inside the cell, or carry the photo to another cell
    const dx = x - drag.x;
    const dy = y - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 3 / viewScale) return;
    drag.moved = true;
    canvas.style.cursor = 'grabbing';
    const over = cellAt(x, y);
    const p = slotPhoto(drag.i);
    if (over >= 0 && over !== drag.i && p && doc.mode !== 'stitch') {
      dropTarget = over;
    } else if (doc.mode === 'stitch' && over >= 0 && over !== drag.i) {
      dropTarget = over;
    } else {
      dropTarget = -1;
      if (p && doc.mode !== 'stitch') {
        const slot = doc.slots[drag.i];
        const cell = geo.cells[drag.i];
        const b = photoBox(p, slot, cell);
        const r = -(cell.rot ?? 0);
        const ldx = dx * Math.cos(r) - dy * Math.sin(r);
        const ldy = dx * Math.sin(r) + dy * Math.cos(r);
        if (b.ex > 0.5) slot.cx = clamp(slot.cx - ldx / b.ex, 0, 1);
        if (b.ey > 0.5) slot.cy = clamp(slot.cy - ldy / b.ey, 0, 1);
      }
    }
    drag.x = x;
    drag.y = y;
    requestDraw();
  });

  const endPointer = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (pinchOv) {
      if (pointers.size < 2) {
        pinchOv = null;
        commit();
      }
      return;
    }
    if (pinch) {
      if (pointers.size < 2) {
        pinch = null;
        commit();
      }
      return;
    }
    if (!drag) return;
    const d = drag;
    drag = null;
    canvas.style.cursor = '';
    if (d.kind === 'divider') {
      commit();
      return;
    }
    if (d.kind === 'ov') {
      if (d.moved) commit();
      return;
    }
    if (d.kind === 'text') {
      if (d.moved) commit();
      else if (d.wasSelected && e.type === 'pointerup') openEditor(d.id);
      return;
    }
    if (dropTarget >= 0 && dropTarget !== d.i) {
      const t = dropTarget;
      dropTarget = -1;
      if (doc.mode === 'stitch') {
        const o = doc.order;
        const a = doc.slots[d.i].pid!;
        const b = doc.slots[t].pid!;
        const ia = o.indexOf(a);
        const ib = o.indexOf(b);
        if (ia >= 0 && ib >= 0) [o[ia], o[ib]] = [o[ib], o[ia]];
        rebuildStitch();
      } else {
        const tmp = doc.slots[t];
        doc.slots[t] = doc.slots[d.i];
        doc.slots[d.i] = tmp;
      }
      sel = t;
      commit();
      layoutCanvas();
      return;
    }
    if (!d.moved && !slotPhoto(d.i) && e.type === 'pointerup') {
      // click on an empty cell: fill it from the tray, or open the picker
      const free = unused();
      if (free.length) {
        doc.slots[d.i] = newSlot(free[0]);
        commit();
      } else openPicker(d.i);
    } else if (d.moved) commit();
    syncCellTools();
    requestDraw();
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => {
    if (!drag && hoverDivider) {
      hoverDivider = null;
      requestDraw();
    }
  });

  canvas.addEventListener('dblclick', (e) => {
    const id = textAt(...toLayout(e.clientX, e.clientY));
    if (id) openEditor(id);
  });

  let wheelTimer = 0;
  canvas.addEventListener(
    'wheel',
    (e) => {
      const [x, y] = toLayout(e.clientX, e.clientY);
      const ovHit = overlayAt(x, y);
      if (ovHit) {
        e.preventDefault();
        const o = ovById(ovHit.id)!;
        if (selOv !== o.id) selectOverlay(o.id);
        const k = Math.exp(-e.deltaY * 0.0015);
        if (ovCrop) o.zoom = clamp(o.zoom * k, 1, 6);
        else o.w = clamp(o.w * k, 0.05, 3);
        requestDraw();
        clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(commit, 350);
        return;
      }
      if (doc.mode === 'stitch') return;
      const i = cellAt(x, y);
      if (i < 0 || !slotPhoto(i)) return;
      e.preventDefault();
      sel = i;
      const s = doc.slots[i];
      s.zoom = clamp(s.zoom * Math.exp(-e.deltaY * 0.0018), 1, 6);
      syncCellTools();
      requestDraw();
      clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(commit, 350);
    },
    { passive: false },
  );

  wrap.addEventListener('pointerdown', (e) => {
    if (e.target === wrap) {
      sel = -1;
      selOv = null;
      ovCrop = false;
      syncCellTools();
      requestDraw();
    }
  });

  /* ---------- cell toolbar ---------- */

  const cellTools = $('#cell-tools');
  function syncCellTools() {
    const p = sel >= 0 && !selText && !selOv ? slotPhoto(sel) : undefined;
    cellTools.hidden = !p;
    syncTextTools();
    syncOverlayTools();
    const stitch = doc.mode === 'stitch';
    $$<HTMLButtonElement>('[data-cell="zoom-in"],[data-cell="zoom-out"]').forEach((b) => (b.disabled = stitch));
    $$<HTMLButtonElement>('[data-cell="replace"],[data-cell="clear"]').forEach((b) => (b.disabled = stitch));
  }
  $$('[data-cell]').forEach((b) =>
    b.addEventListener('click', () => {
      if (sel < 0) return;
      const s = doc.slots[sel];
      switch (b.dataset.cell) {
        case 'zoom-in':
          s.zoom = clamp(s.zoom * 1.25, 1, 6);
          break;
        case 'zoom-out':
          s.zoom = clamp(s.zoom / 1.25, 1, 6);
          break;
        case 'rotate':
          s.rot = (s.rot + 1) % 4;
          s.cx = s.cy = 0.5;
          if (doc.mode === 'stitch') {
            commit();
            rebuildStitch();
            layoutCanvas();
          }
          break;
        case 'flip':
          s.flip = !s.flip;
          break;
        case 'replace':
          openPicker(sel);
          return;
        case 'clear':
          doc.slots[sel] = newSlot();
          break;
      }
      commit();
      syncCellTools();
      layoutCanvas();
    }),
  );

  /* ---------- keyboard ---------- */

  // Inputs return early in the handler below, so Delete works whenever focus is not in a field.
  const onCanvas = () => !(document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement || document.activeElement instanceof HTMLSelectElement);
  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (t && ((t.tagName === 'INPUT' && (t as HTMLInputElement).type !== 'range') || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      restore(e.shiftKey ? hIndex + 1 : hIndex - 1);
    } else if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      restore(hIndex + 1);
    } else if (e.key === 'Escape') {
      sel = -1;
      selText = null;
      selOv = null;
      ovCrop = false;
      syncCellTools();
      requestDraw();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selOv && onCanvas()) {
      e.preventDefault();
      removeOverlay(selOv);
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selText && onCanvas()) {
      e.preventDefault();
      removeText(selText);
    } else if (e.key === 'Enter' && selText && onCanvas()) {
      e.preventDefault();
      openEditor(selText);
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && sel >= 0 && onCanvas()) {
      e.preventDefault();
      if (doc.mode !== 'stitch') {
        doc.slots[sel] = newSlot();
        commit();
        syncCellTools();
        requestDraw();
      }
    }
  });
  $('#undo').addEventListener('click', () => restore(hIndex - 1));
  $('#redo').addEventListener('click', () => restore(hIndex + 1));

  /* ---------- overlay tools ---------- */

  const ovTools = $('#ov-tools');
  const ovOpacity = $<HTMLInputElement>('#ov-opacity');
  function syncOverlayTools() {
    const o = ovById(selOv);
    ovTools.hidden = !o;
    if (!o) return;
    $$('.ov-photo-only').forEach((b) => (b.hidden = !!o.sticker));
    $$('.ov-sticker-only').forEach((b) => (b.hidden = !o.sticker));
    ovOpacity.value = String(Math.round(o.opacity * 100));
    $$('[data-ov-shape]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ovShape === o.shape)));
    $('[data-ov="border"]').setAttribute('aria-pressed', String(o.border));
    $('[data-ov="shadow"]').setAttribute('aria-pressed', String(o.shadow));
    $('[data-ov="crop"]').setAttribute('aria-pressed', String(ovCrop));
    $('[data-ov="flip"]').setAttribute('aria-pressed', String(!!o.flip));
  }
  function addOverlay(pid: string, k = 0): OverlayLayer {
    const p = photos.get(pid)!;
    const o: OverlayLayer = {
      id: uid(),
      pid,
      x: clamp(0.5 + k * 0.05, 0.1, 0.9),
      y: clamp(0.5 + k * 0.05, 0.1, 0.9),
      w: 0.42,
      aspect: clamp(p.h / p.w, 0.3, 3),
      zoom: 1,
      cx: 0.5,
      cy: 0.5,
      rot: 0,
      opacity: 1,
      shape: 'round',
      border: true,
      shadow: true,
    };
    // keep tall photos inside the canvas
    const maxW = (0.8 * geo.H) / (o.aspect * geo.W);
    o.w = Math.min(o.w, maxW);
    doc.overlays.push(o);
    return o;
  }
  function removeOverlay(id: string) {
    doc.overlays = doc.overlays.filter((o) => o.id !== id);
    if (selOv === id) selOv = null;
    ovCrop = false;
    commit();
    syncCellTools();
    requestDraw();
  }
  /* ---------- stickers & emoji ---------- */

  const STICKER_PX = 512;
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
  async function stickerPhoto(key: string) {
    if (photos.has(key)) return photos.get(key)!;
    let img: CanvasImageSource;
    let w = STICKER_PX;
    let h = STICKER_PX;
    if (key.startsWith('emoji:')) {
      const c = document.createElement('canvas');
      c.width = c.height = STICKER_PX;
      const x = c.getContext('2d')!;
      x.font = `${Math.round(STICKER_PX * 0.82)}px ${EMOJI_FONT}`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(key.slice(6), STICKER_PX / 2, STICKER_PX * 0.55);
      img = c;
    } else {
      const im = new Image();
      im.src = key.slice(6);
      await im.decode();
      img = im;
      w = im.naturalWidth;
      h = im.naturalHeight;
    }
    const p: Photo = { id: key, name: key, full: img, preview: img, url: '', w, h };
    photos.set(key, p);
    return p;
  }
  async function addSticker(key: string) {
    let p: Photo;
    try {
      p = await stickerPhoto(key);
    } catch {
      toast(S.loadError.replace('{name}', ''));
      return;
    }
    const n = doc.overlays.filter((o) => o.sticker).length % 5;
    const aspect = p.h / p.w;
    const o: OverlayLayer = {
      id: uid(),
      pid: p.id,
      x: clamp(0.5 + (n - 2) * 0.07, 0.15, 0.85),
      y: clamp(0.5 + (n - 2) * 0.05, 0.15, 0.85),
      w: 0.26,
      aspect,
      zoom: 1,
      cx: 0.5,
      cy: 0.5,
      rot: 0,
      opacity: 1,
      shape: 'rect',
      border: false,
      shadow: false,
      sticker: true,
      flip: false,
    };
    o.w = Math.min(o.w, (0.5 * geo.H) / (aspect * geo.W));
    doc.overlays.push(o);
    selOv = o.id;
    sel = -1;
    selText = null;
    ovCrop = false;
    commit();
    syncCellTools();
    layoutCanvas();
    if (matchMedia('(max-width: 900px)').matches) openSheet(null);
  }

  const stickerSheet = $('#sticker-sheet');
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-emoji],[data-sticker]');
    if (!b || !stickerSheet.contains(b)) return;
    addSticker(b.dataset.emoji ? `emoji:${b.dataset.emoji}` : `asset:${b.dataset.sticker}`);
  });
  $$('[data-sheet-tab]').forEach((tab) =>
    tab.addEventListener('click', () => {
      const id = tab.dataset.sheetTab!;
      const sheet = tab.closest('.sheet')!;
      sheet.querySelectorAll('[data-sheet-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === tab)));
      sheet.querySelectorAll<HTMLElement>('[data-sheet-pane]').forEach((pane) => (pane.hidden = pane.dataset.sheetPane !== id));
    }),
  );

  /* ---------- design: scrapbook themes, frames, image backgrounds ---------- */

  const designSheet = $('#design-sheet');
  /** A plain background replaces the theme page, so the photos go back to the last layout. */
  function leaveScrap() {
    if (doc.mode !== 'scrap') return;
    doc.mode = 'templates';
    doc.scrap = undefined;
    if (doc.bg.startsWith('tpl:')) doc.bg = '#ffffff';
    setTree((TEMPLATES.find((t) => t.id === doc.tpl) ?? firstTpl).tree());
  }
  function setScrap(slug: string) {
    if (!SCRAP[slug]) return;
    const pids = [...doc.slots.map((s) => s.pid).filter((id): id is string => !!id && photos.has(id))];
    doc.mode = 'scrap';
    doc.scrap = slug;
    doc.bg = `tpl:${slug}`;
    doc.frame = undefined;
    const r = RATIOS.find((x) => x.id === doc.ratio);
    if (!r || r.w > r.h) doc.ratio = '1:1';
    const n = SCRAP[slug].square.length;
    doc.slots = Array.from({ length: n }, (_, i) => newSlot(pids[i] ?? null));
    autofill();
    sel = -1;
  }
  designSheet.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-scrap],[data-frame],[data-bgimg]');
    if (!b) return;
    if (b.dataset.scrap) setScrap(b.dataset.scrap);
    else if (b.dataset.frame !== undefined) doc.frame = b.dataset.frame || undefined;
    else {
      leaveScrap();
      doc.bg = b.dataset.bgimg!;
    }
    commit();
    layoutCanvas();
  });
  $('#add-design').addEventListener('click', () => openSheet('design'));

  /* ---------- sheets: stickers and design on every screen, panels on phones ---------- */

  type SheetName = 'layout' | 'style' | 'stickers' | 'design';
  function openSheet(name: SheetName | null) {
    if (name && root.dataset.sheet === name) name = null;
    if (name) root.dataset.sheet = name;
    else delete root.dataset.sheet;
    stickerSheet.hidden = name !== 'stickers';
    designSheet.hidden = name !== 'design';
    $('#add-sticker').setAttribute('aria-expanded', String(name === 'stickers'));
    $('#add-design').setAttribute('aria-expanded', String(name === 'design'));
    $$('[data-mobile]').forEach((b) => {
      if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(b.dataset.mobile === name));
    });
  }
  $('#add-sticker').addEventListener('click', () => openSheet('stickers'));
  $$('[data-sheet-close]').forEach((b) => b.addEventListener('click', () => openSheet(null)));
  $$('[data-mobile]').forEach((b) =>
    b.addEventListener('click', () => {
      const m = b.dataset.mobile!;
      if (m === 'text') {
        openSheet(null);
        $('#add-text').click();
      } else if (m === 'photos') {
        openSheet(null);
        openPicker(-1);
      } else openSheet(m as SheetName);
    }),
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.dataset.sheet) openSheet(null);
  });

  // Android back: close what is open first (text editing, a sheet, a selection), then leave the editor.
  window.addEventListener('native-back', (e) => {
    if (editing) {
      e.preventDefault();
      closeEditor(true);
    } else if (root.dataset.sheet) {
      e.preventDefault();
      openSheet(null);
    } else if (sel >= 0 || selText || selOv) {
      e.preventDefault();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    }
  });

  $('#add-overlay').addEventListener('click', () => {
    pickerMode = 'overlay';
    pickerTarget = -1;
    fileInput.value = '';
    fileInput.click();
  });
  ovOpacity.addEventListener('input', () => {
    const o = ovById(selOv);
    if (!o) return;
    o.opacity = Number(ovOpacity.value) / 100;
    requestDraw();
  });
  ovOpacity.addEventListener('change', commit);
  $$('[data-ov-shape]').forEach((b) =>
    b.addEventListener('click', () => {
      const o = ovById(selOv);
      if (!o) return;
      o.shape = b.dataset.ovShape as OverlayShape;
      if (o.shape === 'circle') {
        o.w = o.w * Math.min(1, o.aspect); // square frame from the shorter side
        o.aspect = 1;
      }
      commit();
      syncOverlayTools();
      requestDraw();
    }),
  );
  $$('[data-ov]').forEach((b) =>
    b.addEventListener('click', () => {
      const o = ovById(selOv);
      if (!o) return;
      const list = doc.overlays;
      const i = list.indexOf(o);
      switch (b.dataset.ov) {
        case 'border':
          o.border = !o.border;
          break;
        case 'shadow':
          o.shadow = !o.shadow;
          break;
        case 'flip':
          o.flip = !o.flip;
          break;
        case 'crop':
          ovCrop = !ovCrop;
          syncOverlayTools();
          requestDraw();
          return;
        case 'up':
          if (i < list.length - 1) [list[i], list[i + 1]] = [list[i + 1], list[i]];
          break;
        case 'down':
          if (i > 0) [list[i], list[i - 1]] = [list[i - 1], list[i]];
          break;
        case 'delete':
          removeOverlay(o.id);
          return;
      }
      commit();
      syncOverlayTools();
      requestDraw();
    }),
  );

  /* ---------- text tools ---------- */

  const textTools = $('#text-tools');
  const fontSelect = $<HTMLSelectElement>('#text-font');
  const textColor = $<HTMLInputElement>('#text-color');
  const editor = $<HTMLTextAreaElement>('#text-edit');
  const measureCtx = document.createElement('canvas').getContext('2d')!;

  function syncTextTools() {
    const t = textById(selText);
    textTools.hidden = !t;
    if (!t) return;
    fontSelect.value = t.font;
    textColor.value = t.color;
    (textColor.parentElement as HTMLElement).style.setProperty('--c', t.color);
    $$('[data-text-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.textStyle === t.style)));
    $('[data-text="align"]').dataset.align = t.align;
  }

  function addText(text: string, opts: Partial<TextLayer> = {}) {
    const t: TextLayer = {
      id: uid(),
      text,
      x: 0.5,
      y: 0.5,
      size: 70,
      color: '#ffffff',
      font: 'sans',
      style: 'shadow',
      align: 'center',
      ...opts,
    };
    doc.texts.push(t);
    return t;
  }
  function removeText(id: string) {
    doc.texts = doc.texts.filter((t) => t.id !== id);
    if (selText === id) selText = null;
    commit();
    syncCellTools();
    requestDraw();
  }

  $('#add-text').addEventListener('click', () => {
    if (editing) closeEditor(true);
    const t = addText(S.textPlaceholder);
    selText = t.id;
    sel = -1;
    commit();
    syncCellTools();
    paint();
    openEditor(t.id, true);
  });

  fontSelect.addEventListener('change', () => {
    const t = textById(selText);
    if (!t) return;
    t.font = fontSelect.value;
    commit();
    requestDraw();
  });
  textColor.addEventListener('input', () => {
    const t = textById(selText);
    if (!t) return;
    t.color = textColor.value;
    (textColor.parentElement as HTMLElement).style.setProperty('--c', t.color);
    requestDraw();
  });
  textColor.addEventListener('change', commit);
  $$('[data-text-style]').forEach((b) =>
    b.addEventListener('click', () => {
      const t = textById(selText);
      if (!t) return;
      t.style = b.dataset.textStyle as TextStyle;
      commit();
      syncTextTools();
      requestDraw();
    }),
  );
  $$('[data-text]').forEach((b) =>
    b.addEventListener('click', () => {
      const t = textById(selText);
      if (!t) return;
      switch (b.dataset.text) {
        case 'smaller':
          t.size = clamp(t.size / 1.15, 12, 400);
          break;
        case 'larger':
          t.size = clamp(t.size * 1.15, 12, 400);
          break;
        case 'align':
          t.align = t.align === 'center' ? 'left' : t.align === 'left' ? 'right' : 'center';
          break;
        case 'edit':
          openEditor(t.id, true);
          return;
        case 'delete':
          removeText(t.id);
          return;
      }
      commit();
      syncTextTools();
      requestDraw();
    }),
  );

  /** Edit a caption in place with a textarea laid over the canvas. */
  function placeEditor(t: TextLayer) {
    const px = t.size * geo.unit * viewScale; // CSS px
    const f = fontOf(t.font);
    measureCtx.font = `${f.weight} ${px}px ${f.family}`;
    const lines = (editor.value || ' ').split('\n');
    const w = Math.max(...lines.map((l) => measureCtx.measureText(l).width), px);
    const cr = canvas.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    Object.assign(editor.style, {
      left: `${cr.left - wr.left + t.x * cr.width}px`,
      top: `${cr.top - wr.top + t.y * cr.height}px`,
      width: `${Math.ceil(w + px * 0.6)}px`,
      height: `${Math.ceil(lines.length * px * LINE + px * 0.3)}px`,
      font: `${f.weight} ${px}px/${LINE} ${f.family}`,
      textAlign: t.align,
      color: t.style === 'box' ? inkOn(t.color) : t.color,
      background: t.style === 'box' ? t.color : 'rgb(30 33 38 / 0.35)',
      borderRadius: `${px * 0.2}px`,
    });
  }
  function openEditor(id: string, selectAll = false) {
    const t = textById(id);
    if (!t) return;
    editing = id;
    selText = id;
    editor.hidden = false;
    editor.value = t.text;
    placeEditor(t);
    requestDraw();
    editor.focus({ preventScroll: true });
    if (selectAll) editor.select();
    syncCellTools();
  }
  function closeEditor(save: boolean) {
    const t = textById(editing);
    editing = null;
    editor.hidden = true;
    if (t && save) {
      if (!editor.value.trim()) {
        removeText(t.id);
        return;
      }
      t.text = editor.value;
      commit();
    }
    requestDraw();
  }
  editor.addEventListener('input', () => {
    const t = textById(editing);
    if (!t) return;
    placeEditor(t);
  });
  editor.addEventListener('blur', () => editing && closeEditor(true));
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      closeEditor(true);
      canvas.focus({ preventScroll: true });
    }
  });

  /* ---------- layout panel ---------- */

  $$('[data-mode]').forEach((b) =>
    b.addEventListener('click', () => {
      const mode = b.dataset.mode as Mode;
      if (mode === doc.mode) return;
      if (doc.mode === 'scrap' && doc.bg.startsWith('tpl:')) doc.bg = '#ffffff';
      doc.mode = mode;
      doc.scrap = undefined;
      sel = -1;
      if (mode === 'templates') {
        const tpl = TEMPLATES.find((t) => t.id === doc.tpl) ?? firstTpl;
        setTree(tpl.tree());
      } else if (mode === 'grid') {
        setTree(grid(doc.rows, doc.cols));
      } else {
        rebuildStitch();
      }
      commit();
      layoutCanvas();
    }),
  );

  $$('[data-tpl]').forEach((b) =>
    b.addEventListener('click', () => {
      const tpl = TEMPLATES.find((t) => t.id === b.dataset.tpl);
      if (!tpl) return;
      leaveScrap();
      doc.tpl = tpl.id;
      doc.auto = false;
      sel = -1;
      setTree(tpl.tree());
      commit();
      layoutCanvas();
    }),
  );

  $$('[data-step]').forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.step as 'rows' | 'cols';
      const v = clamp(doc[k] + Number(b.dataset.d), 1, 10);
      if (v === doc[k]) return;
      doc[k] = v;
      doc.auto = false;
      sel = -1;
      setTree(grid(doc.rows, doc.cols));
      commit();
      layoutCanvas();
    }),
  );

  $$('[data-stitch]').forEach((b) =>
    b.addEventListener('click', () => {
      doc.stitchDir = b.dataset.stitch as 'col' | 'row';
      rebuildStitch();
      commit();
      layoutCanvas();
    }),
  );

  /* ---------- style panel ---------- */

  $$('[data-ratio]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.ratio === 'auto') return;
      doc.ratio = b.dataset.ratio!;
      commit();
      layoutCanvas();
    }),
  );

  for (const id of ['gap', 'pad', 'radius'] as const) {
    const input = $<HTMLInputElement>('#' + id);
    input.addEventListener('input', () => {
      doc[id] = Number(input.value);
      (input.nextElementSibling as HTMLOutputElement).value = input.value;
      if (doc.mode === 'stitch') layoutCanvas();
      else requestDraw();
    });
    input.addEventListener('change', commit);
  }

  $$('[data-bg]').forEach((b) =>
    b.addEventListener('click', () => {
      leaveScrap();
      doc.bg = b.dataset.bg!;
      commit();
      requestDraw();
    }),
  );
  const bgCustom = $<HTMLInputElement>('#bg-custom');
  bgCustom.addEventListener('input', () => {
    doc.bg = bgCustom.value;
    syncSwatches();
    requestDraw();
  });
  bgCustom.addEventListener('change', commit);

  /* ---------- export ---------- */

  $$('[data-format]').forEach((b) =>
    b.addEventListener('click', () => {
      prefs.format = b.dataset.format as Prefs['format'];
      savePrefs();
      syncUI();
    }),
  );
  $$('[data-size]').forEach((b) =>
    b.addEventListener('click', () => {
      prefs.size = Number(b.dataset.size);
      savePrefs();
      syncUI();
    }),
  );
  const quality = $<HTMLInputElement>('#quality');
  quality.addEventListener('input', () => {
    prefs.quality = Number(quality.value);
    (quality.nextElementSibling as HTMLOutputElement).value = quality.value;
  });
  quality.addEventListener('change', savePrefs);

  function exportSize(short: number) {
    const g = geometry(short);
    const MAX_SIDE = 16000;
    const MAX_AREA = 120_000_000;
    let k = Math.min(1, MAX_SIDE / Math.max(g.W, g.H), Math.sqrt(MAX_AREA / (g.W * g.H)));
    return { short: Math.floor(short * k), W: Math.round(g.W * k), H: Math.round(g.H * k) };
  }

  async function renderBlob(format: Prefs['format']): Promise<Blob> {
    if (editing) closeEditor(true);
    await fontsReady();
    await document.fonts.ready;
    await whenAssetsReady();
    let short = exportSize(prefs.size).short;
    for (let attempt = 0; attempt < 4; attempt++) {
      const g = geometry(short);
      const c = document.createElement('canvas');
      c.width = g.W;
      c.height = g.H;
      const x = c.getContext('2d');
      if (x) {
        draw(x, g, { scale: 1, full: true, preview: false, opaque: format === 'jpeg' });
        const blob = await new Promise<Blob | null>((res) =>
          c.toBlob(res, 'image/' + format, format === 'png' ? undefined : prefs.quality / 100),
        );
        c.width = c.height = 0;
        if (blob) return blob;
      }
      short = Math.floor(short * 0.7); // the browser refused this size; try smaller
    }
    throw new Error('render failed');
  }

  const hasPhotos = () =>
    doc.slots.some((s) => s.pid && photos.has(s.pid)) || doc.overlays.some((o) => photos.has(o.pid));
  const fileName = (format: string) => {
    const d = new Date();
    const pad2 = (n: number) => String(n).padStart(2, '0');
    const ext = format === 'jpeg' ? 'jpg' : format;
    return `collage-${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}.${ext}`;
  };

  const downloadBtn = $<HTMLButtonElement>('#download');
  downloadBtn.addEventListener('click', async () => {
    if (!hasPhotos()) return toast(S.emptyExport);
    downloadBtn.disabled = true;
    try {
      const blob = await renderBlob(prefs.format);
      if (isNative()) {
        try {
          await saveToGallery(blob, fileName(prefs.format));
          toast(S.savedToGallery);
        } catch {
          toast(S.saveFailed);
        }
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName(prefs.format);
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      toast(S.downloaded);
    } finally {
      downloadBtn.disabled = !hasPhotos();
    }
  });

  $('#copy').addEventListener('click', async () => {
    if (!hasPhotos()) return toast(S.emptyExport);
    try {
      // Pass a promise so Safari keeps the user gesture while we render.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': renderBlob('png') })]);
      toast(S.copied);
    } catch {
      toast(S.copyFailed);
    }
  });

  const shareBtn = $<HTMLButtonElement>('#share');
  try {
    const probe = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' });
    shareBtn.hidden = !isNative() && !(navigator.canShare && navigator.canShare({ files: [probe] }) && matchMedia('(pointer: coarse)').matches);
  } catch {}
  shareBtn.addEventListener('click', async () => {
    if (!hasPhotos()) return toast(S.emptyExport);
    try {
      const blob = await renderBlob(prefs.format);
      if (isNative()) return await shareFile(blob, fileName(prefs.format));
      await navigator.share({ files: [new File([blob], fileName(prefs.format), { type: blob.type })] });
    } catch {}
  });

  /* ---------- tray ---------- */

  const trayList = $<HTMLUListElement>('#tray-list');
  function renderTray() {
    const inUse = used();
    const existing = new Map([...trayList.children].map((li) => [(li as HTMLElement).dataset.pid!, li as HTMLElement]));
    const frag = document.createDocumentFragment();
    for (const id of doc.order) {
      const p = photos.get(id);
      if (!p) continue;
      let li = existing.get(id);
      if (!li) {
        li = document.createElement('li');
        li.dataset.pid = id;
        li.draggable = true;
        li.innerHTML = `<button type="button" class="thumb" aria-label="${p.name.replace(/"/g, '&quot;')}"><img alt="" src="${p.url}" draggable="false"></button><button type="button" class="thumb-x" aria-label="${S.removePhoto}" title="${S.removePhoto}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
        li.addEventListener('dragstart', (e) => {
          e.dataTransfer!.setData('text/x-photo', id);
          e.dataTransfer!.effectAllowed = 'move';
        });
        li.addEventListener('dragend', () => {
          dropTarget = -1;
          requestDraw();
        });
        li.querySelector('.thumb')!.addEventListener('click', () => {
          if (doc.mode === 'stitch') return;
          let target = sel;
          if (target < 0) target = doc.slots.findIndex((s) => !s.pid || !photos.has(s.pid));
          if (target >= 0) placePhoto(id, target);
        });
        li.querySelector('.thumb-x')!.addEventListener('click', () => {
          doc.order = doc.order.filter((x) => x !== id);
          doc.slots.forEach((s, i) => {
            if (s.pid === id) doc.slots[i] = newSlot();
          });
          doc.overlays = doc.overlays.filter((o) => o.pid !== id);
          refreshLayout();
          commit();
          layoutCanvas();
        });
      }
      li.classList.toggle('in-use', inUse.has(id));
      frag.append(li);
    }
    trayList.replaceChildren(frag);
  }

  $('#shuffle').addEventListener('click', () => {
    const ids = doc.order.slice();
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    doc.order = ids;
    if (doc.mode === 'stitch') rebuildStitch();
    else {
      doc.slots.forEach((s) => Object.assign(s, newSlot()));
      autofill();
    }
    commit();
    layoutCanvas();
  });

  $('#clear-all').addEventListener('click', () => {
    doc.order = [];
    doc.overlays = [];
    doc.slots = doc.slots.map(() => newSlot());
    doc.auto = true;
    if (doc.mode === 'stitch') rebuildStitch();
    sel = -1;
    commit();
    layoutCanvas();
  });

  /* ---------- UI sync ---------- */

  const toastTimer = { id: 0 };
  function toast(msg: string) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer.id);
    toastTimer.id = window.setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function setPressed(sel: string, attr: string, value: string, role: 'aria-pressed' | 'aria-checked' = 'aria-pressed') {
    $$(sel).forEach((b) => b.setAttribute(role, String(b.getAttribute(attr) === value)));
  }
  function syncSwatches() {
    const preset = !doc.bg.startsWith('#') || $$('[data-bg]').some((b) => b.dataset.bg === doc.bg);
    setPressed('[data-bg]', 'data-bg', doc.bg);
    const custom = $('.swatch-custom');
    custom.setAttribute('aria-pressed', String(!preset));
    if (!preset) {
      custom.style.setProperty('--c', doc.bg);
      bgCustom.value = doc.bg;
    }
  }

  function syncUI() {
    const stitch = doc.mode === 'stitch';
    setPressed('[data-mode]', 'data-mode', doc.mode, 'aria-checked');
    $$('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== (doc.mode === 'scrap' ? 'templates' : doc.mode)));
    setPressed('[data-scrap]', 'data-scrap', doc.mode === 'scrap' ? doc.scrap ?? '' : '');
    setPressed('[data-frame]', 'data-frame', doc.frame ?? '');
    setPressed('[data-bgimg]', 'data-bgimg', doc.bg);
    setPressed('[data-tpl]', 'data-tpl', doc.mode === 'templates' ? doc.tpl : '');
    setPressed('[data-stitch]', 'data-stitch', doc.stitchDir, 'aria-checked');
    $$('.tgroup').forEach((g) => g.classList.toggle('fits', Number(g.dataset.count) === doc.order.length));
    $<HTMLOutputElement>('#rows-out').value = String(doc.rows);
    $<HTMLOutputElement>('#cols-out').value = String(doc.cols);

    $$<HTMLButtonElement>('[data-ratio]').forEach((b) => {
      const auto = b.dataset.ratio === 'auto';
      b.hidden = auto ? !stitch : stitch;
      b.setAttribute('aria-pressed', String(auto ? stitch : !stitch && b.dataset.ratio === doc.ratio));
    });
    for (const id of ['gap', 'pad', 'radius'] as const) {
      const input = $<HTMLInputElement>('#' + id);
      input.value = String(doc[id]);
      (input.nextElementSibling as HTMLOutputElement).value = String(doc[id]);
    }
    syncSwatches();

    setPressed('[data-format]', 'data-format', prefs.format);
    setPressed('[data-size]', 'data-size', String(prefs.size));
    quality.value = String(prefs.quality);
    (quality.nextElementSibling as HTMLOutputElement).value = String(prefs.quality);
    $('#quality-row').hidden = prefs.format === 'png';
    const ex = exportSize(prefs.size);
    $('#export-dims').textContent = `${ex.W} × ${ex.H} px`;
    $('#dims').textContent = `${ex.W} × ${ex.H}`;

    const n = doc.order.length;
    $('#empty').hidden = n > 0 || doc.overlays.length > 0;
    $('#photo-count').textContent = n ? String(n) : '';
    $('#tray-hint').hidden = n === 0 || doc.mode === 'stitch';
    $<HTMLButtonElement>('#shuffle').disabled = n < 2;
    $<HTMLButtonElement>('#clear-all').disabled = n === 0 && !doc.overlays.length;
    downloadBtn.disabled = !hasPhotos();
    $<HTMLButtonElement>('#undo').disabled = hIndex <= 0;
    $<HTMLButtonElement>('#redo').disabled = hIndex >= history.length - 1;
    root.classList.toggle('has-photos', n > 0);
    renderTray();
    syncCellTools();
  }

  applyPreset();
  commit();
  layoutCanvas();

  function applyPreset() {
    const q = new URLSearchParams(location.search);
    const theme = q.get('theme');
    if (theme && SCRAP[theme]) {
      if (q.get('ratio') === '2:3') doc.ratio = '2:3';
      setScrap(theme);
      return;
    }
    let p: Preset | undefined = presetFor(q.get('preset') || '');
    const tplParam = q.get('tpl');
    if (!p && tplParam && TEMPLATES.some((t) => t.id === tplParam)) p = { mode: 'templates', tpl: tplParam };
    if (!p) return;
    if (p.ratio && RATIOS.some((r) => r.id === p!.ratio)) doc.ratio = p.ratio;
    if (p.mode === 'grid') {
      doc.mode = 'grid';
      doc.rows = p.rows ?? 3;
      doc.cols = p.cols ?? 3;
      doc.auto = false;
      setTree(grid(doc.rows, doc.cols));
    } else if (p.mode === 'stitch') {
      doc.mode = 'stitch';
      doc.stitchDir = p.dir ?? 'col';
      rebuildStitch();
    } else if (p.tpl) {
      const tpl = TEMPLATES.find((t) => t.id === p!.tpl);
      if (tpl) {
        doc.mode = 'templates';
        doc.tpl = tpl.id;
        doc.auto = !!p.auto;
        setTree(tpl.tree());
      }
    }
    if (p.overlay) doc.overlayFlow = true;
    if (p.text) addText(S.sampleCaption, { y: 0.9, size: 56, style: 'box', color: '#ffffff' });
  }
}
