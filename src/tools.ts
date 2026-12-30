// SEO tool pages. Each one opens the studio with a preset.

export type Preset = {
  mode?: 'templates' | 'grid' | 'stitch';
  tpl?: string;
  ratio?: string;
  rows?: number;
  cols?: number;
  dir?: 'col' | 'row';
  text?: boolean; // start with a sample caption
  auto?: boolean; // keep choosing the template from the photo count
  overlay?: boolean; // first photo is the background, the rest become overlays
};

export const TOOLS = [
  { slug: '9-photo-collage', preset: { mode: 'templates', tpl: '9-grid', ratio: '1:1' } },
  { slug: 'photo-stitcher', preset: { mode: 'stitch', dir: 'col' } },
  { slug: 'story-collage', preset: { mode: 'templates', tpl: '3v', ratio: '9:16', auto: true } },
  { slug: 'side-by-side-photos', preset: { mode: 'templates', tpl: '2h', ratio: '1:1' } },
  { slug: 'photo-grid', preset: { mode: 'grid', rows: 2, cols: 3, ratio: '3:2' } },
  { slug: 'photo-overlay', preset: { mode: 'templates', tpl: '1', ratio: '4:5', overlay: true } },
  { slug: 'collage-with-text', preset: { mode: 'templates', tpl: '3-top', ratio: '4:5', text: true } },
] as const satisfies { slug: string; preset: Preset }[];

export type ToolSlug = (typeof TOOLS)[number]['slug'];
export const TOOL_SLUGS = TOOLS.map((t) => t.slug) as ToolSlug[];
export const presetFor = (slug: string): Preset | undefined =>
  (TOOLS as readonly { slug: string; preset: Preset }[]).find((t) => t.slug === slug)?.preset;

/** Text fonts available on the canvas. */
export const TEXT_FONTS = [
  { id: 'sans', label: 'Onest', family: "'Onest Variable', system-ui, sans-serif", weight: 700 },
  { id: 'serif', label: 'Playfair', family: "'Playfair Display', Georgia, serif", weight: 700 },
  { id: 'hand', label: 'Caveat', family: "'Caveat', 'Segoe Print', cursive", weight: 700 },
  { id: 'mono', label: 'Mono', family: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace", weight: 600 },
] as const;
