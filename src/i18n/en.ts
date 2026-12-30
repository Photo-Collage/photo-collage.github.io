const en = {
  meta: {
    title: "Photo Collage Maker: free, private, no sign-up",
    description:
      'Free online photo collage maker. 30+ layouts, grids, stitching, text and photo overlays. Export up to 4K. No sign-up, photos stay on your device.',
  },
  skip: 'Skip to editor',
  language: 'Language',

  layout: 'Layout',
  modeTemplates: 'Templates',
  modeGrid: 'Grid',
  modeStitch: 'Stitch',
  rows: 'Rows',
  cols: 'Columns',
  stitchHint: 'Photos are joined edge to edge at their original proportions. Good for screenshots and panoramas.',
  vertical: 'Vertical',
  horizontal: 'Horizontal',
  photosCount: '{n} photos',

  style: 'Style',
  ratio: 'Size',
  ratioAuto: 'Auto',
  spacing: 'Spacing',
  border: 'Border',
  corners: 'Corners',
  background: 'Background',
  transparent: 'Transparent',
  customColor: 'Custom color',

  export: 'Export',
  format: 'Format',
  resolution: 'Resolution',
  quality: 'Quality',
  download: 'Download',
  copy: 'Copy',
  share: 'Share',
  copied: 'Copied to clipboard',
  downloaded: 'Downloaded',
  copyFailed: 'Your browser blocked copying. Use Download instead.',

  dropTitle: 'Drop photos here',
  dropText: 'or paste with Ctrl+V. Photos stay on your device.',
  dropTitleTouch: "Start with your photos",
  dropTextTouch: "Pick them from the gallery. Photos stay on your device.",
  addPhotos: 'Add photos',
  photos: 'Photos',
  shuffle: 'Shuffle',
  clear: 'Clear all',
  removePhoto: 'Remove photo',
  trayHint: 'Drag a photo onto a cell, or select a cell and tap a photo.',
  undo: 'Undo',
  redo: 'Redo',

  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  rotate: 'Rotate',
  flip: 'Flip',
  replace: 'Replace',
  emptyCell: 'Remove from cell',
  cellHint: 'Drag to move inside the cell. Drag onto another cell to swap.',

  dropping: 'Release to add photos',
  loadError: "Couldn't open {name}. Try JPG, PNG, WebP or AVIF.",
  emptyExport: 'Add at least one photo first.',

  howTitle: 'How it works',
  steps: [
    ["Add photos", "Drop them on the canvas or pick them from your phone. A screenshot pasted with Ctrl+V works too."],
    ["Pick a layout", "Photos land in the cells that fit their shape."],
    ["Make it yours", "Change the spacing, the corners and the background. Add a caption or put a second photo on top, then drag things around until it looks right."],
    ["Download", "JPG, PNG or WebP, up to 4320 px."],
  ],
  featTitle: 'Made for quick, clean collages',
  features: [
    ["Private by design", "Nothing is uploaded. The collage is drawn right in your browser, so there is no account to create and no watermark to remove."],
    ["Resize cells by dragging", "Grab the line between two photos and move it."],
    ["Exact social sizes", "1:1, 4:5 and 9:16 export at 1080 × 1080, 1080 × 1350 and 1080 × 1920. Posts and stories fit without cropping."],
    ["Stitch screenshots", "Join a long chat or a panorama into one image."],
    ["Undo everything", "Made a mess? Ctrl+Z steps back through every change, from layouts to captions, and Ctrl+Shift+Z brings it all back."],
    ["Works on any device", "Phone, tablet or laptop, in any modern browser."],
  ],
  faqTitle: 'Questions',
  faq: [
    ["Is it free?", "Yes, completely."],
    ["Are my photos uploaded anywhere?", "No. The collage is drawn in your browser and the photos stay on your device the whole time. Close the tab and they are gone."],
    ["How many photos can I use?", "Up to 16 in a template and up to 100 in a custom grid. Stitching has no fixed limit."],
    ["What size is the result?", "1080, 2160 or 4320 px on the short side. For stories, 9:16 at 1080 gives exactly 1080 × 1920, the size Instagram and TikTok expect."],
    ["Which formats can I open?", "Anything your browser can show: JPG, PNG, WebP, AVIF, GIF. HEIC opens in Safari."],
    ["Can I make a transparent PNG?", "Yes. Choose the transparent background and export as PNG."],
  ],
  footer: 'Photos are processed on your device and never uploaded.',
};

export type Strings = {
  [K in keyof typeof en]: (typeof en)[K] extends string ? string : (typeof en)[K] extends { title: string } ? { title: string; description: string } : [string, string][];
};

export default en as Strings;
