"""Builds ready-to-paste GPT Image prompts for every app/site asset.

Outputs:
  GPT-IMAGE-PROMPTS.md          one prompt per file, grouped, copy-paste ready
  scripts/asset-prompts.jsonl   the same list for API batch generation
Run: python3 scripts/asset-prompts.py
"""
import json

SQ, PORTRAIT, LANDSCAPE = '1024x1024', '1024x1536', '1536x1024'
items = []  # dicts: section, file, size, background, prompt


def add(section, file, size, background, prompt):
    items.append(dict(section=section, file=file, size=size, background=background, prompt=' '.join(prompt.split())))


# ---------- 1. Stickers ----------
STICKER_STYLE = (
    'Flat vector illustration with bold clean shapes, smooth confident outlines in a slightly darker shade of each fill color, '
    'soft subtle gradient shading and tiny white highlight accents. A thick white die-cut sticker border surrounds the whole design, '
    'about 4% of the image width, with a very soft drop shadow under the sticker. Cute, friendly, modern, premium sticker-pack quality.'
)
DOODLE_STYLE = (
    'Hand-drawn doodle drawn with a thick marker line and playful, slightly imperfect strokes, flat color fills, no gradients. '
    'A thick white die-cut sticker border surrounds the whole design, about 4% of the image width, with a very soft drop shadow.'
)
SCRAP_STYLE = (
    'Realistic scrapbook craft element photographed flat from directly above, slightly textured paper or fabric look, '
    'soft natural shadow, true-to-life colors.'
)
STICKER_TAIL = (
    'Single object, centered, filling about 85% of the frame. No text, no letters, no numbers, no background scene. '
    'Transparent background, PNG.'
)

PACKS = {
    'love': ('rose pink #F36B8D, coral #FF8A6B, blush #FFD3DC, cream #FFF6EE and deep berry #B0294F', STICKER_STYLE, [
        ('heart-balloon', 'a shiny heart-shaped balloon with a curly string'),
        ('two-hearts', 'two hearts overlapping, one pink and one coral'),
        ('love-letter', 'a love letter envelope closed with a heart wax seal'),
        ('rose-bouquet', 'a bouquet of red roses wrapped in kraft paper with a ribbon'),
        ('winged-heart', 'a heart with tiny white angel wings'),
        ('cupid-arrow', "a heart pierced by cupid's arrow"),
        ('kiss-mark', 'a glossy lipstick kiss mark'),
        ('latte-hearts', 'two coffee cups side by side with heart latte art'),
        ('heart-sunglasses', 'heart-shaped sunglasses with pink lenses'),
        ('teddy-heart', 'a teddy bear hugging a red heart'),
        ('ring-box', 'an open ring box with a sparkling diamond ring'),
        ('heart-lock', 'a heart-shaped padlock with a small key'),
        ('love-potion', 'a round love potion bottle with pink liquid and a cork'),
        ('flower-heart', 'a heart made of tiny pink and white flowers'),
        ('macarons', 'a small stack of pink macarons'),
        ('heart-gem', 'a faceted sparkling heart gemstone'),
        ('heart-cookie', 'a heart-shaped cookie with pink icing and sprinkles'),
        ('swans', 'two white swans whose necks form a heart'),
        ('heart-cloud', 'a fluffy cloud raining small pink hearts'),
        ('cassette', 'a vintage cassette tape with a blank heart label'),
        ('heart-bubble', 'a heart-shaped thought bubble'),
        ('cherries', 'a pair of glossy red cherries joined at the stem'),
        ('heart-fire', 'a heart with small cartoon flames on top'),
        ('neon-heart', 'a glowing neon tube shaped like a heart, pink light'),
    ]),
    'birthday': ('sunny yellow #FFC93C, tangerine #FF8C42, sky blue #5BC0EB, mint #6FD6A8 and candy pink #FF6FA5', STICKER_STYLE, [
        ('party-hat', 'a cone party hat with zigzag stripes and a fluffy pompom'),
        ('cake', 'a two-tier birthday cake with three lit candles'),
        ('balloons', 'a bunch of three balloons tied together'),
        ('gift', 'a gift box with a big satin bow'),
        ('popper', 'a party popper bursting with confetti'),
        ('cupcake', 'a cupcake with swirled frosting and sprinkles'),
        ('garland', 'a short garland of triangle party flags'),
        ('cat-ears', 'a headband with cute cat ears, party accessory'),
        ('spring-glasses', 'novelty party glasses with eyes on springs'),
        ('horn', 'a striped party horn blower'),
        ('cake-slice', 'a slice of layered cake with a cherry on top'),
        ('llama-pinata', 'a colorful pinata shaped like a llama'),
        ('crown', 'a small golden party crown with gems'),
        ('star-balloon', 'a shiny star-shaped foil balloon'),
        ('ice-cream', 'an ice cream cone with two scoops and sprinkles'),
        ('sparkler', 'a lit sparkler stick with bright sparks'),
        ('lion-party', 'a cute lion cub wearing a party hat'),
        ('disco-ball', 'a sparkling mirrored disco ball'),
        ('presents', 'a stack of three wrapped presents'),
        ('foil-balloon', 'a round blank gold foil balloon'),
        ('candles', 'a row of four striped birthday candles'),
        ('donut', 'a donut with pink glaze and sprinkles'),
        ('streamers', 'curly ribbon streamers in several colors'),
        ('teddy-horn', 'a teddy bear blowing a party horn'),
    ]),
    'pets': ('warm caramel #D9965B, cream #FFF1DC, soft brown #8A5A3B, pastel blue #A7D3F2 and pink #FF9FB0', STICKER_STYLE, [
        ('corgi', 'a smiling corgi face'),
        ('tabby-cat', 'an orange tabby cat sitting'),
        ('paw', 'a single paw print'),
        ('bone', 'a dog bone'),
        ('cat-paw', 'a cat paw with pink toe beans'),
        ('bowl', 'a dog bowl full of kibble'),
        ('yarn', 'a ball of pastel yarn with a loose thread'),
        ('tennis-ball', 'a tennis ball'),
        ('fish-treat', 'a fish-shaped cat treat'),
        ('puppy-basket', 'a puppy sitting in a wicker basket'),
        ('sleeping-cat', 'a cat sleeping curled up'),
        ('bandana-dog', 'a happy dog wearing a red bandana'),
        ('bunny-carrot', 'a bunny eating a carrot'),
        ('hamster', 'a hamster with full round cheeks'),
        ('parrot', 'a colorful parrot'),
        ('goldfish', 'a goldfish in a round glass bowl'),
        ('dog-house', 'a small wooden dog house'),
        ('collar', 'a pet collar with a heart-shaped tag'),
        ('kitten-box', 'a kitten peeking out of a cardboard box'),
        ('pug', 'a pug face with big eyes'),
        ('leash', 'a coiled dog leash'),
        ('cat-bed', 'a round fluffy cat bed'),
        ('mouse-toy', 'a grey toy mouse'),
        ('wagging-dog', 'a dog wagging its tail with little motion lines'),
    ]),
    'summer': ('turquoise #2EC4B6, sand #F6D8AE, coral #FF6B6B, sunshine #FFD23F and ocean blue #3A86FF', STICKER_STYLE, [
        ('sun', 'a smiling sun wearing sunglasses'),
        ('palm', 'a palm tree'),
        ('umbrella', 'a striped beach umbrella'),
        ('flip-flops', 'a pair of flip-flops'),
        ('watermelon', 'a watermelon slice'),
        ('ice-pop', 'a dripping ice pop'),
        ('surfboard', 'a surfboard with a stripe'),
        ('seashell', 'a seashell'),
        ('starfish', 'a starfish'),
        ('airplane', 'a small airplane'),
        ('suitcase', 'a vintage suitcase covered in travel stickers without text'),
        ('camera', 'a retro camera'),
        ('coconut', 'a coconut drink with a straw and a tiny umbrella'),
        ('flamingo', 'an inflatable flamingo pool ring'),
        ('wave', 'a curling ocean wave'),
        ('map-pin', 'a folded map with a red location pin'),
        ('hot-air-balloon', 'a hot air balloon'),
        ('compass', 'a brass compass'),
        ('passport', 'a closed passport without text'),
        ('sunglasses', 'a pair of sunglasses'),
        ('lemonade', 'a glass of lemonade with ice and a lemon slice'),
        ('beach-ball', 'a beach ball'),
        ('sandcastle', 'a sandcastle with a small flag'),
        ('sailboat', 'a small sailboat'),
    ]),
    'flowers': ('sage green #8FB996, dusty rose #E5989B, lavender #B8A1D9, butter yellow #F9E79F and ivory #FFFDF5', STICKER_STYLE, [
        ('peony', 'a single pink peony'),
        ('daisy', 'a daisy'),
        ('tulip', 'a tulip'),
        ('sunflower', 'a sunflower'),
        ('lavender', 'a sprig of lavender'),
        ('eucalyptus', 'a eucalyptus branch'),
        ('bouquet', 'a small bouquet tied with a ribbon'),
        ('cherry-blossom', 'a cherry blossom branch'),
        ('rose', 'a rose'),
        ('lily-valley', 'a lily of the valley stem'),
        ('wreath', 'a round wreath of leaves'),
        ('succulent', 'a potted succulent'),
        ('wildflowers', 'a bunch of wildflowers'),
        ('monstera', 'a monstera leaf'),
        ('butterfly', 'a butterfly'),
        ('bee', 'a cute bee'),
        ('ladybug', 'a ladybug on a leaf'),
        ('dried-flowers', 'a bundle of dried flowers'),
        ('lemon-branch', 'a lemon branch with leaves'),
        ('fern', 'a fern leaf'),
        ('hydrangea', 'a hydrangea bloom'),
        ('poppy', 'a red poppy'),
        ('flower-crown', 'a flower crown'),
        ('watering-can', 'a watering can with flowers growing from it'),
    ]),
    'holidays': ('pine green #2D6A4F, berry red #D62828, gold #E9C46A, snow white #FFFFFF and night blue #1D3557', STICKER_STYLE, [
        ('christmas-tree', 'a decorated christmas tree'),
        ('snowman', 'a snowman with a scarf'),
        ('gingerbread', 'a gingerbread man with icing'),
        ('candy-cane', 'a candy cane'),
        ('ornament', 'a red christmas ornament ball'),
        ('santa-hat', 'a santa hat'),
        ('reindeer', 'a cute reindeer face'),
        ('gold-gift', 'a gift box with a gold ribbon'),
        ('snowflake', 'a snowflake'),
        ('cocoa', 'a mug of hot cocoa with marshmallows'),
        ('wreath', 'a christmas wreath with a red bow'),
        ('mittens', 'a pair of knitted mittens'),
        ('holly', 'holly leaves with red berries'),
        ('tree-star', 'a golden christmas tree topper star'),
        ('stocking', 'a christmas stocking'),
        ('bell', 'a golden bell with a ribbon'),
        ('firework', 'a firework burst'),
        ('champagne', 'two champagne glasses clinking'),
        ('midnight-clock', 'a round clock showing midnight'),
        ('jack-o-lantern', "a jack-o'-lantern pumpkin"),
        ('ghost', 'a friendly little ghost'),
        ('bat', 'a cute bat'),
        ('easter-egg', 'a painted easter egg'),
        ('choco-bunny', 'a chocolate bunny'),
    ]),
    'doodles': ('marker pink #FF5D8F, lime #B8E04A, cobalt #2F4FE0, orange #FF8A3D and black #1E2126', DOODLE_STYLE, [
        ('sparkles', 'a cluster of sparkle stars'),
        ('squiggle', 'a squiggly underline'),
        ('arrow', 'a curved arrow'),
        ('heart-outline', 'a hand-drawn heart outline'),
        ('circle-scribble', 'a scribbled circle highlight'),
        ('crown', 'a doodle crown'),
        ('lightning', 'a lightning bolt'),
        ('speech-bubble', 'an empty speech bubble'),
        ('thought-cloud', 'an empty thought cloud'),
        ('burst', 'an exclamation burst shape without text'),
        ('smiley', 'a smiley face'),
        ('confetti', 'a cluster of confetti dots'),
        ('rainbow', 'a rainbow'),
        ('notes', 'a few musical notes'),
        ('swirl', 'a swirl'),
        ('cat-face', 'cat ears, whiskers and a pink nose arranged as a face filter overlay with an empty space where a real face would be'),
        ('dog-face', 'floppy dog ears and a dog nose arranged as a face filter overlay with an empty space where a real face would be'),
        ('bunny-ears', 'a pair of tall bunny ears'),
        ('blush', 'two pink blush cheek marks with little lines'),
        ('halo', 'a glowing halo'),
        ('flower-row', 'a row of tiny flowers'),
        ('hearts-trail', 'a trail of small hearts'),
        ('stars-trail', 'a trail of small stars'),
        ('washi', 'a strip of patterned washi tape'),
    ]),
    'scrapbook': (None, SCRAP_STYLE, [
        ('washi-pink', 'a torn piece of pink washi tape with white dots'),
        ('washi-green', 'a torn piece of sage green washi tape with thin stripes'),
        ('torn-paper', 'a torn strip of cream paper with rough fibrous edges'),
        ('masking-tape', 'a piece of beige masking tape'),
        ('paper-clip', 'a silver paper clip'),
        ('stamp', 'a vintage postage stamp with perforated edges and a blank center'),
        ('polaroid', 'an empty white polaroid photo frame with a thick bottom margin, the photo area transparent'),
        ('ticket', 'a blank vintage ticket stub'),
        ('pressed-flower', 'a pressed dried flower'),
        ('lace', 'a short piece of white lace ribbon'),
        ('kraft-tag', 'a blank kraft paper tag with a string'),
        ('binder-clip', 'a black binder clip'),
        ('notebook-corner', 'a torn corner of a lined notebook page'),
        ('sticky-note', 'a blank yellow sticky note'),
        ('pushpin', 'a red pushpin'),
        ('twine-bow', 'a piece of twine tied in a bow'),
    ]),
}

for pack, (palette, style, subjects) in PACKS.items():
    for i, (slug, subject) in enumerate(subjects, 1):
        pal = f' Color palette: {palette}.' if palette else ''
        add('stickers', f'stickers/{pack}/{i:02d}-{slug}.png', SQ, 'transparent',
            f'Die-cut sticker of {subject}. {style}{pal} {STICKER_TAIL}')

# ---------- 1b. Lettering stickers ----------
WORDS = ['Best Friends', 'Love You', 'Happy Birthday', 'Hello Summer', 'Just Married', 'Good Vibes',
         'Bon Voyage', 'Merry Christmas', 'Happy New Year', 'Baby Love', 'Squad', 'Memories']
LETTER_STYLES = [
    ('retro', 'bubbly retro 1970s letters with a cream fill, an orange outline and a soft pink drop shade'),
    ('script', 'elegant flowing brush script in deep berry red with a thin gold highlight'),
    ('comic', 'bold rounded comic letters in cobalt blue with a yellow outline and a small sparkle'),
]
for w in WORDS:
    slug = w.lower().replace(' ', '-')
    for sid, sdesc in LETTER_STYLES:
        add('lettering', f'stickers/lettering/{slug}-{sid}.png', LANDSCAPE, 'transparent',
            f'Hand-lettered sticker that reads exactly "{w}" and nothing else, spelled correctly. Lettering style: {sdesc}. '
            'A thick white die-cut sticker border surrounds the lettering, with a very soft drop shadow. '
            'Centered, horizontal composition, no other objects. Transparent background, PNG.')

# ---------- 2. Frames ----------
FRAMES = [
    ('roses', 'pink and peach garden roses with green leaves, denser in the corners'),
    ('wildflowers', 'watercolor wildflowers, daisies and lavender'),
    ('eucalyptus-peony', 'eucalyptus branches and white peonies in a wedding style'),
    ('hearts', 'hearts of different sizes in pink and red'),
    ('birthday', 'birthday confetti, curly streamers and balloons clustered in the top corners'),
    ('christmas', 'christmas pine branches with red berries and warm string lights'),
    ('autumn', 'autumn maple leaves and small pumpkins'),
    ('halloween', 'cute bats, little ghosts and candy corn'),
    ('tropical', 'tropical monstera and palm leaves with red hibiscus flowers'),
    ('sakura', 'cherry blossom branches'),
    ('art-deco', 'thin elegant gold art deco geometric lines'),
    ('doodles', 'hand-drawn doodle stars and squiggles in bright marker colors'),
    ('scalloped', 'a scalloped white paper edge sprinkled with tiny colorful confetti dots, like a die-cut sticker frame'),
    ('film', 'a black film strip with sprocket holes running along the left and right edges'),
    ('polaroid', 'a classic white polaroid border with a thicker bottom margin'),
    ('torn-kraft', 'torn kraft paper edges'),
    ('neon', 'glowing neon tubes in pink and electric blue'),
    ('frost', 'snowflakes and frost gathered in the corners'),
    ('sunflowers', 'sunflowers and golden wheat stalks'),
    ('baby', 'pastel clouds, little stars and crescent moons'),
]
for i, (slug, subject) in enumerate(FRAMES, 1):
    for fmt, size, comp in (('square', SQ, 'square 1:1'), ('portrait', PORTRAIT, 'tall vertical 2:3')):
        add('frames', f'frames/{i:02d}-{slug}-{fmt}.png', size, 'transparent',
            f'Decorative photo frame border made of {subject}. The decoration runs only along the edges of the image. '
            'The entire center is empty and fully transparent, at least 70% of the width and 70% of the height left completely clear, '
            'so a photo can be placed behind it. Lush, detailed, premium illustration with soft natural lighting, '
            f'some elements gently overlapping the edges for depth. {comp} composition, no text. Transparent background, PNG.')

# ---------- 3. Backgrounds ----------
PATTERNS = [
    ('plaid', 'red and green tartan plaid'), ('gingham', 'pastel pink gingham check'),
    ('polka', 'white polka dots on butter yellow'), ('terrazzo', 'terrazzo with small pastel chips on cream'),
    ('hearts', 'tiny red hearts on blush pink'), ('daisies', 'small white daisies on sage green'),
    ('nautical', 'navy blue and white stripes'), ('leopard', 'soft beige leopard print'),
    ('cow', 'black and white cow print'), ('checker', 'lilac and cream checkerboard'),
    ('stars', 'hand-drawn yellow stars on navy blue'), ('lemons', 'lemons and green leaves on white'),
    ('watermelon', 'watermelon slices on mint green'), ('paws', 'brown paw prints on peach'),
    ('xmas', 'tiny christmas trees and snowflakes on deep green'), ('halloween', 'little pumpkins and bats on orange'),
    ('retro-waves', '1970s retro waves in orange, mustard and brown'), ('grid-paper', 'notebook grid paper with light blue lines'),
    ('cherries', 'red cherries on cream'), ('blobs', 'soft abstract pastel blobs'),
]
for i, (slug, subject) in enumerate(PATTERNS, 1):
    add('patterns', f'backgrounds/patterns/{i:02d}-{slug}.jpg', SQ, 'opaque',
        f'Seamless tileable pattern: {subject}. Flat, clean and evenly distributed with no focal point, '
        'so the left edge continues the right edge and the top continues the bottom perfectly. '
        'Pleasant colors, crisp details, no text, no border, fills the entire square.')

TEXTURES = [
    ('pink-paper', 'crumpled pink paper'), ('kraft', 'brown kraft paper'), ('watercolor-paper', 'white watercolor paper with soft grain'),
    ('cork', 'cork board'), ('linen', 'natural beige linen fabric'), ('marble', 'white marble with soft grey veins'),
    ('pink-marble', 'pale pink marble'), ('gold-glitter', 'fine gold glitter'), ('silver-glitter', 'fine silver glitter'),
    ('bokeh-gold', 'warm golden bokeh lights'), ('bokeh-blue', 'cool blue bokeh lights'),
    ('wash-pink', 'pastel watercolor wash fading from pink to lavender'), ('wash-mint', 'pastel watercolor wash fading from mint to sky blue'),
    ('night-sky', 'night sky full of small stars'), ('ice', 'frosted ice crystals'), ('film-paper', 'old photo paper with light grain'),
    ('concrete', 'light grey concrete'), ('wood', 'light oak wood planks seen from above'), ('sand', 'fine beach sand'),
    ('holographic', 'holographic iridescent foil'),
]
for i, (slug, subject) in enumerate(TEXTURES, 1):
    for fmt, size in (('square', SQ), ('portrait', PORTRAIT)):
        add('textures', f'backgrounds/textures/{i:02d}-{slug}-{fmt}.jpg', size, 'opaque',
            f'Background texture of {subject}, seen flat from directly above, evenly lit edge to edge. '
            'No objects, no text, subtle natural detail, suitable as a backdrop behind photos. Fills the entire image.')

# ---------- 4. Template backgrounds ----------
TEMPLATES = [
    ('best-friends', 'best friends, fun and colorful', 'two', 'retro 90s doodles, hearts and stars'),
    ('valentine', "Valentine's Day, romantic", 'three, stacked vertically like a photo booth strip', 'a dark brown background and small red hearts'),
    ('birthday', 'a birthday party', 'three', 'balloons, confetti and party flags along the top'),
    ('baby', 'a newborn baby, soft and gentle', 'two', 'pastel clouds, a crescent moon and stars'),
    ('travel', 'a travel journal', 'four', 'map pieces, postage stamps, tickets and a paper airplane'),
    ('wedding', 'an elegant wedding', 'one large oval', 'white flowers and greenery around the oval'),
    ('pets', 'pets, playful', 'three', 'paw prints, bones and a yellow label shape'),
    ('summer', 'a summer beach vacation', 'three', 'seashells, waves and a smiling sun'),
    ('christmas', 'Christmas', 'four', 'pine branches, gifts and string lights'),
    ('graduation', 'graduation', 'two', 'graduation caps, rolled diplomas and stars'),
    ('moodboard', 'an aesthetic beige minimalist moodboard', 'five', 'dried flowers, masking tape and handwritten-looking notes without readable text'),
    ('film', 'vintage film photography', 'three', 'film strip edges and warm light leaks'),
]
for slug, theme, n, extra in TEMPLATES:
    for fmt, size, comp in (('square', SQ, 'square 1:1'), ('portrait', PORTRAIT, 'tall vertical 2:3')):
        add('templates', f'templates/{slug}/background-{fmt}.png', size, 'opaque',
            f'Scrapbook-style page design for a photo collage template. Theme: {theme}. '
            f'Decorative illustrated background with stickers, tape and paper scraps placed around the edges and between '
            f'{n} large empty photo areas. Each photo area is a plain flat light grey placeholder, clearly separated, '
            f'with no people and no images inside. Decoration: {extra}. Cohesive palette, premium magazine-quality layout, '
            f'no text, {comp} composition.')

# ---------- 5. Demo photos ----------
# One prompt per photo. Every shot has its own people, framing, palette and light,
# so a set of collage photos never looks like the same model in every cell.
DEMO_TAIL = ('Fictional people only, not resembling any real person. Realistic photo, natural skin texture, '
             'no retouched plastic look. No text, no logos, no watermarks.')
DEMO = [
    # friends at a cafe
    ('friends-cafe', PORTRAIT,
     'Vertical candid photo of two women in their early twenties sharing a laugh at a tiny marble cafe table on a Paris-style sidewalk. '
     'One has short bleached-blond hair and a black leather jacket, the other has long box braids and a mustard knit sweater. '
     'Shot from slightly above, two iced lattes and a croissant in the foreground. '
     'Palette: black, mustard, cream. Overcast soft daylight, muted film look, 50mm lens.'),
    ('friends-cafe', SQ,
     'Square photo of three men in their thirties around a wooden table in a busy industrial-style coffee shop, one telling a story with his hands. '
     'A bearded man in a denim shirt, a man of South Asian appearance in a burgundy hoodie, and a bald man with round glasses in a grey tee. '
     'Eye-level, the storyteller in sharp focus, the other two slightly soft. '
     'Palette: warm wood, burgundy, denim blue. Tungsten indoor light mixed with window light, 35mm lens.'),
    ('friends-cafe', LANDSCAPE,
     'Horizontal photo of two older friends in their sixties at a sunny street cafe by the sea, clinking small espresso cups. '
     'A silver-haired woman in a striped Breton top and a man with a white mustache in a linen shirt and straw hat. '
     'Wide shot, the turquoise sea and white parasols blurred behind them, subjects on the left third. '
     'Palette: navy, white, turquoise. Bright midday Mediterranean sun, crisp shadows, 28mm lens.'),
    # couple on the beach
    ('couple-beach', PORTRAIT,
     'Vertical photo of a young couple seen from behind walking hand in hand along the waterline, footprints in wet sand. '
     'She has a curly red ponytail and a flowing white dress, he wears rolled-up khaki trousers. '
     'Low angle, figures small in the upper half, long reflections on the wet sand. '
     'Palette: peach, lilac, gold. Pastel sunset sky, soft backlight, 35mm lens.'),
    ('couple-beach', SQ,
     'Square close-up of a couple in their forties sitting on a beach towel, the man resting his chin on the woman\'s shoulder, both smiling with eyes closed. '
     'She has a dark pixie cut and a green swimsuit, he has salt-and-pepper stubble and a sun-faded blue shirt. '
     'Tight framing on faces and shoulders. '
     'Palette: emerald green, sand, faded blue. Late afternoon side light, freckles visible, 85mm lens.'),
    ('couple-beach', LANDSCAPE,
     'Horizontal photo of a young couple of East Asian appearance running into small waves, splashing and laughing, on a wild beach with dark volcanic sand. '
     'She wears a yellow raincoat over a swimsuit, he wears black board shorts. '
     'Wide composition, dramatic grey clouds with a break of light, subjects in motion on the right side. '
     'Palette: charcoal, yellow, slate blue. Moody overcast light, slight motion blur on the water, 24mm lens.'),
    # family picnic
    ('family-picnic', PORTRAIT,
     'Vertical photo of a dad of Black African heritage lifting his giggling toddler daughter high in the air in a sunny park. '
     'He wears a white tee and olive chinos, she wears a pink gingham dress and tiny white sneakers. '
     'Shot from low, the child against the blue sky and leafy branches. '
     'Palette: sky blue, pink, fresh green. Bright summer midday, 35mm lens.'),
    ('family-picnic', SQ,
     'Square overhead flat lay of a picnic blanket: hands of several people reaching for watermelon slices, sandwiches, lemonade in mason jars and a bowl of cherries. '
     'Red and white checkered blanket on grass, one child\'s hand with a friendship bracelet. '
     'Palette: tomato red, white, grass green. Dappled sunlight through leaves, 35mm lens, top-down.'),
    ('family-picnic', LANDSCAPE,
     'Horizontal photo of a multigenerational Latino family on a blanket under an old oak tree: grandmother in a floral blouse, '
     'a mother with a long dark braid, a teenage son with headphones around his neck and a small boy holding a kite. '
     'Wide shot, family in the lower half, the huge tree canopy above. '
     'Palette: terracotta, olive, cream. Golden hour, hazy warm light, 28mm lens.'),
    # dog
    ('dog-grass', PORTRAIT,
     'Vertical portrait of a black and white border collie sitting in a field of tall yellow wildflowers, head tilted, looking straight into the camera. '
     'Eye level with the dog, flowers blurred in the foreground. '
     'Palette: buttercup yellow, black, white. Soft late afternoon backlight with rim light on the fur, 85mm lens.'),
    ('dog-grass', SQ,
     'Square action photo of a brown dachshund mid-leap catching a red frisbee above a short-mown lawn. '
     'Low angle, the dog frozen in the air in the center, ears flying. '
     'Palette: red, chestnut brown, bright green. Bright sunny day, fast shutter, 70mm lens.'),
    ('dog-grass', LANDSCAPE,
     'Horizontal photo of a fluffy white samoyed rolling on its back in autumn grass covered with orange leaves, tongue out, paws up. '
     'Wide frame, the dog on the left third, a misty tree line behind. '
     'Palette: white, burnt orange, ochre. Cool misty morning light, 35mm lens.'),
    # person with a pet
    ('woman-corgi', PORTRAIT,
     'Vertical photo of a young man with curly dark hair and a mustard corduroy jacket carrying a sleepy corgi in his arms on a city rooftop. '
     'Medium shot, the dog\'s face next to his, both looking to the side. '
     'Palette: mustard, brick red, soft grey. Blue hour, city lights in bokeh behind, 50mm lens.'),
    ('woman-corgi', SQ,
     'Square photo of an elderly woman with short white hair and red glasses sitting on a porch step, a tricolor corgi resting its head on her knee. '
     'She wears a teal cardigan. Close medium shot, warm wooden porch, potted geraniums. '
     'Palette: teal, red, warm wood. Soft morning light, 50mm lens.'),
    ('woman-corgi', LANDSCAPE,
     'Horizontal photo of a teenage girl with a brown bob and a lime green raincoat lying on her stomach in a meadow, nose to nose with a red corgi puppy. '
     'Ground-level wide shot, both faces in profile in the center, grass blades in the foreground. '
     'Palette: lime, rust, misty blue. Overcast diffused light after rain, 35mm lens.'),
    # kids party
    ('kids-party', PORTRAIT,
     'Vertical photo of a single boy of about seven with freckles and a gap-toothed grin blowing out candles on a blue frosted cake, cheeks puffed. '
     'Close shot from the side, candle smoke curling, blurred streamers behind. '
     'Palette: royal blue, white, silver. Dim room lit by candlelight and a warm lamp, 50mm lens.'),
    ('kids-party', SQ,
     'Square overhead photo of a party table: cupcakes with rainbow sprinkles, a lemon yellow tablecloth, paper cups with straws and several small hands grabbing treats. '
     'Top-down, bold graphic composition. '
     'Palette: lemon yellow, hot pink, turquoise. Bright even daylight, 35mm lens.'),
    ('kids-party', LANDSCAPE,
     'Horizontal photo of children of different backgrounds having a pillow and confetti fight in a backyard garden party, '
     'a girl with a hijab in a pastel dress, a boy with red hair, twin girls with afro puffs. '
     'Wide shot, confetti in the air, string lights and a bunting garland above. '
     'Palette: mint, coral, gold. Warm evening light, slight motion blur, 24mm lens.'),
    # travel selfie
    ('mountain-selfie', PORTRAIT,
     'Vertical selfie of a solo hiker, a woman in her thirties of Indigenous South American heritage with two long braids, '
     'wearing an orange windbreaker and a knitted beanie, grinning on a rocky ridge. '
     'Arm-length selfie angle, dramatic snowy peaks and clouds behind. '
     'Palette: orange, icy blue, white. Crisp high-altitude sunlight, wide phone camera look.'),
    ('mountain-selfie', SQ,
     'Square photo of two backpackers in their twenties sitting on a wooden dock by an alpine lake, seen from behind, pointing at the reflected mountains. '
     'One in a red flannel shirt, one in a cobalt fleece. '
     'Centered symmetrical composition with mirror reflections. '
     'Palette: cobalt, red, pine green. Calm early morning, mist on the water, 35mm lens.'),
    ('mountain-selfie', LANDSCAPE,
     'Horizontal photo of a group of four friends at a desert canyon viewpoint making a group selfie, wind in their hair, '
     'a tall man with a shaved head, a woman with pink hair, a man with a turban, a woman with sunglasses pushed up. '
     'Wide angle, red rock canyon walls stretching to the horizon. '
     'Palette: rust red, sand, sky blue. Hard late afternoon sun, 20mm lens.'),
    # city
    ('lisbon-tram', PORTRAIT,
     'Vertical photo of a steep narrow Lisbon street with a yellow vintage tram climbing toward the camera, azulejo tiled facades and laundry on balconies. '
     'No recognizable people, a few distant pedestrians. Strong leading lines up the hill. '
     'Palette: tram yellow, tile blue, warm white. Golden hour light raking across the facades, 35mm lens.'),
    ('lisbon-tram', SQ,
     'Square close detail photo: a hand holding a pastel de nata over a blue and white azulejo wall, a paper napkin with crumbs. '
     'Shallow depth of field, the tiles softly blurred. '
     'Palette: cobalt blue, custard yellow, white. Soft shade light, 50mm lens.'),
    ('lisbon-tram', LANDSCAPE,
     'Horizontal photo of a woman of Southeast Asian appearance in a red sundress and a straw hat standing on a Lisbon viewpoint terrace, '
     'looking out over terracotta rooftops and the river, seen from behind and slightly to the side. '
     'Wide shot, subject on the right third, city panorama filling the frame. '
     'Palette: terracotta, red, pale blue. Warm late afternoon haze, 28mm lens.'),
    # food
    ('breakfast', PORTRAIT,
     'Vertical overhead flat lay of a Scandinavian breakfast on a pale linen cloth: rye bread with avocado, soft-boiled eggs, a pot of tea, a sprig of dill. '
     'Lots of negative space, minimal arrangement. '
     'Palette: sage, oatmeal, soft white. Cool soft window light from the left, 50mm lens.'),
    ('breakfast', SQ,
     'Square photo from a 45 degree angle of a stack of fluffy pancakes with blueberries, maple syrup dripping, on a cobalt ceramic plate, '
     'a cup of coffee and a hand pouring cream at the edge of the frame. '
     'Palette: cobalt, golden brown, deep purple. Warm morning sun with strong highlights, 50mm lens.'),
    ('breakfast', LANDSCAPE,
     'Horizontal photo of a long wooden table on a sunny terrace set for a Turkish breakfast with many small plates: olives, tomatoes, cheese, simit bread, honey, tea in tulip glasses. '
     'Low side angle along the table, receding perspective. '
     'Palette: tomato red, olive, amber. Bright Mediterranean morning, 35mm lens.'),
    # wedding
    ('wedding-arch', PORTRAIT,
     'Vertical photo of a bride with dark curly hair and a short modern dress laughing as she throws a bouquet of peonies backwards over her shoulder. '
     'Medium shot, slight motion blur on the bouquet, a garden behind. '
     'Palette: blush pink, ivory, sage. Overcast soft garden light, 50mm lens.'),
    ('wedding-arch', SQ,
     'Square close-up of two hands of a same-age couple, both men, exchanging gold rings, one in a navy suit sleeve, one in a light grey suit sleeve. '
     'Tight macro framing, soft blurred guests behind. '
     'Palette: navy, grey, gold. Warm indoor light, 100mm macro lens.'),
    ('wedding-arch', LANDSCAPE,
     'Horizontal photo of a bride and groom of Indian heritage in traditional red and gold wedding clothes under a canopy of marigolds, '
     'guests throwing flower petals, everyone smiling. '
     'Wide shot, the couple in the center, petals in the air in the foreground. '
     'Palette: crimson, marigold orange, gold. Warm evening light with string lights, 35mm lens.'),
    # cat
    ('cat-sofa', PORTRAIT,
     'Vertical photo of a grey British shorthair cat sitting upright on a windowsill, looking out at rain, a plant pot beside it. '
     'Shot from inside the room, the cat as a silhouette against the bright window, raindrops on the glass. '
     'Palette: slate grey, rain blue, leafy green. Cool diffuse rainy light, 50mm lens.'),
    ('cat-sofa', SQ,
     'Square photo of a ginger tabby kitten asleep in a curled ball on a chunky cream knitted blanket, one paw over its nose. '
     'Close shot from above, very shallow depth of field. '
     'Palette: ginger, cream, warm beige. Soft afternoon sun patch, 85mm lens.'),
    ('cat-sofa', LANDSCAPE,
     'Horizontal photo of a black cat stretched out along the back of a mustard velvet sofa in a bohemian living room with plants and a rattan lamp. '
     'Wide interior shot, the cat on the left half, cozy clutter on the right. '
     'Palette: mustard, black, terracotta, plant green. Warm late afternoon light, 28mm lens.'),
    # festival
    ('festival', PORTRAIT,
     'Vertical photo of a young woman with a shaved head and big gold hoop earrings dancing with her eyes closed, arms up, glitter on her cheekbones. '
     'Low angle, colorful flags overhead, crowd softly blurred. '
     'Palette: magenta, electric blue, gold. Golden hour backlight with lens flare, 50mm lens.'),
    ('festival', SQ,
     'Square photo of three friends wrapped in one oversized rainbow blanket, sitting on the grass in front of a distant stage, sharing fries. '
     'A man with dreadlocks, a woman with a blue bob, a man in a bucket hat. Close medium shot. '
     'Palette: rainbow stripes against twilight purple. Blue hour with warm stage lights in bokeh, 35mm lens.'),
    ('festival', LANDSCAPE,
     'Horizontal photo of a big festival crowd at night seen from behind, hands raised, a giant light installation and confetti cannons above the stage. '
     'Wide shot, silhouettes in the lower third, lights filling the frame. '
     'Palette: deep violet, cyan, hot orange. Night concert lighting with haze and beams, 24mm lens.'),
]
counter = {}
for slug, size, text in DEMO:
    counter[slug] = counter.get(slug, 0) + 1
    add('demo', f'demo/{slug}-{counter[slug]}.jpg', size, 'opaque', f'{text} {DEMO_TAIL}')

# ---------- 6. Google Play ----------
add('store', 'store/feature-graphic.png', LANDSCAPE, 'opaque',
    'Promotional banner for a photo collage app. On the right, a modern smartphone mockup showing a colorful photo collage '
    'decorated with cute stickers and a short caption. The left half is calm empty space for a headline. '
    'Soft gradient background from light grey #E7E9ED to white with a few floating sticker elements: a pink heart, '
    'a yellow star, a party hat and a daisy. Clean, modern, premium, no text, no logos. Wide horizontal composition '
    'that still works when cropped to 1024x500.')
SHOTS = [
    ('layouts', 'butter yellow', 'simple geometric shapes'), ('freestyle', 'blush pink', 'small hearts and stars'),
    ('photos', 'peach', 'small empty polaroid frames'), ('stickers', 'lavender', 'cute die-cut stickers'),
    ('templates', 'sand beige', 'washi tape and paper scraps'), ('frames', 'mint green', 'leaves'),
    ('backgrounds', 'sky blue', 'soft bokeh circles'), ('text', 'cream', 'floating alphabet letter shapes'),
]
for i, (slug, color, elements) in enumerate(SHOTS, 1):
    add('store', f'store/screenshot-bg-{i}-{slug}.png', PORTRAIT, 'opaque',
        f'Vertical background for an app store screenshot. Soft {color} color with a few subtle floating {elements} '
        'near the edges. Lots of calm empty space in the center and at the top. No text, no phone, no people.')

# ---------- write ----------
SECTIONS = [
    ('stickers', 'Стикеры', 'PNG с прозрачным фоном. 8 наборов, 184 штуки.'),
    ('lettering', 'Стикеры-надписи', 'Тексты на картинке лучше получаются в GPT Image, чем в других генераторах, но проверяй написание.'),
    ('frames', 'Рамки', 'Квадрат для коллажей 1:1 и вертикаль 2:3 для 4:5 и 9:16 (приложение подгонит).'),
    ('patterns', 'Бесшовные паттерны', 'Непрозрачный фон. Сохранить как JPG.'),
    ('textures', 'Текстуры', 'Квадрат и вертикаль. Сохранить как JPG.'),
    ('templates', 'Фоны шаблонов', 'Места под фото я размечу в коде по готовой картинке.'),
    ('demo', 'Демо-фото', 'Для скриншотов в Google Play и примеров на сайте. В каждом промпте свои люди, композиция, палитра и свет. Генерируй каждое фото в новом чате: в одном чате ChatGPT тянет внешность людей из прошлых картинок.'),
    ('store', 'Google Play', 'Заголовки и экраны приложения я наложу сам.'),
]
with open('scripts/asset-prompts.jsonl', 'w', encoding='utf-8') as f:
    for it in items:
        f.write(json.dumps(it, ensure_ascii=False) + '\n')

out = ['# Готовые промпты для GPT Image', '',
       f'Всего {len(items)} промптов. Каждый готов к копированию: открой ChatGPT (или API gpt-image), вставь текст, '
       'выбери указанный размер и сохрани картинку под именем из заголовка в `public/assets/`.', '',
       '**Прозрачный фон.** В ChatGPT он включается фразой в конце промпта (она уже есть). В API передай `background: "transparent"` '
       'и `output_format: "png"`. Если фон всё же получился белым, убери его в remove.bg или Photoroom.', '',
       '**Размеры GPT Image:** 1024×1024, 1024×1536, 1536×1024. Больше он не делает. Для печати в 4K приложение масштабирует сам, '
       'а если хочешь запас по качеству, прогони картинки через бесплатный апскейлер Upscayl (×2).', '',
       '**Пакетная генерация.** Тот же список лежит в `scripts/asset-prompts.jsonl`, а `scripts/generate-assets.mjs` '
       'генерирует всё через API сам: `OPENAI_API_KEY=... node scripts/generate-assets.mjs` (можно по разделам, см. файл).', '']
for key, title, note in SECTIONS:
    sec = [it for it in items if it['section'] == key]
    out += [f'## {title} ({len(sec)})', '', note, '']
    for it in sec:
        bg = 'прозрачный фон' if it['background'] == 'transparent' else 'обычный фон'
        out += [f"#### `{it['file']}`", f"{it['size']}, {bg}", '', '```', it['prompt'], '```', '']
open('GPT-IMAGE-PROMPTS.md', 'w', encoding='utf-8').write('\n'.join(out))
print(len(items), 'prompts')
for key, *_ in SECTIONS:
    print(key, sum(1 for it in items if it['section'] == key))
