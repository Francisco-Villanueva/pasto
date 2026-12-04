import { IMAGE_KEY, MAX_IMAGE_BYTES } from "@/domain/product-images";
import { authorizeApi } from "@/server/auth/dal";
import { devObjects } from "@/server/dev-storage";

/** Reemplazo del bucket en desarrollo sin base real. En cualquier otro caso no existe. */
const enabled = () => process.env.NODE_ENV === "development" && !process.env.DATABASE_URL;

const notFound = () => new Response(null, { status: 404 });

type Context = { params: Promise<{ key: string }> };

export async function GET(_request: Request, { params }: Context) {
  const object = enabled() ? devObjects().get((await params).key) : undefined;
  if (!object) return notFound();
  return new Response(object.body, { headers: { "Content-Type": object.type } });
}

export async function PUT(request: Request, { params }: Context) {
  if (!enabled()) return notFound();
  const auth = await authorizeApi("CATALOG_MANAGE");
  if (!auth.ok) return auth.response;
  const { key } = await params;
  const body = await request.arrayBuffer();
  if (!IMAGE_KEY.test(key) || body.byteLength > MAX_IMAGE_BYTES) {
    return new Response(null, { status: 400 });
  }
  devObjects().set(key, { type: request.headers.get("content-type") ?? "", body });
  return new Response(null, { status: 200 });
}
