import { latest } from './latest.js';
import { catalog as originals, expandFamilies, routesFor } from './catalog.js';
export { catalogUrl, cssFor, gradientUrl, pageSize } from './catalog.js';

// Append families here to preserve the IDs used in URLs and Firebase.
const families = [
  ['Firefly', 'blue green dark', '#101346 #2954D8 #02CEB4 #D9FF83'],
  ['Guava', 'pink warm', '#99004E #FF4476 #FF9755 #FFF1A3'],
  ['Wisteria', 'blue pink', '#482BA8 #8675ED #F0B3FF #FFF1E3'],
  ['Seaglass', 'blue green', '#087A8A #58CFC8 #B3F4CA #FFF5C4'],
  ['Bonfire', 'warm dark', '#260F38 #B02F4B #FF7216 #FFDA75'],
  ['Ultraviolet', 'blue pink dark', '#0A0539 #5025FF #D038FF #FF8AC7'],
  ['Matcha', 'green warm', '#293F2A #829449 #D5E695 #FFF7DB'],
  ['Porcelain', 'blue', '#586997 #98B4D9 #DDEBFF #FFFCF5'],
  ['Papaya', 'warm pink', '#D83578 #F75B4A #FFB736 #FFF397'],
  ['Abyss', 'blue dark', '#03051D #092E56 #007599 #33E9FC'],
  ['Sorbet', 'pink blue', '#9187ED #F1A3D9 #FFD2BB #FFF5DF'],
  ['Verdigris', 'green dark', '#041F21 #096052 #42D496 #E5FFB8'],
  ['Canyon', 'warm dark', '#47152D #A1443F #EB8A51 #F3D6AA'],
  ['Opal', 'blue pink', '#708BFD #94D8FD #EBC6FF #FFF1F0'],
  ['Marigold', 'warm', '#BA3812 #F2830B #FFD02F #FFF9C2'],
  ['Nebula', 'blue pink dark', '#121236 #4434A8 #BB357F #FFA893'],
  ['Lichen', 'green', '#20493F #628B76 #BAD3A5 #F5F1BC'],
  ['Hibiscus', 'pink warm', '#770639 #DA096B #FF7379 #FFDBB0'],
  ['Steel', 'blue dark', '#111926 #36445D #8BA6B6 #E5F1EF'],
  ['Citrus', 'green warm', '#317C33 #A3CC26 #FFE12C #FFF6BF'],
  ['Velvet', 'pink dark', '#210D32 #661553 #AB3761 #FF9894'],
  ['Tidepool', 'blue green', '#132678 #007BB9 #38DACA #EAFFD1'],
  ['Sandstone', 'warm', '#614639 #B08B6F #ECD1AC #FFFBEE'],
  ['Plasma', 'pink blue', '#2C16AC #8327F3 #FC318D #FFAD62'],
  ['Eclipse', 'dark warm', '#070912 #2B2734 #895566 #FFAD73'],
];
const additions = expandFamilies(families, 307);

// Alternate two-, three- and four-stop designs in the first rows.
const variants = [10, 6, 5, 7, 9, 4];
const featured = families.map((_, index) => additions[variants[index % variants.length] * families.length + index]);
export const catalog = [...latest.slice(0, 24), ...featured, ...originals, ...latest.slice(24), ...additions.filter(g => !featured.includes(g))];
export const catalogRoutes = routesFor(catalog);
