// Split the most varied group along its widest RGB axis (weighted median cut).
export function photoColors(data: Uint8ClampedArray, count: number) {
  const pixels: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] >= 128) pixels.push(i);
  }
  if (!pixels.length) throw new Error('No visible pixels');
  function group(indices: number[]) {
    let channel = 0, range = 0;
    for (let c = 0; c < 3; c++) {
      let low = 255, high = 0;
      for (const i of indices) {
        low = Math.min(low, data[i+c]);
        high = Math.max(high, data[i+c]);
      }
      if (high - low > range) {
        channel = c;
        range = high - low;
      }
    }
    return { indices, channel, weight: range * Math.sqrt(indices.length) };
  }

  const groups = [group(pixels)];
  while (groups.length < 32) {
    groups.sort((a,b) => b.weight - a.weight);
    if (!groups[0].weight) break;
    const { indices, channel } = groups.shift()!;
    indices.sort((a,b) => data[a+channel] - data[b+channel]);
    // Keep identical colors together, even when the median falls in a flat area.
    let cut = 1, best = Infinity;
    for (let i = 1; i < indices.length; i++) {
      if (data[indices[i]+channel] === data[indices[i-1]+channel]) continue;
      const distance = Math.abs(indices.length / 2 - i);
      if (distance < best) { cut = i; best = distance; }
    }
    groups.push(group(indices.slice(0,cut)), group(indices.slice(cut)));
  }
  // Start with the dominant shade. Favor distinct colors over near-duplicates
  // from large flat regions, while keeping stray pixels low in the ranking.
  const candidates = groups.map(({indices}) => ({
    size: indices.length,
    rgb: [0,1,2].map(c => Math.round(indices.reduce((sum,i) => sum + data[i+c], 0) / indices.length)),
  })).sort((a,b) => b.size - a.size);
  const colors = [candidates.shift()!.rgb];
  while (colors.length < count && candidates.length) {
    let best = -1, score = 0;
    candidates.forEach(({rgb, size}, index) => {
      const distance = Math.min(...colors.map(c => Math.hypot(c[0]-rgb[0], c[1]-rgb[1], c[2]-rgb[2])));
      const rank = distance * Math.pow(size, 0.25);
      if (rank > score) { best = index; score = rank; }
    });
    if (best < 0) break;
    colors.push(candidates.splice(best,1)[0].rgb);
  }
  const luminance = ([r,g,b]: number[]) => r*0.2126 + g*0.7152 + b*0.0722;
  return colors.sort((a,b) => luminance(a)-luminance(b))
    .map(rgb => '#' + rgb.map(n => n.toString(16).padStart(2,'0')).join(''));
}

export async function readPhoto(file: File) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024)
    throw new Error('Unsupported photo');
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 160 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { pixels: context.getImageData(0,0,canvas.width,canvas.height).data, thumbnail: canvas.toDataURL() };
  } finally {
    image.close();
  }
}
