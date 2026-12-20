import { StorageAccessFramework as storage } from 'expo-file-system/legacy';
import { cssFor } from '../../../src/lib/catalog.js';
import { gradientFormats, svgFor } from '../../../src/lib/export.ts';

export function formatsFor(gradient) {
  const stops = gradient.colors.map((color, i) => ({
    color, position: (100 * i) / (gradient.colors.length - 1),
  }));
  const svg = svgFor(gradient.type === 'radial', gradient.angle, stops);
  return gradientFormats('gradient', cssFor(gradient), svg);
}

export async function saveSvg(gradient) {
  const permission = await storage.requestDirectoryPermissionsAsync();
  if (!permission.granted) return false;
  const name = gradient.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const uri = await storage.createFileAsync(permission.directoryUri, name, 'image/svg+xml');
  await storage.writeAsStringAsync(uri, formatsFor(gradient).svg);
  return true;
}
