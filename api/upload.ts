// POST multipart "file" (admin) -> {url}. Only JPEG/PNG/WebP up to 300 KB
// (the CMS compresses larger images in the browser before sending them).
import { requireAuth } from '../server/auth.js';
import { HttpError } from '../server/db.js';
import { handle, json, methodNotAllowed } from '../server/http.js';
import { MAX_UPLOAD_BYTES, sniffImage, storeImage } from '../server/images.js';

export default handle(async (request) => {
  if (request.method !== 'POST') return methodNotAllowed('POST');
  await requireAuth(request);

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'Upload gagal');
  if (file.size > MAX_UPLOAD_BYTES) throw new HttpError(400, 'Ukuran maksimal 300 KB');

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffImage(bytes);
  if (!mime) throw new HttpError(400, 'Format harus JPG, PNG, atau WebP');
  return json({ url: await storeImage(bytes, mime) }, 201);
});
