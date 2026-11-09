# Storybook illustration assets

Generated with the built-in `image_gen` tool, then resized and encoded with the project's existing Sharp dependency. Original alpha channels are preserved. The supplied reference image is not used as a page background or interactive overlay.

| Project asset | Dimensions | Size | Use |
| --- | --- | --- | --- |
| `public/illustrations/couple.webp` | 900 × 600 | 107 KB | Welcome scene |
| `public/illustrations/cats.webp` | 520 × 347 | 45 KB | Hug interaction |
| `public/illustrations/sunset-couple.webp` | 900 × 600 | 109 KB | Sunset footer |

Sky, rolling hills, village, flowers, cherry blossoms, wooden signs, expressive mood clouds, heart button, rainbow, winding path, and sunset are separate SVG/CSS layers. All displayed text and controls remain HTML.

## Generation prompts

### Couple

Use case: illustration-story. Create a single transparent PNG illustration asset for a romantic Vietnamese couple's pastel storybook website. No text, no UI, no background, no frame. Full body seated cute chibi young adult Vietnamese couple cuddling together on a tiny soft sage patch of grass with a small cream orange calico cat beside them. Boy left with tousled soft brown hair wearing loose cream long sleeve sweater and muted lavender trousers, girl right leaning her head on his shoulder, long wavy brown hair, pink cardigan and pale peach skirt. Round faces, tiny dot eyes, blush cheeks, charming hand-drawn warm brown fine outlines, flat pastel 2D children's book gouache, subtle paper texture, simple shapes but beautifully finished hand illustration. Soft lavender blush cream sage palette. Both facing slightly toward viewer, peaceful happy expressions. Wide composition, entire couple and cat visible with a little grass and three tiny daisies, no cropped body parts. Primary style reference is the attached Our Own Universe image: preserve its gentle adorable characters and warm handmade illustration, absolutely no 3D, photorealism, anime, hard shadows or vivid colors.

### Cats

Use case: illustration-story. One isolated transparent PNG asset, no text, no background, for romantic pastel illustrated website. Two adorable small chubby cats cuddling, one creamy white on left and one cream orange calico on right, seated bodies nestled together with eyes closed happily, rosy pink cheeks, little curved mouths, tails curved outward. A tiny blush heart floats between their heads. Beautiful hand-drawn warm taupe thin outlines and flat matte pale cream peach orange pastel fills with subtle gouache paper texture. Charming soft 2D children's storybook look matching a warm pastel chibi couple romantic illustration, simple and polished, front view, full bodies and tails visible, wide composition. Transparent background everywhere around cats. No 3D, no realism, no hard shadows, no lettering.

### Sunset couple

Use case: illustration-story. Create one transparent PNG decorative illustration asset for a pastel romantic storybook website. Rear view of a young adult Vietnamese chibi couple sitting next to each other on a tiny patch of soft sage grass with small daisies. Boy on left, tousled warm brown hair, cream loose sweater and muted lavender trousers; girl on right, long wavy chestnut brown hair and soft pink cardigan, head gently leaning onto his shoulder. A small cream and orange calico cat sits to their right with its back to viewer, looking out into the distance. Full figures from behind only. Tiny flowers beside them. Warm fine brown hand-drawn outlines, flat matte pastel fills, children's book gouache, delicate paper texture, adorable round proportions. Match charming romantic kawaii 2D soft pastel illustration. No scenery beyond the tiny grass patch, no sky, no sun, no lake, no text, no lettering. Real transparent background all around. Wide composition, entire couple and cat visible, not cropped. No 3D, realism, anime, vivid colors, or shadows.

## Fonts

Mali and Nunito are served locally from `public/fonts` through `next/font/local`, with Vietnamese glyph coverage. Their SIL Open Font License files are included alongside the fonts. Builds do not request Google Fonts.
