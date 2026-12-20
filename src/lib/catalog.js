const gradients = [
['Electric Blue','linear',135,['#0652DD','#4BCFFA'],0],['Midnight Sea','linear',120,['#0F2027','#203A43','#2C5364'],0],['Violet Hour','radial',0,['#8E2DE2','#4A00E0'],0],['Peach Sorbet','linear',110,['#FF9A8B','#FF6A88','#FF99AC'],0],['Northern Lights','linear',130,['#11998E','#38EF7D'],0],['Cherry Cola','radial',0,['#F00000','#DC281E','#490000'],0],['Cotton Candy','linear',135,['#A18CD1','#FBC2EB'],0],['Golden Hour','linear',115,['#F7971E','#FFD200'],0],['Deep Space','radial',0,['#434343','#000000'],0],['Ocean Drive','linear',125,['#2E3192','#1BFFFF'],0],['Rose Quartz','linear',140,['#F4C4F3','#FC67FA'],0],['Forest Mist','radial',0,['#5A3F37','#2C7744'],0],['Sunset Boulevard','linear',120,['#FF512F','#DD2476'],0],['Arctic Glow','linear',100,['#74EBD5','#ACB6E5'],0],['Plum Wine','radial',0,['#C33764','#1D2671'],0],['Lemon Lime','linear',135,['#DCE35B','#45B649'],0],['Soft Sky','linear',145,['#E0EAFC','#CFDEF3'],0],['Cosmic Fusion','radial',0,['#FF00CC','#333399'],0]
].map(([name,type,angle,colors,likes],i)=>({id:i+1,name,type,angle,colors,likes,fresh:i<8}));
const families = [
  ['Glacier', 'blue', '#071B52 #2357C6 #68BFFF #D1F5FF'],
  ['Lagoon', 'blue green', '#00313D #006D77 #32C9B8 #BBF7DB'],
  ['Hydrangea', 'blue pink', '#343285 #7961CB #BA8FEA #F3CDF0'],
  ['Dusk', 'blue dark', '#100E29 #302B65 #584CA0 #B08BDD'],
  ['Denim', 'blue dark', '#0A1A2F #23456A #527B9E #A5C2D4'],
  ['Reef', 'blue green', '#005477 #009FC2 #60E5DF #D4FFF4'],
  ['Orchid', 'pink', '#461351 #952E9B #EC71D2 #FFD1EB'],
  ['Raspberry', 'pink dark', '#350B29 #831344 #CD326B #FF8CA4'],
  ['Ballet', 'pink', '#B65081 #EF91B5 #FFC5D7 #FFF0F5'],
  ['Coral', 'pink warm', '#9E174A #E64767 #FF8278 #FFC8A2'],
  ['Peony', 'pink warm', '#82284B #CB577C #FA9FAD #FFE2CF'],
  ['Mulberry', 'pink dark', '#230D27 #54204C #963D75 #DA89B2'],
  ['Fern', 'green dark', '#082E27 #1A6250 #4AA876 #BBEAA9'],
  ['Meadow', 'green', '#326620 #66AB3D #A6D858 #E5F6AE'],
  ['Celadon', 'green', '#255954 #5C9990 #A0C9B8 #DBF0D6'],
  ['Jade', 'green', '#005740 #008F67 #35C78D #A2F2BE'],
  ['Olive', 'green warm', '#40451C #777936 #B4A849 #EADD8F'],
  ['Mint', 'green blue', '#177B77 #53BBAD #A0EDD1 #EAFFF0'],
  ['Ember', 'warm dark', '#390E13 #922B20 #EB622C #FFB65C'],
  ['Apricot', 'warm', '#AD4024 #E77848 #FFAF75 #FFE2B9'],
  ['Saffron', 'warm', '#895314 #D08818 #F7BB38 #FFF19B'],
  ['Terracotta', 'warm dark', '#3D211C #84503F #BE7960 #EDB398'],
  ['Espresso', 'warm dark', '#211714 #4E342D #886455 #D4AD94'],
  ['Graphite', 'dark', '#0D1016 #2A303B #555F6D #A7B0BB'],
];
const combinations = [
  [0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3],
  [0, 1, 2], [1, 2, 3], [0, 1, 3], [0, 2, 3], [0, 1, 2, 3], [3, 1, 0],
];
export function expandFamilies(families, firstId) {
  const expanded = families.flatMap(([name, moods, palette], familyIndex) => {
    const colors = palette.split(' ');
    return combinations.map((stops, variant) => ({
      id: firstId + familyIndex * combinations.length + variant,
      name: name + ' ' + ['Shadow', 'Tone', 'Mist', 'Depth', 'Light', 'Horizon', 'Sweep', 'Bloom', 'Halo', 'Aura', 'Spectrum', 'Afterglow'][variant],
      type: variant < 7 ? 'linear' : 'radial',
      angle: [135, 110, 155][variant % 3],
      colors: stops.map(stop => colors[stop]),
      moods,
      likes: 0,
      fresh: true,
    }));
  });
  return combinations.flatMap((_, variant) =>
    families.map((_, family) => expanded[family * combinations.length + variant])
  );
}
export const catalog = [...gradients, ...expandFamilies(families, 19)];
export const cssFor = g => g.type === 'radial' ? `radial-gradient(circle at top left, ${g.colors.join(', ')})` : `linear-gradient(${g.angle}deg, ${g.colors.join(', ')})`;

export const pageSize = 24;
export function gradientUrl(gradient) {
  return `/gradient/${gradient.name.toLowerCase().replaceAll(' ', '-')}-${gradient.id}/`;
}
export function catalogUrl(kind, page) {
  if (kind === 'all') return page === 1 ? '/' : `/gradients/page/${page}/`;
  return page === 1 ? `/gradients/${kind}/` : `/gradients/${kind}/page/${page}/`;
}
export const routesFor = catalog => ['all', 'linear', 'radial'].flatMap(kind => {
  const count = kind === 'all' ? catalog.length : catalog.filter(gradient => gradient.type === kind).length;
  return Array.from({ length: Math.ceil(count / pageSize) }, (_, index) => ({
    kind, page: index + 1, url: catalogUrl(kind, index + 1),
  }));
});
