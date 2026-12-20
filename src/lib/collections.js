import { catalog } from './siteCatalog.js';

const themes = [
  ['Pastel', 'Soft pinks, lilacs and powder blues for invitations, onboarding screens and quiet backgrounds.',
    'Try a dark plum heading over a pale blend. Keep the lightest stop behind small text and reserve stronger colors for the edges.',
    'Ballet Sorbet Porcelain Opal Mint Peony Wisteria Hydrangea', 'Mist Light Bloom', [7,17]],
  ['Neon', 'Electric violet, acid green and hot pink gradients for glowing buttons, event posters and game interfaces.',
    'Use a saturated blend on one element at a time. A dark surrounding surface helps the bright edges stand out without adding a glow effect.',
    'Plasma Ultraviolet Firefly Guava Citrus Hibiscus Tidepool Abyss', 'Tone Sweep Aura', [18,10]],
  ['Sunset', 'Golden yellow, coral and twilight purple gradients inspired by the last light of the day.',
    'For a sunset horizon, set a linear gradient to 180 degrees with the darkest shade at the top. Move the warm stop toward the bottom to lower the horizon.',
    'Bonfire Papaya Guava Canyon Eclipse Nebula Coral Ember', 'Spectrum Horizon Sweep', [8,13]],
  ['Ocean', 'Deep navy, turquoise and seafoam backgrounds inspired by open water and shallow reefs.',
    'Use a radial blend for a pool of light or reverse a linear gradient to place the deepest blue at the bottom of a phone wallpaper.',
    'Lagoon Reef Seaglass Tidepool Abyss Glacier Mint Denim', 'Depth Bloom Afterglow', [2,10]],
  ['Forest', 'Pine, fern and moss gradients for outdoor photography, nature projects and botanical packaging.',
    'Pair a muted green background with cream type. A lighter leaf green works well on a small accent such as a category label.',
    'Fern Meadow Jade Matcha Lichen Verdigris Olive Celadon', 'Shadow Sweep Aura', [5,12]],
  ['Midnight', 'Dark gradients in ink blue, graphite and rich purple for night mode panels and headers.',
    'Use a narrow range of dark colors behind dense content. Place a brighter radial stop in a corner to draw attention to an icon.',
    'Graphite Dusk Eclipse Abyss Velvet Steel Denim Mulberry', 'Shadow Depth Sweep', [9,2]],
  ['Candy', 'Bubblegum pink, berry and peach gradients for playful stickers, illustrations and social graphics.',
    'Try a three-color blend on a rounded card. Move the middle stop closer to an edge for a small band of bright color.',
    'Guava Raspberry Ballet Hibiscus Orchid Sorbet Peony Coral', 'Light Bloom Tone', [4,7,11]],
  ['Earth', 'Clay, sand and coffee tones for warm neutral backgrounds, product photos and editorial layouts.',
    'Pick a shade close to the surface in your product photo. Use that shade at the edge of the image to blend it into a larger background.',
    'Terracotta Espresso Canyon Sandstone Olive Matcha Apricot Lichen', 'Tone Mist Sweep', []],
];

export const collections = themes.map(([name, description, tip, families, styles, ids]) => {
  const names = families.split(' ');
  const gradients = [...ids.map(id => catalog.find(g => g.id === id)),
    ...styles.split(' ').flatMap(style => names.map(family =>
      catalog.find(g => g.name === family + ' ' + style)))];
  if (gradients.some(g => !g)) throw new Error('Missing gradient in ' + name);
  const slug = name.toLowerCase();
  return { name, description, tip, gradients, slug, url: '/collections/' + slug + '/' };
});
