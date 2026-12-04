/**
 * Dónde se leen las fotos. Con `STORAGE_ENDPOINT` y `STORAGE_BUCKET`, el bucket público; sin ellos y
 * sin base real (`dev:local`, tests), el almacenamiento en memoria de `/api/dev-storage`. Devuelve
 * null si no hay dónde leerlas: la tienda muestra el bloque de color.
 */
export function publicImageUrl(key: string): string | null {
  const { STORAGE_ENDPOINT, STORAGE_BUCKET, DATABASE_URL, NODE_ENV } = process.env;
  if (STORAGE_ENDPOINT && STORAGE_BUCKET) {
    return `${STORAGE_ENDPOINT.replace(/\/+$/, "")}/${STORAGE_BUCKET}/${key}`;
  }
  return !DATABASE_URL && NODE_ENV !== "production" ? `/api/dev-storage/${key}` : null;
}

/** La clave de una URL de foto (el último tramo). */
export function imageKeyFromUrl(url: string): string {
  return url.slice(url.lastIndexOf("/") + 1);
}
