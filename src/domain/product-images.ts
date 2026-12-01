/** Reglas de las fotos de un plato: qué archivos se aceptan antes de subirlos. */

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 6;

type FileInfo = { name: string; type: string; size: number };

/**
 * Separa los archivos que se pueden sumar de los que no. `current` es la cantidad de fotos que el
 * plato ya tiene. `message` explica el primer rechazo, o es null si entraron todos.
 */
export function pickImageFiles<T extends FileInfo>(
  files: T[],
  current: number,
): { accepted: T[]; message: string | null } {
  const accepted: T[] = [];
  let message: string | null = null;
  for (const file of files) {
    let rejection: string | null = null;
    if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
      rejection = `${file.name} no se puede usar: subí fotos JPG, PNG o WebP.`;
    } else if (file.size > MAX_IMAGE_BYTES) {
      rejection = `${file.name} pesa más de 5 MB.`;
    } else if (current + accepted.length >= MAX_PRODUCT_IMAGES) {
      rejection = `Cada plato admite hasta ${MAX_PRODUCT_IMAGES} fotos.`;
    } else {
      accepted.push(file);
    }
    message ??= rejection;
  }
  return { accepted, message };
}
