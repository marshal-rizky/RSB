// Browser-side image compression before upload (BACKEND.md, "Upload gambar"): the API takes JPEG, PNG
// or WebP up to 300 KB. Files already within the limit are sent as they are; anything else is re-encoded
// to JPEG with the longest side at most 1600 px, lowering quality and then size until it fits.

export const MAX_UPLOAD_BYTES = 300 * 1024;
const MAX_SIDE = 1600;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const toBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gambar gagal dikompres.'))), 'image/jpeg', quality),
  );

export async function compressImage(input: Blob, name = 'gambar.jpg'): Promise<File> {
  if (input.size <= MAX_UPLOAD_BYTES && OK_TYPES.includes(input.type)) {
    return input instanceof File ? input : new File([input], name, { type: input.type });
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(input);
  } catch {
    throw new Error('File ini bukan gambar yang bisa dibaca. Pakai JPG, PNG, atau WebP.');
  }
  let scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  try {
    for (let attempt = 0; attempt < 8; attempt++) {
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.fillStyle = '#fff'; // transparent PNG areas become white, not black
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.75, 0.65, 0.55, 0.45]) {
        const blob = await toBlob(canvas, quality);
        if (blob.size <= MAX_UPLOAD_BYTES) return new File([blob], name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
      }
      scale *= 0.75;
    }
  } finally {
    bitmap.close();
  }
  throw new Error('Gambar tidak bisa dikecilkan sampai 300 KB.');
}
