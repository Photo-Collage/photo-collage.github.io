import type { Guides } from './types';

const en: Guides = {
  '9-photo-collage': {
    howTitle: 'How to make a 9-photo collage',
    steps: [
      ['Open the 3 × 3 grid', 'Nine square cells at 1:1, ready for an Instagram post.'],
      ['Add nine photos', 'Select them all at once or drop them on the canvas. They fill the cells in the order you picked them, left to right and top to bottom.'],
      ['Arrange the grid', 'Drag a photo onto another cell to swap the two. Drag inside a cell to choose which part of the photo shows.'],
      ['Download', 'A JPG at 1080 px is plenty for social media.'],
    ],
    tipsTitle: 'Tips for a better 9-photo grid',
    tips: [
      ['Give one photo the spotlight', 'When a single shot carries the story, switch to the layout with one large photo and eight small ones around it. Weddings and trip highlights work especially well this way.'],
      ['Keep the colors close', 'Nine photos read as one picture when they share a tone.'],
      ['Use 4:5 for the feed', 'A 4:5 collage is taller than a square, so it fills more of the screen while people scroll.'],
      ['Mind the spacing', 'Thin white gaps look tidy on a light feed. Zero spacing turns the grid into one seamless mosaic, and a dark background gives it the feel of a gallery wall.'],
    ],
    faq: [
      ['Can I make the cells different sizes?', 'Yes. Drag the line between two photos.'],
      ['What if I have fewer than nine photos?', 'The empty cells stay blank and show the background color in the download. If that is not what you want, switch to a template made for your exact number of photos and everything moves into place.'],
      ['Which size is best for Instagram?', '1:1 at 1080 px for a square post. For a taller post, 4:5 at 1080 px gives 1080 × 1350.'],
      ['Can I print a 9-photo collage?', 'Export at 4320 px and a square collage prints sharply up to about 36 × 36 cm.'],
    ],
  },

  'photo-stitcher': {
    howTitle: 'How to stitch screenshots together',
    steps: [
      ['Choose a direction', 'Vertical suits chats and long pages. For a panorama, switch to horizontal.'],
      ['Add the screenshots in order', 'Select them in the order they should appear. Got one in the wrong place? Drag it onto another screenshot and the two swap.'],
      ['Remove the gaps', 'Set spacing and border to 0.'],
      ['Save as PNG', 'PNG keeps the text in screenshots crisp, which matters when someone zooms in to read it. Pick JPG only when the file has to be small.'],
    ],
    tipsTitle: 'Tips for clean stitched images',
    tips: [
      ['Take the screenshots on one device', 'Screenshots of the same width line up perfectly.'],
      ['Overlap a little when scrolling', 'Scroll so that each screenshot repeats a line or two from the one before. Nobody has to guess what was said between them.'],
      ['Rotate before you stitch', 'A landscape screenshot can be turned with the rotate button, and the layout adjusts to its new shape right away.'],
      ['Watch very long images', 'Browsers can only save images up to a certain size, so very tall results are scaled to stay under 16,000 px. For a long chat at full resolution, make two images instead of one.'],
    ],
    faq: [
      ['Is any part of my screenshots cropped?', 'No. Every image keeps its original proportions.'],
      ['How many screenshots can I join?', 'As many as you like. The final image is scaled down only if it gets bigger than your browser can export, which takes dozens of screenshots.'],
      ['Can I stitch photos side by side?', 'Yes, switch the direction to horizontal. The photos are joined left to right at the same height.'],
      ['Are my chats uploaded anywhere?', 'No. Everything happens in your browser, so private conversations stay private.'],
    ],
  },

  'story-collage': {
    howTitle: 'How to make a collage for stories',
    steps: [
      ['Start at 9:16', 'The canvas is already the full-screen size of Instagram, TikTok and WhatsApp stories.'],
      ['Add your photos', 'The editor picks a layout for however many photos you add.'],
      ['Add a caption', 'Use Add text for a title or a date. Keep it away from the top and bottom edges, because that is where the app puts your name, the reply bar and its own buttons.'],
      ['Share or download', 'On a phone, tap Share. On a computer, download the 1080 × 1920 JPG.'],
    ],
    tipsTitle: 'Tips for story collages',
    tips: [
      ['Keep the edges free', 'Story apps cover roughly the top and bottom 15% of the screen. Faces and text belong in the middle.'],
      ['Use two or three photos', 'A story is on screen for a few seconds.'],
      ['Stack portrait photos', 'Photos taken upright fit 9:16 cells best, while landscape shots look good as a stack of wide horizontal strips with a little space between them.'],
      ['Round the corners', 'A small radius and a colored background make the collage look designed rather than cropped.'],
    ],
    faq: [
      ['Will Instagram crop my collage?', 'No. At 1080 × 1920 it matches the story frame exactly.'],
      ['Can I use it for TikTok and Reels covers?', 'Yes. TikTok, Reels and YouTube Shorts all use the same 9:16 format, so one collage works everywhere.'],
      ['How many photos fit in a story collage?', 'Up to 16. Two to five usually read best on a phone, because each photo stays large enough to recognize at a glance.'],
      ['Can I change the layout after adding photos?', 'Yes, pick any template.'],
    ],
  },

  'side-by-side-photos': {
    howTitle: 'How to put two photos side by side',
    steps: [
      ['Start with the split layout', 'Two equal cells, next to each other.'],
      ['Add both photos', 'The first goes on the left and the second on the right. Drag one onto the other to swap them.'],
      ['Line them up', 'Drag inside each cell and use the zoom buttons until both subjects sit at the same height and appear at roughly the same size.'],
      ['Label and download', 'Add “Before” and “After” with Add text, then download.'],
    ],
    tipsTitle: 'Tips for before-and-after photos',
    tips: [
      ['Match the framing', 'A comparison only works when both photos show the subject at the same size and angle. Zoom in on the wider shot until the two match.'],
      ['Move the divider', 'Drag the line between the photos to give one side more room.'],
      ['Pick the right shape', 'Two portrait photos sit comfortably side by side on a square canvas. Landscape photos are better stacked, at 4:5 or 3:4.'],
      ['Use the label style', 'It keeps “Before” and “After” readable over any photo.'],
    ],
    faq: [
      ['Can I put the photos one above the other?', 'Yes. Choose the vertical split in Templates.'],
      ['Can I add a gap or a border between them?', 'Spacing sets the gap between the photos and Border sets the frame around them. Both work with any background color, including transparent.'],
      ['Can I compare more than two photos?', 'Sure. Templates go up to 16 photos, and a custom grid can hold up to 100.'],
      ['Do both photos need the same size?', 'No. Each photo fills its own cell, and you decide which part shows by dragging it inside the cell.'],
    ],
  },

  'photo-grid': {
    howTitle: 'How to make a photo grid',
    steps: [
      ['Set rows and columns', 'Anything from 1 × 1 to 10 × 10.'],
      ['Add photos', 'They fill the grid left to right, one row after another. Empty cells can be filled later by adding more photos or tapping a cell.'],
      ['Resize rows and columns', 'Drag the lines between cells to make a row taller or a column wider.'],
      ['Export', 'JPG, PNG or WebP.'],
    ],
    tipsTitle: 'Tips for photo grids',
    tips: [
      ['Plan the size first', 'Choose the canvas shape before adding photos: 1:1 for social media, A4 or 3:2 for print, 16:9 for a screen.'],
      ['Print at high resolution', 'An A4 grid exported at 2160 px prints at about 260 dpi, which is fine for a photo album. For a poster, or the sharpest possible print, choose 4320 px.'],
      ['Create rhythm', 'Make the middle row taller. The eye goes straight to it.'],
      ['Try a contact sheet look', 'Black background, thin spacing, many small frames.'],
    ],
    faq: [
      ['How many photos can a grid hold?', 'Up to 100.'],
      ['Can cells in a grid have different sizes?', 'Yes. Drag any line between cells to resize the rows and columns around it. For a layout with one large photo among smaller ones, the ready-made Templates are quicker.'],
      ['What happens to empty cells?', 'They show the background color in the downloaded image.'],
      ['Can I make a transparent grid?', 'Yes. Choose the transparent background and export as PNG or WebP, and only the photos will be visible.'],
    ],
  },

  'photo-overlay': {
    howTitle: 'How to overlay one photo on another',
    steps: [
      ['Add the background', 'The first photo fills the canvas.'],
      ['Add the photos to overlay', 'Every photo after that lands on top as its own layer. In any other collage, the Overlay photo button does the same thing.'],
      ['Place each layer', 'Drag to move it, pull a corner to resize, and turn the round handle on top to rotate.'],
      ['Style and download', 'Change the opacity, round the corners or make it a circle, and add a white border or a soft shadow before you download.'],
    ],
    tipsTitle: 'Tips for photo overlays',
    tips: [
      ['Crop inside the frame', 'Turn on Crop to move the photo inside its frame. The side handles make the frame itself wider or taller.'],
      ['Make a picture-in-picture', 'A small circle with a white border, tucked into a corner, works well for a portrait over a landscape or a close-up over a wide shot of the same place.'],
      ['Blend with opacity', 'At about 50% opacity, two photos merge into a double exposure.'],
      ['Stack several layers', 'Bring forward and Send backward decide which photo sits on top.'],
    ],
    faq: [
      ['Can I put a photo on top of a collage?', 'Yes. Build the collage first, then click Overlay photo, and the new layer sits above every cell.'],
      ['Can I rotate the overlay?', 'Drag the round handle above it. It snaps to straight angles, so leveling a photo takes a second.'],
      ['Can I add text over the overlay?', 'Yes. Text is always the top layer.'],
      ['Can I remove an overlay?', 'Select it and press Delete, or use the trash button in the toolbar. Changed your mind? Undo brings it back.'],
    ],
  },

  'collage-with-text': {
    howTitle: 'How to add text to a photo collage',
    steps: [
      ['Make the collage', 'Add photos and pick a layout. A sample caption is already there, waiting to be edited.'],
      ['Add or edit text', 'Click Add text, or double-click a caption, and type.'],
      ['Style the text', 'Pick a font, a color and one of three styles: plain, with a shadow, or on a label. The small and large A buttons change the size.'],
      ['Place it and download', 'Drag it into position.'],
    ],
    tipsTitle: 'Tips for readable captions',
    tips: [
      ['Pick the style for the photo', 'Shadow handles busy backgrounds well. The label style is readable over anything at all, while plain text suits calm areas like an open sky.'],
      ['Match the font to the mood', 'Caveat feels handwritten. Playfair is elegant enough for wedding invitations, and Onest stays clean for everyday posts.'],
      ['Keep it short', 'A title, a date, a place.'],
      ['Leave room at the edges', 'Previews in chats and feeds often trim the edges, so keep captions a little away from the border.'],
    ],
    faq: [
      ['How many text boxes can I add?', 'As many as you like, each with its own font, color, size and style.'],
      ['Which languages do the fonts support?', 'All four fonts cover Latin and Cyrillic. Chinese, Arabic and other scripts use the best matching font on your device.'],
      ['Can I move text after adding it?', 'Yes, anywhere on the canvas.'],
      ['Will the text look the same in the download?', 'Yes. It is drawn at the same size relative to the image, whether you export at 1080 px for a story or 4320 px for a print.'],
    ],
  },
};

export default en;
