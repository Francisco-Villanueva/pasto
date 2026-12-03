"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { parseTierPrices, productFormSchema } from "@/domain/catalog-admin";
import { IMAGE_TYPES, imageKey, MAX_IMAGE_BYTES } from "@/domain/product-images";
import { authorizeAction } from "@/server/auth/dal";
import { saveProduct, saveTierPrices, setProductActive } from "@/server/admin-catalog";
import { getStorage, type UploadTarget } from "@/server/storage";

export type CatalogActionResult = { ok: true } | { ok: false; message: string; field?: string };

/** El catálogo se lee en la tienda y en el armado de packs: se refrescan todas las páginas. */
function refresh() {
  revalidatePath("/", "layout");
}

const NO_STORAGE = "El almacenamiento de fotos no está configurado.";

export type ImageUploadResult =
  { ok: true; key: string; upload: UploadTarget } | { ok: false; message: string };

/** URL firmada para que el navegador suba una foto directo al bucket. La clave la elige el servidor. */
export async function requestImageUploadAction(raw: unknown): Promise<ImageUploadResult> {
  const auth = await authorizeAction("CATALOG_MANAGE");
  if (!auth.ok) return auth;
  const parsed = z
    .object({ type: z.enum(IMAGE_TYPES), size: z.number().int().positive().max(MAX_IMAGE_BYTES) })
    .safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Esa foto no se puede subir." };
  const storage = getStorage();
  if (!storage) return { ok: false, message: NO_STORAGE };

  const key = imageKey(crypto.randomUUID(), parsed.data.type);
  const upload = await storage.presignUpload(key, parsed.data.type, parsed.data.size);
  return { ok: true, key, upload };
}

export async function saveProductAction(raw: unknown): Promise<CatalogActionResult> {
  const auth = await authorizeAction("CATALOG_MANAGE");
  if (!auth.ok) return auth;

  const parsed = productFormSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { ok: false, message: issue.message, field: String(issue.path[0] ?? "") };
  }

  const storage = getStorage();
  const { images } = parsed.data;
  // Sin almacenamiento no hay subidas posibles: las claves que lleguen son las ya guardadas.
  if (images.length > 0 && storage) {
    const valid = await Promise.all(images.map((key) => storage.isValidImage(key)));
    if (valid.includes(false)) {
      return { ok: false, message: "Alguna foto no se subió bien. Quitala y volvé a agregarla." };
    }
  }

  const result = await saveProduct(await getDb(), parsed.data);
  if (!result.ok) return { ok: false, message: result.message };
  // El plato ya quedó guardado: si falla el borrado solo sobra un archivo en el bucket.
  if (storage) {
    const removals = await Promise.allSettled(
      result.removedImages.map((key) => storage.remove(key)),
    );
    for (const r of removals) if (r.status === "rejected") console.warn(r.reason);
  }
  refresh();
  return { ok: true };
}

export async function setProductActiveAction(input: {
  id: string;
  active: boolean;
}): Promise<CatalogActionResult> {
  const auth = await authorizeAction("CATALOG_MANAGE");
  if (!auth.ok) return auth;
  const id = z.string().uuid().safeParse(input.id);
  if (!id.success) return { ok: false, message: "No encontramos ese plato." };

  const found = await setProductActive(await getDb(), {
    id: id.data,
    active: input.active === true,
  });
  if (!found) return { ok: false, message: "No encontramos ese plato." };
  refresh();
  return { ok: true };
}

export async function saveTierPricesAction(
  entries: { id: string; price: string }[],
): Promise<CatalogActionResult> {
  const auth = await authorizeAction("CATALOG_MANAGE");
  if (!auth.ok) return auth;

  const shape = z
    .array(z.object({ id: z.string().uuid(), price: z.string().max(20) }))
    .max(50)
    .safeParse(entries);
  if (!shape.success) return { ok: false, message: "Los datos no son válidos." };

  const parsed = parseTierPrices(shape.data);
  if (!parsed.ok) return { ok: false, message: parsed.message };

  const all = await saveTierPrices(await getDb(), parsed.tiers);
  if (!all) return { ok: false, message: "Algún tramo ya no existe. Recargá la página." };
  refresh();
  return { ok: true };
}
