import { expect, test } from "@playwright/test";

/** Contra `npm run dev:local`: las fotos van al almacenamiento en memoria. */
test("la foto que carga administración se ve en el armado del pack", async ({ page }, info) => {
  // Los dos proyectos comparten servidor y base: con uno alcanza para no pisarse.
  test.skip(info.project.name !== "desktop");

  await page.goto("/admin/login?next=%2Fadmin%2Fcatalogo");
  await page.getByLabel("Email").fill("admin@pasto.test");
  await page.getByLabel("Contraseña").fill("admin-dev-1234");
  await page.getByRole("button", { name: "Ingresar" }).click();

  const edit = page.getByRole("button", { name: /^Editar / }).first();
  const dish = (await edit.getAttribute("aria-label"))!.replace("Editar ", "");
  await edit.click();
  await page.locator('input[type="file"]').setInputFiles("public/imagery/pasto-bowl.jpg");
  await expect(page.getByText("Sin guardar", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Guardar", exact: true }).click();
  await expect(page.getByText("Plato guardado")).toBeVisible();

  await page.goto("/meal-prep");
  const photo = page.getByRole("img", { name: dish, exact: true });
  // El plato puede estar en la otra categoría del selector.
  if (!(await photo.isVisible())) await page.getByRole("radio", { name: "Proteicos" }).click();
  await expect(photo).toBeVisible();
  await expect
    .poll(() => photo.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
});
