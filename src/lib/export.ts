export type Stop = { color: string; position: number };

export function svgFor(radial: boolean, angle: number, stops: Stop[]) {
  const width = 1920, height = 1080;
  const radians = angle * Math.PI / 180;
  const dx = Math.sin(radians), dy = -Math.cos(radians);
  const extent = (Math.abs(dx) * width + Math.abs(dy) * height) / 2;
  const x = dx * extent, y = dy * extent;
  const tag = radial ? 'radialGradient' : 'linearGradient';
  const geometry = radial
    ? `cx="0" cy="0" r="${Math.hypot(width, height)}"`
    : `x1="${width/2-x}" y1="${height/2-y}" x2="${width/2+x}" y2="${height/2+y}"`;
  const colors = stops.map(({color, position}) =>
    `    <stop offset="${position}%" stop-color="${color}"/>`).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
  <${tag} id="blend" gradientUnits="userSpaceOnUse" ${geometry}>
${colors}
  </${tag}>
  </defs>
  <rect width="100%" height="100%" fill="url(#blend)"/>
</svg>`;
}

export function gradientFormats(name: string, gradient: string, svg: string) {
  return {
    css: 'background: ' + gradient + ';',
    variable: '--' + name + ': ' + gradient + ';',
    token: JSON.stringify({ gradient: { [name]: { value: gradient, type: 'gradient' } } }, null, 2),
    utility: '[background-image:' + gradient.replaceAll(' ', '_') + ']',
    tailwind: `// tailwind.config.js
export default {
  theme: {
    extend: {
      backgroundImage: {
        '${name}': '${gradient}',
      },
    },
  },
};`,
    svg,
  };
}
