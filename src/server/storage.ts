import "server-only";
import { AwsClient } from "aws4fetch";
import { MAX_IMAGE_BYTES, IMAGE_TYPES, type ImageType } from "@/domain/product-images";
import { devObjects } from "./dev-storage";

/** Cómo subir un archivo: un PUT a `url` con esos encabezados. */
export type UploadTarget = { url: string; headers: Record<string, string> };

export type Storage = {
  presignUpload(key: string, type: ImageType, size: number): Promise<UploadTarget>;
  /** ¿El archivo se subió y es una foto aceptable? */
  isValidImage(key: string): Promise<boolean>;
  remove(key: string): Promise<void>;
};

const CACHE = "public, max-age=31536000, immutable";
const EXPIRES_SECONDS = 300;

const acceptable = (type: string | null, size: number) =>
  (IMAGE_TYPES as readonly string[]).includes(type ?? "") && size > 0 && size <= MAX_IMAGE_BYTES;

/** Bucket compatible con S3 (Neon Object Storage), con direcciones por ruta. */
function s3Storage(config: {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
}): Storage {
  const client = new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    region: config.region,
    service: "s3",
  });
  const objectUrl = (key: string) =>
    `${config.endpoint.replace(/\/+$/, "")}/${config.bucket}/${key}`;

  return {
    async presignUpload(key, type, size) {
      const url = new URL(objectUrl(key));
      url.searchParams.set("X-Amz-Expires", String(EXPIRES_SECONDS));
      const headers = { "Content-Type": type, "Cache-Control": CACHE };
      // El tamaño va firmado: con la misma URL no se puede subir otro archivo más grande.
      const signed = await client.sign(url.toString(), {
        method: "PUT",
        headers: { ...headers, "Content-Length": String(size) },
        aws: { signQuery: true, allHeaders: true },
      });
      // `Content-Length` no se devuelve: lo pone el navegador solo.
      return { url: signed.url, headers };
    },
    async isValidImage(key) {
      const response = await client.fetch(objectUrl(key), { method: "HEAD" });
      return (
        response.ok &&
        acceptable(
          response.headers.get("content-type"),
          Number(response.headers.get("content-length")),
        )
      );
    },
    async remove(key) {
      const response = await client.fetch(objectUrl(key), { method: "DELETE" });
      if (!response.ok && response.status !== 404) {
        throw new Error(`No se pudo borrar ${key}: ${response.status}`);
      }
    },
  };
}

/** Almacenamiento en memoria para desarrollo: las fotos se pierden al reiniciar, como la base. */
const memoryStorage: Storage = {
  async presignUpload(key, type) {
    return { url: `/api/dev-storage/${key}`, headers: { "Content-Type": type } };
  },
  async isValidImage(key) {
    const object = devObjects().get(key);
    return object !== undefined && acceptable(object.type, object.body.byteLength);
  },
  async remove(key) {
    devObjects().delete(key);
  },
};

/**
 * El almacenamiento configurado, o null si no lo hay. El de memoria solo se usa sin base real: con
 * Neon y sin credenciales no se aceptan fotos, para no guardar claves de archivos que no existen.
 */
export function getStorage(): Storage | null {
  const env = process.env;
  if (
    env.STORAGE_ENDPOINT &&
    env.STORAGE_BUCKET &&
    env.STORAGE_ACCESS_KEY_ID &&
    env.STORAGE_SECRET_ACCESS_KEY
  ) {
    return s3Storage({
      endpoint: env.STORAGE_ENDPOINT,
      bucket: env.STORAGE_BUCKET,
      accessKeyId: env.STORAGE_ACCESS_KEY_ID,
      secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY,
      region: env.STORAGE_REGION || "us-east-2",
    });
  }
  return env.NODE_ENV === "development" && !env.DATABASE_URL ? memoryStorage : null;
}
