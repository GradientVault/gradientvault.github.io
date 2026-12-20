import { expandFamilies } from './catalog.js';

// IDs are permanent. Append new families without reordering these palettes.
const palettes = [
  ['Aurora','blue green dark','#0C1040 #345DEA #12D5C2 #EAFFA6'],
  ['Persimmon','pink warm','#67155C #D82C59 #FF8538 #FFEBA6'],
  ['Moonstone','blue pink','#514888 #90A2EF #F6CDFF #FFF4E8'],
  ['Mangrove','green dark','#062633 #066060 #41B087 #D2F797'],
  ['Voltage','blue pink dark','#1C004C #5514F9 #EE26BC #FFB964'],
  ['Honeycomb','warm','#703124 #D87218 #FFCA38 #FFF9D9'],
  ['Bluebell','blue','#161D64 #385DD9 #73D6FF #E1EEFF'],
  ['Carnation','pink','#8B1257 #FC4F93 #FFA9C6 #FFEFD6'],
  ['Thunder','blue dark','#040A18 #1D2E47 #5A708A #DAC9BE'],
  ['Calypso','blue green','#06308C #00A3BD #6AF8AA #FAFF93'],
  ['Fig','pink dark','#251425 #6B3066 #CB6388 #FFD4B8'],
  ['Dune','warm','#583132 #B57358 #F0BA74 #FFEFCA'],
  ['Juniper','green dark','#081B26 #10534E #6A9E78 #E6E7A9'],
  ['Laser','blue pink','#2615A3 #0567FC #A475FF #FF8ADE'],
  ['Poppy','warm pink','#5A0D35 #CA1740 #FF5F32 #FFF5AD'],
  ['Frost','blue','#316398 #6CC4E2 #B8F3F0 #F6FCFF'],
  ['Marmalade','warm','#97265C #FF6749 #FFB536 #FFEDBD'],
  ['Basil','green','#16422E #238A44 #A0D848 #F4FFBE'],
  ['Cosmos','blue dark','#090324 #342679 #6B54F5 #E5ACFF'],
  ['Petal','pink','#A94887 #F384B4 #FFCDD5 #FFF2F2'],
  ['Atoll','green blue','#00425A #008997 #68EDD6 #FFF2B2'],
  ['Cinder','warm dark','#16151C #512E34 #CE493A #FF9D45'],
  ['Iris','blue pink','#432781 #8F56E6 #FF99D9 #FFE1CC'],
  ['Spruce','green dark','#031C21 #12484A #1B8B6E #A2DFBB'],
  ['Flamingo','pink warm','#9D0D76 #F21979 #FF8170 #FFDE91'],
  ['Monsoon','blue dark','#081133 #2E437D #6194BD #C2DFEA'],
  ['Pear','green warm','#466621 #94B12C #E0EC66 #FFF6D3'],
  ['Bordeaux','pink dark','#220B21 #680D36 #B32953 #F48E87'],
  ['Copper','warm dark','#291924 #804334 #D58455 #FFD8A6'],
  ['Periwinkle','blue','#424798 #7C89FA #B9B4FF #ECF6FF'],
  ['Kiwi','green','#005741 #00B977 #8CF045 #FCFFAB'],
  ['Dragonfruit','pink blue','#310A79 #9F10D6 #FF468A #FFCC8A'],
  ['Obsidian','dark','#050508 #22212B #4D485E #908797'],
];
const designs = expandFamilies(palettes, 607);
const highlights = [
  ['Pacific Silk','blue pink',165,'#153C98 #37C6EB #FFC5DA #FFF2BF'],
  ['Summer Radio','warm pink',115,'#5817BA #F5276A #FF912D'],
  ['Polar Spring','green blue',0,'#F1FFBE #4EEABD #116995 #121C52'],
  ['Night Cinema','dark pink',0,'#FF8866 #9A2968 #372060 #090D22'],
].map(([name,moods,angle,colors], i) => ({
  id: 1003+i, name, moods, angle, colors: colors.split(' '),
  type: angle ? 'linear' : 'radial', likes: 0, fresh: true,
}));
const picks = palettes.map((_, i) => designs[[7,6,9,5,10,4][i%6]*palettes.length+i]);
export const latest = [...highlights, ...picks, ...designs.filter(g => !picks.includes(g))];
