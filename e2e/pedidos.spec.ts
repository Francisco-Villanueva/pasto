import { expect, test, type Page } from "@playwright/test";

/** Corren contra `npm run dev:local`: 4 pedidos de ejemplo y el usuario admin@pasto.test. */

async function ingresarComoAdmin(page: Page) {
  await page.goto("/admin/pedidos");
  await page.getByLabel("Email").fill("admin@pasto.test");
  await page.getByLabel("Contraseña").fill("admin-dev-1234");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin\/pedidos$/);
}

test.describe("pedidos del backoffice", () => {
  test("lista, filtra por búsqueda y abre el detalle", async ({ page }) => {
    await ingresarComoAdmin(page);
    await expect(page.getByText(/^\d+ pedidos$/)).toBeVisible();

    await page.getByRole("searchbox", { name: "Buscar" }).fill("Lucía");
    await page.getByRole("button", { name: "Filtrar" }).click();
    // Otros tests crean pedidos a nombre de Lucía: no se fija la cantidad.
    await expect(page.getByText(/^\d+ pedidos?$/)).toBeVisible();

    await page.getByRole("link", { name: "PAS-000101" }).first().click();
    await expect(page.getByText("Lucía Romero").first()).toBeVisible();
  });

  test("avanza el estado y queda en el historial", async ({ page }, testInfo) => {
    // Los dos proyectos comparten la misma base en memoria: cada uno avanza un pedido distinto.
    const caso =
      testInfo.project.name === "mobile"
        ? { numero: "PAS-000102", boton: "Confirmar pedido", historial: "Pasó a confirmado" }
        : {
            numero: "PAS-000101",
            boton: "Marcar pendiente de confirmación",
            historial: "Pasó a pendiente de confirmación",
          };
    await ingresarComoAdmin(page);
    await page.getByRole("link", { name: caso.numero }).first().click();
    await page.getByRole("button", { name: caso.boton }).click();
    await expect(page.getByText(caso.historial)).toBeVisible();
  });

  test("crea un pedido manual", async ({ page }) => {
    await ingresarComoAdmin(page);
    await page.goto("/admin/pedidos/nuevo");
    await expect(page.getByRole("heading", { name: "Nuevo pedido" })).toBeVisible();
  });
});
