/**
 * Asset Helper for RS Bhayangkara Tk. III Lemdiklat POLRI
 * Handles robust URL resolution across all deployment environments
 * (Dev, Vite Preview, GitHub Pages, Custom Subdomains, and Static Hosting).
 */

// Eagerly glob all doctor portraits from src/assets/images/doctors/
// This allows Vite's asset bundler to emit, hash, and track every portrait
const doctorImageImports = import.meta.glob<{ default: string }>(
  '../assets/images/doctors/*.{jpg,jpeg,png}',
  { eager: true }
);

// Map filename (e.g. 'dr-priyo.png', 'dr-priyo.jpg', or 'dr-priyo') -> bundled asset URL
const doctorImageMap: Record<string, string> = {};
for (const [filePath, module] of Object.entries(doctorImageImports)) {
  const filename = filePath.split('/').pop()?.toLowerCase();
  if (filename && module && typeof module === 'object' && 'default' in module) {
    const assetUrl = (module as { default: string }).default;
    doctorImageMap[filename] = assetUrl;
    
    const baseName = filename.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    // Prioritize PNG when mapping baseName and aliases
    if (filename.endsWith('.png') || !doctorImageMap[baseName]) {
      doctorImageMap[baseName] = assetUrl;
      doctorImageMap[`${baseName}.png`] = assetUrl;
      if (!doctorImageMap[`${baseName}.jpg`]) {
        doctorImageMap[`${baseName}.jpg`] = assetUrl;
      }
    }
  }
}

/**
 * Resolves a generic asset URL taking Vite's BASE_URL into account.
 */
export function getAssetUrl(path?: string): string {
  if (!path) return '';
  if (/^(https?:|data:|\/\/)/i.test(path)) {
    return path;
  }

  const cleanPath = path.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  return `${normalizedBase}${cleanPath}`;
}

/**
 * Resolves doctor portrait URL with multiple fallback layers:
 * 1. Vite bundled asset from import.meta.glob (exact, .png, .jpg, or baseName)
 * 2. Resolved public path via getAssetUrl
 * 3. Relative direct path
 */
export function getDoctorImageUrl(rawPath?: string): string {
  if (!rawPath) return '';
  if (/^(https?:|data:|\/\/)/i.test(rawPath)) {
    return rawPath;
  }

  // Extract filename & baseName
  const filename = rawPath.split('/').pop()?.toLowerCase();
  if (filename) {
    if (doctorImageMap[filename]) {
      return doctorImageMap[filename];
    }
    const baseName = filename.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    if (doctorImageMap[`${baseName}.png`]) {
      return doctorImageMap[`${baseName}.png`];
    }
    if (doctorImageMap[baseName]) {
      return doctorImageMap[baseName];
    }
  }

  return getAssetUrl(rawPath);
}
