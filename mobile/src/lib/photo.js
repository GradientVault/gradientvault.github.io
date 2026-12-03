/**
 * ============================================================================
 *  A PHOTO, AS PIXELS
 * ============================================================================
 *
 *  The one part of the colour pipeline that could not be carried over from the
 *  website, because it is the one part that touched the browser.
 *
 *  On the web, downscaling and pixel access are one step: draw the image into
 *  a canvas at the size you want and read it back. React Native has no canvas,
 *  so the same job takes three:
 *
 *    1. expo-image-manipulator resizes the photo, using the platform's own
 *       image pipeline, which is why a 40-megapixel photo costs nothing here.
 *    2. It hands back a JPEG as base64.
 *    3. jpeg-js decodes that into RGBA bytes, in JavaScript.
 *
 *  WHY NOT A NATIVE PIXEL LIBRARY
 *
 *  Reading pixels natively, with Skia or a colour-extraction module, would
 *  skip step three. It would also force a development build: none of those run
 *  in Expo Go, so every change during development would mean a new native
 *  build. Decoding 128 by 128 pixels in JavaScript takes a few milliseconds
 *  and keeps the whole app inside Expo Go.
 *
 *  WHY 128 PIXELS
 *
 *  Clustering reads colour, not detail. At 128 on the long edge a photo still
 *  carries every colour it had, sensor noise averages out, and the decode is
 *  16 000 pixels rather than 40 million.
 * ============================================================================
 */

import { Buffer } from 'buffer';
import * as ImageManipulator from 'expo-image-manipulator';
import jpeg from 'jpeg-js';

/** Long edge, in pixels, that the photo is reduced to before decoding. */
export const SAMPLE_SIDE = 128;

/**
 * A photo on disk, as RGBA pixels ready for clustering.
 *
 * @param {string} uri  file:// or content:// URI from the picker or camera
 * @returns {Promise<{ data: Uint8Array, width: number, height: number }>}
 */
export async function readPixels(uri) {
  const context = ImageManipulator.ImageManipulator.manipulate(uri);
  context.resize({ width: SAMPLE_SIDE });

  const image = await context.renderAsync();
  const result = await image.saveAsync({
    format: ImageManipulator.SaveFormat.JPEG,
    /*
     * Quality 1, not 0.6. This image is never shown to anyone: it exists only
     * to be averaged. Compression artefacts invent colours along every hard
     * edge, and the whole job here is to report colours that are in the photo.
     */
    compress: 1,
    base64: true,
  });

  // `true` asks jpeg-js for typed arrays rather than a Node Buffer, which is
  // what everything downstream expects and what React Native can hold cheaply.
  return jpeg.decode(Buffer.from(result.base64, 'base64'), { useTArray: true });
}
