/** Fotos vor dem Hochladen verkleinern und neu als JPEG speichern.
 *  Nebeneffekt (gewollt): EXIF inkl. GPS-Position wird dabei entfernt (DSGVO). */
export const MAX_SIDE = 1600

export function fitSize(w: number, h: number, max = MAX_SIDE): { w: number; h: number } {
  if (w <= max && h <= max) return { w, h }
  const k = max / Math.max(w, h)
  return { w: Math.round(w * k), h: Math.round(h * k) }
}

export async function compressImage(file: File, quality = 0.82): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const { w, h } = fitSize(bmp.width, bmp.height)
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('image_encode_failed'))), 'image/jpeg', quality))
}
