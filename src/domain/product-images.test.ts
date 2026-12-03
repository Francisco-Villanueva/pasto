import { describe, expect, it } from "vitest";
import {
  fitWithin,
  IMAGE_KEY,
  imageKey,
  MAX_IMAGE_BYTES,
  MAX_PRODUCT_IMAGES,
  pickImageFiles,
} from "./product-images";

const photo = (name: string, type = "image/jpeg", size = 1000) => ({ name, type, size });

describe("pickImageFiles", () => {
  it("acepta JPG, PNG y WebP", () => {
    const files = [photo("a.jpg"), photo("b.png", "image/png"), photo("c.webp", "image/webp")];
    expect(pickImageFiles(files, 0)).toEqual({ accepted: files, message: null });
  });

  it("rechaza otros formatos y conserva los válidos", () => {
    const r = pickImageFiles([photo("a.pdf", "application/pdf"), photo("b.jpg")], 0);
    expect(r.accepted.map((f) => f.name)).toEqual(["b.jpg"]);
    expect(r.message).toContain("a.pdf");
  });

  it("rechaza fotos de más de 5 MB", () => {
    const r = pickImageFiles([photo("grande.jpg", "image/jpeg", MAX_IMAGE_BYTES + 1)], 0);
    expect(r.accepted).toEqual([]);
    expect(r.message).toContain("5 MB");
  });

  it("respeta el máximo contando las fotos que ya están", () => {
    const r = pickImageFiles([photo("a.jpg"), photo("b.jpg")], MAX_PRODUCT_IMAGES - 1);
    expect(r.accepted.map((f) => f.name)).toEqual(["a.jpg"]);
    expect(r.message).toContain(String(MAX_PRODUCT_IMAGES));
  });
});

describe("claves y medidas", () => {
  it("genera claves que el servidor acepta y rechaza rutas", () => {
    expect(IMAGE_KEY.test(imageKey("0f8fad5b-d9cb-469f-a165-70867728950e", "image/webp"))).toBe(
      true,
    );
    expect(IMAGE_KEY.test("../secreto.webp")).toBe(false);
  });

  it("reduce al lado mayor sin agrandar", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});
