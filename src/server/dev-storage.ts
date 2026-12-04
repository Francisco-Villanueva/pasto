type DevObject = { type: string; body: ArrayBuffer };

const globalForStorage = globalThis as unknown as { __pastoObjects?: Map<string, DevObject> };

/** Archivos en memoria del servidor de desarrollo, compartidos entre rutas y acciones. */
export function devObjects(): Map<string, DevObject> {
  return (globalForStorage.__pastoObjects ??= new Map());
}
