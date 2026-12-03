import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { catalog } from '../../src/lib/catalog.js';

const groups = {
  Blue: '#071B52 #173B8B #2357C6 #3478F6 #4191DA #68BFFF #93D8FF #D1F5FF',
  Green: '#082E27 #11634A #008F67 #2A9D65 #62B65E #88CD47 #A0EDD1 #DDF4C3',
  Violet: '#230D3E #422475 #6538A8 #8054D3 #9B72E9 #BA8FEA #D8B7FF #ECE0FF',
  Pink: '#5B163E #9E285B #C93D76 #EC5595 #F17BAE #FFA1C5 #FFC5DC #FFE4F0',
  Red: '#430F1A #751928 #A72131 #C53345 #E84751 #F06B64 #FF9385 #FFC4B7',
  Orange: '#502415 #81401B #B45F29 #DD752F #F39246 #FFAC66 #FFC38E #FFE3C1',
  Yellow: '#534416 #826515 #AE8A17 #D3A524 #EAC039 #F9D860 #FFEC97 #FFF4C5',
  Neutral: '#000000 #12151B #292D36 #494D58 #707786 #A4ABB6 #D8DCE3 #FFFFFF',
};
const solids = Object.entries(groups).flatMap(([group, values]) =>
  values.split(' ').map(color => ({ name: color, group, type: 'solid', angle: 0, colors: [color] }))
);
const output = process.argv[2];
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify({
  solids,
  gradients: catalog.map(({ name, type, angle, colors }) => ({ name, type, angle, colors })),
}));
