# Промпты для графики приложения и сайта

**Готовые промпты без подстановок для GPT Image лежат в `GPT-IMAGE-PROMPTS.md`** (389 штук). Этот файл описывает стиль и логику наборов.

Здесь всё, что нужно сгенерировать для Android-приложения (и сайта, они общие): стикеры, рамки, фоны, шаблоны, демо-фото и графика для Google Play. Промпты на английском, так нейросети понимают их точнее.

Файлы складывать в `public/assets/` по путям из каждого раздела. Приложение и сайт подхватят их автоматически по манифесту `src/assets/manifest.ts`.

## Чем лучше конкурента

У «Photo Collage - Pic Grid Maker» графика собрана из разных стилей и разного качества. Мы делаем один узнаваемый стиль на всё:

- **Стикеры с белой высечкой** (die-cut). Белый контур вокруг рисунка: стикер читается на любом фото, в том числе тёмном. У конкурента его нет.
- **Крупнее:** исходники 1024 px вместо ~256, ничего не мылится при печати в 4K.
- **Одна палитра на набор.** Внутри набора цвета согласованы, и стикеры можно смешивать.

## Каким инструментом генерировать

| Что | Лучше всего | Почему |
|---|---|---|
| Стикеры | **Recraft** (стиль Vector illustration) или **GPT Image** с прозрачным фоном | Recraft сразу отдаёт SVG и прозрачный фон |
| Рамки | GPT Image (transparent background) | нужна прозрачная середина |
| Фоны и паттерны | Midjourney (`--tile` для бесшовных) или Recraft | бесшовные паттерны |
| Демо-фото людей | Midjourney или Flux | реализм |
| Надписи в картинке | Ideogram | лучше всех пишет текст |

Если инструмент не умеет прозрачный фон, генерируй на чистом белом и убирай фон в remove.bg или Photoroom.

---

## 1. Стикеры

**Формат:** PNG с прозрачным фоном, 1024 × 1024, рисунок занимает ~85% кадра. Потом я конвертирую в WebP 512 px для приложения.
**Путь:** `public/assets/stickers/<набор>/<номер>-<название>.png`, например `stickers/love/01-heart-balloon.png`.

### Базовый промпт (общий для всех стикеров)

Подставь вместо `{SUBJECT}` пункт из списка набора, вместо `{PALETTE}` палитру набора.

```
Die-cut sticker of {SUBJECT}. Flat vector illustration, bold clean shapes,
smooth confident outlines in a darker shade of the fill color, soft subtle
gradient shading, tiny highlight accents. Thick white die-cut border around
the whole design, about 4% of the image width, with a very soft drop shadow.
Color palette: {PALETTE}. Cute, friendly, modern, premium sticker pack quality.
Centered, single object, no text, no background scene, transparent background,
high resolution.
```

Для Midjourney добавь в конец: `--style raw --ar 1:1 --no text, letters, watermark, frame, background`

### Наборы

**love** (24) · палитра: `rose pink #F36B8D, coral #FF8A6B, blush #FFD3DC, cream #FFF6EE, deep berry #B0294F`
1. heart-shaped balloon with a curly string · 2. two hearts overlapping · 3. love letter envelope with a heart seal · 4. bouquet of red roses wrapped in kraft paper · 5. heart with tiny angel wings · 6. cupid's arrow through a heart · 7. lipstick kiss mark · 8. two coffee cups with heart latte art · 9. heart-shaped sunglasses · 10. teddy bear holding a heart · 11. ring box with a diamond ring · 12. heart padlock with a key · 13. love potion bottle · 14. heart made of tiny flowers · 15. pink macarons in a stack · 16. sparkling heart gemstone · 17. heart-shaped cookie with icing · 18. two swans forming a heart · 19. heart cloud with rain of small hearts · 20. vintage cassette tape with a heart label · 21. heart thought bubble · 22. cherry pair · 23. heart on fire · 24. glowing heart neon sign shape (no letters)

**birthday** (24) · палитра: `sunny yellow #FFC93C, tangerine #FF8C42, sky blue #5BC0EB, mint #6FD6A8, candy pink #FF6FA5`
1. party hat with pompom and zigzag stripes · 2. birthday cake with three candles · 3. bunch of three balloons · 4. gift box with a big bow · 5. confetti popper bursting · 6. cupcake with sprinkles · 7. party garland of triangle flags · 8. cat ears headband (party accessory) · 9. novelty glasses with spring eyes · 10. party horn blower · 11. slice of cake with a cherry · 12. pinata shaped like a llama · 13. golden crown · 14. star-shaped balloon · 15. ice cream cone with two scoops · 16. sparkler stick · 17. lion cub wearing a party hat · 18. disco ball · 19. stack of presents · 20. number balloon shape without digits (blank foil balloon) · 21. candles in a row · 22. donut with pink glaze · 23. streamers curling ribbon · 24. teddy bear blowing a party horn

**pets** (24) · палитра: `warm caramel #D9965B, cream #FFF1DC, soft brown #8A5A3B, pastel blue #A7D3F2, pink nose #FF9FB0`
1. corgi face smiling · 2. orange tabby cat sitting · 3. paw print · 4. dog bone · 5. cat paw with pink beans · 6. dog bowl with kibble · 7. ball of yarn · 8. tennis ball · 9. fish-shaped cat treat · 10. puppy in a basket · 11. cat sleeping curled up · 12. dog with a bandana · 13. bunny eating a carrot · 14. hamster with full cheeks · 15. parrot · 16. goldfish in a bowl · 17. dog house · 18. collar with a heart tag · 19. kitten peeking from a box · 20. pug face · 21. dog leash · 22. cat bed · 23. mouse toy · 24. dog wagging tail motion lines

**summer** (24) · палитра: `turquoise #2EC4B6, sand #F6D8AE, coral #FF6B6B, sunshine #FFD23F, ocean blue #3A86FF`
1. sun with sunglasses · 2. palm tree · 3. beach umbrella · 4. flip-flops · 5. watermelon slice · 6. ice pop · 7. surfboard · 8. seashell · 9. starfish · 10. airplane · 11. suitcase with travel stickers · 12. camera · 13. coconut drink with a straw · 14. inflatable flamingo ring · 15. wave · 16. map with a pin · 17. hot air balloon · 18. compass · 19. passport · 20. sunglasses · 21. lemonade glass · 22. beach ball · 23. sandcastle · 24. sailboat

**flowers** (24) · палитра: `sage green #8FB996, dusty rose #E5989B, lavender #B8A1D9, butter yellow #F9E79F, ivory #FFFDF5`
1. single pink peony · 2. daisy · 3. tulip · 4. sunflower · 5. lavender sprig · 6. eucalyptus branch · 7. small bouquet tied with ribbon · 8. cherry blossom branch · 9. rose · 10. lily of the valley · 11. wreath of leaves · 12. potted succulent · 13. wildflower bunch · 14. monstera leaf · 15. butterfly · 16. bee · 17. ladybug on a leaf · 18. dried flower bundle · 19. lemon branch with leaves · 20. fern leaf · 21. hydrangea · 22. poppy · 23. flower crown · 24. watering can with flowers

**holidays** (24) · палитра: `pine green #2D6A4F, berry red #D62828, gold #E9C46A, snow white #FFFFFF, night blue #1D3557`
1. christmas tree · 2. snowman · 3. gingerbread man · 4. candy cane · 5. red ornament ball · 6. santa hat · 7. reindeer face · 8. gift with gold ribbon · 9. snowflake · 10. mug of hot cocoa with marshmallows · 11. wreath with a bow · 12. mittens · 13. holly leaves with berries · 14. star tree topper · 15. stocking · 16. bell with ribbon · 17. firework burst · 18. champagne glasses clinking · 19. clock at midnight · 20. pumpkin jack-o'-lantern · 21. friendly ghost · 22. bat · 23. easter egg with pattern · 24. chocolate bunny

**doodles** (24), рисованные мелочи для украшений, как в Freestyle у конкурента. Базовый промпт меняется: вместо `Flat vector illustration...` пиши `Hand-drawn doodle with a thick marker line and playful imperfect strokes, flat color fills`. Палитра: `marker pink #FF5D8F, lime #B8E04A, cobalt #2F4FE0, orange #FF8A3D, black #1E2126`
1. sparkle stars cluster · 2. squiggly underline · 3. curved arrow · 4. hand-drawn heart outline · 5. circle scribble highlight · 6. crown doodle · 7. lightning bolt · 8. speech bubble empty · 9. thought cloud empty · 10. exclamation burst · 11. smiley face · 12. confetti dots cluster · 13. rainbow · 14. musical notes · 15. swirl · 16. cat whiskers and ears face overlay · 17. dog nose and ears face overlay · 18. bunny ears overlay · 19. blush cheeks marks · 20. halo · 21. tiny flowers row · 22. hearts trail · 23. stars trail · 24. washi tape strip

**scrapbook** (16), для свободного режима. Палитра `kraft #C8A27A, cream paper #F6EEDC, faded pink #F2C1C9, sage #A9C5A0, ink #3B3B3B`. Базовый промпт: `Realistic scrapbook craft element, {SUBJECT}, slightly textured paper look, soft natural shadow, isolated, transparent background, high resolution`
1. piece of washi tape, pink with dots · 2. washi tape, green stripes · 3. torn paper strip, cream · 4. masking tape piece · 5. paper clip · 6. vintage postage stamp, blank center · 7. polaroid photo frame, empty · 8. ticket stub, blank · 9. pressed dried flower · 10. lace ribbon piece · 11. kraft paper tag with string, blank · 12. binder clip · 13. torn notebook page corner · 14. sticky note, yellow, blank · 15. pushpin · 16. string of twine with a bow

**Эмодзи** генерировать не нужно: берём системные (на Android это Noto Color Emoji), они бесплатные и знакомы всем.

---

## 2. Рамки (Pop Frames)

**Формат:** PNG с прозрачной серединой. Два размера на каждую рамку: квадрат 2048 × 2048 и сторис 1080 × 1920. Свободная середина минимум 70% по ширине и высоте.
**Путь:** `public/assets/frames/<номер>-<название>-square.png` и `...-story.png`.

### Базовый промпт

```
Decorative photo frame border made of {SUBJECT}, arranged only along the
edges of the image, the entire center is empty and fully transparent,
at least 70% of the width and height left clear. Lush, detailed, premium
illustration, soft natural lighting, consistent style, elements slightly
overlapping the edges for depth. Transparent background, no text,
{RATIO} composition, high resolution.
```

`{RATIO}` = `square 1:1` или `tall vertical 9:16`.

### Список (20)

1. pink and peach garden roses with green leaves, denser in the corners · 2. watercolor wildflowers, daisies and lavender · 3. eucalyptus and white peonies, wedding style · 4. hearts of different sizes in pink and red · 5. birthday confetti, streamers and balloons in the top corners · 6. christmas pine branches, red berries and string lights · 7. autumn maple leaves and small pumpkins · 8. halloween: bats, little ghosts and candy corn · 9. tropical monstera and palm leaves with hibiscus · 10. cherry blossom branches · 11. gold art deco geometric lines, thin and elegant · 12. hand-drawn doodle stars and squiggles in bright marker colors · 13. scalloped white paper edge with tiny colorful confetti dots (sticker frame look) · 14. film strip with sprocket holes on left and right · 15. polaroid frame, thick white bottom margin · 16. torn kraft paper edges · 17. neon pink and blue glowing tubes · 18. snowflakes and frost on the corners · 19. sunflowers and wheat · 20. baby theme: pastel clouds, stars and moons

---

## 3. Фоны

### 3.1 Бесшовные паттерны

**Формат:** JPG или PNG, 1024 × 1024, бесшовный (tileable).
**Путь:** `public/assets/backgrounds/patterns/<номер>-<название>.jpg`

```
Seamless tileable pattern, {SUBJECT}. Flat, clean, evenly distributed,
no focal point, no text, soft pleasant colors, high resolution, perfectly
repeating edges.
```
Midjourney: добавь `--tile --ar 1:1`.

1. red and green tartan plaid · 2. pastel pink gingham · 3. white polka dots on butter yellow · 4. terrazzo with pastel chips · 5. tiny red hearts on blush pink · 6. small daisies on sage green · 7. blue and white stripes, nautical · 8. leopard print in soft beige · 9. cow print, black and white · 10. checkerboard, lilac and cream · 11. hand-drawn stars on navy · 12. lemons and leaves on white · 13. watermelon slices on mint · 14. paw prints on peach · 15. christmas: tiny trees and snowflakes on deep green · 16. halloween: pumpkins and bats on orange · 17. retro 70s waves in orange and brown · 18. grid notebook paper, light blue lines · 19. cherries on cream · 20. abstract blobs, pastel

### 3.2 Текстуры и цельные фоны

**Формат:** JPG 2048 × 2048 (и 1080 × 1920 для сторис, где есть смысл).
**Путь:** `public/assets/backgrounds/textures/<номер>-<название>.jpg`

```
Background texture, {SUBJECT}, evenly lit, flat top-down view, no objects,
no text, subtle detail, high resolution, suitable as a backdrop behind photos.
```

1. crumpled pink paper · 2. kraft paper · 3. white watercolor paper with soft grain · 4. cork board · 5. linen fabric, natural beige · 6. white marble with grey veins · 7. pink marble · 8. gold glitter, fine · 9. silver glitter · 10. soft bokeh lights, warm gold · 11. bokeh lights, cool blue · 12. pastel watercolor wash, pink to lavender · 13. watercolor wash, mint to sky blue · 14. night sky with stars · 15. frosted glass ice texture · 16. old film paper with light grain · 17. concrete, light grey · 18. light wood planks, top view · 19. sand texture · 20. holographic iridescent foil

Градиенты, однотонные цвета и размытое фото как фон генерировать не нужно, их рисует код.

---

## 4. Шаблоны

Шаблон состоит из оформленного фона и мест под фото, которые я задам в коде. Поэтому генерируем **только фон-сцену с пустыми местами**, без людей на фото.

**Формат:** PNG 1080 × 1350 (4:5) и 1080 × 1920 (9:16).
**Путь:** `public/assets/templates/<название>/background-4x5.png` и `background-9x16.png`

### Базовый промпт

```
Scrapbook-style page design for a photo collage template, theme: {THEME}.
Decorative background with illustrated elements, stickers, tape and paper
scraps placed around the edges and between {N} large empty rectangular
areas reserved for photos. The empty photo areas are plain light grey
placeholders, clearly separated, no people, no photos inside them.
{EXTRA}. Cohesive palette, premium magazine-quality layout, no text,
{RATIO} composition, high resolution.
```

| Тема | {THEME} | {N} | {EXTRA} |
|---|---|---|---|
| best-friends | best friends, fun and colorful | 2 | retro 90s doodles, hearts and stars |
| valentine | Valentine's Day, romantic | 3 stacked vertically like a photo booth strip | dark brown background, small red hearts |
| birthday | birthday party | 3 | balloons, confetti, party flags at the top |
| baby | newborn baby, soft and gentle | 2 | pastel clouds, moon, stars |
| travel | travel journal | 4 | map pieces, stamps, tickets, airplane |
| wedding | elegant wedding | 1 large oval | white flowers and greenery around |
| pets | pets, playful | 3 | paw prints, bones, a yellow label shape |
| summer | summer beach vacation | 3 | seashells, waves, sun |
| christmas | Christmas | 4 | pine branches, gifts, string lights |
| graduation | graduation | 2 | caps, diplomas, stars |
| moodboard | aesthetic moodboard, beige minimalism | 5 | dried flowers, tape, notes |
| film | vintage film photos | 3 | film strip edges, light leaks |

Для надписей вроде «Best Friends» или «Love» делаем отдельные стикеры-надписи в **Ideogram**:

```
Hand-lettered sticker text "{WORDS}", {STYLE}, thick white die-cut border,
soft shadow, transparent background, centered, high resolution.
```
Слова: Best Friends, Love You, Happy Birthday, Hello Summer, Just Married, Good Vibes, Bon Voyage, Merry Christmas, Happy New Year, Baby Love, Squad, Memories. Стили по очереди: `bubbly retro 70s letters`, `elegant brush script`, `bold rounded comic letters`.

---

## 5. Демо-фото для скриншотов и примеров

Нужны фото, на которых мы покажем приложение в Google Play и на сайте. Только сгенерированные люди, никаких реальных.

```
Candid lifestyle photo, {SCENE}, natural light, warm tones, shallow depth
of field, shot on a 35mm lens, authentic and joyful, high resolution,
no text, no logos.
```

Сцены (по 2–3 варианта каждой): two friends laughing at a cafe · couple walking on a beach at sunset · family picnic in a park · golden retriever running on grass · woman holding a corgi · kids at a birthday party with party hats · travel selfie in front of mountains · street in Lisbon with a yellow tram · flat lay of breakfast · bride and groom under flowers arch · cat sleeping on a sofa · friends at a summer festival

---

## 6. Графика для Google Play

### Значок
Уже есть: `brand/logo.svg`. Для Android я сделаю адаптивную иконку из него сам.

### Feature graphic (обязательно), 1024 × 500

```
Promotional banner for a photo collage app, 1024x500. On the right, a phone
mockup showing a colorful photo collage with stickers and a caption. On the
left, empty space for a headline. Soft gradient background from #E7E9ED to
white with floating sticker elements: hearts, stars, a party hat, a flower.
Clean, modern, premium, no text.
```
Заголовок («Photo Collage Maker») я наложу сам шрифтом Onest.

### Скриншоты, 1080 × 1920, 8 штук

Делаем как у конкурента: сверху короткий заголовок, ниже экран приложения. Экраны я сниму с настоящего приложения, а нейросеть нужна только для подложки:

```
Vertical 9:16 background for an app store screenshot, soft {COLOR} color
with subtle floating {ELEMENTS}, lots of empty space in the center and top,
no text, no phone, high resolution.
```

| № | Заголовок | {COLOR} | {ELEMENTS} |
|---|---|---|---|
| 1 | 100+ layouts | butter yellow | geometric shapes |
| 2 | Freestyle collage | blush pink | hearts and stars |
| 3 | Up to 16 photos | peach | small polaroid frames |
| 4 | 300+ stickers & emoji | lavender | stickers |
| 5 | Templates | sand beige | tape and paper scraps |
| 6 | Frames | mint | leaves |
| 7 | Backgrounds | sky blue | bokeh circles |
| 8 | Text & fonts | cream | letters shapes |

---

## Сколько всего

| Что | Штук |
|---|---|
| Стикеры | 8 наборов, 184 |
| Надписи-стикеры | 12 × 3 стиля = 36 |
| Рамки | 20 × 2 формата = 40 |
| Паттерны | 20 |
| Текстуры | 20 |
| Фоны шаблонов | 12 × 2 = 24 |
| Демо-фото | ~30 |
| Google Play | 1 + 8 подложек |

Делать всё сразу не нужно. Для первой версии хватит: наборы **love**, **birthday**, **doodles**, 8 рамок, 10 паттернов, 10 текстур и 4 шаблона.
