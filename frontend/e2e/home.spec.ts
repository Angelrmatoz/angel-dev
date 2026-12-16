import { test, expect } from "@playwright/test";

test.describe("Home Page E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "load", timeout: 60000 });
  });

  test("debería cargar la página principal y tener el título correcto", async ({
    page,
  }) => {
    await expect(page).toHaveTitle(/Ángel Matos/i);

    const nameHeading = page.getByText(/Ángel Matos/i).first();
    await expect(nameHeading).toBeVisible();

    // Educación va en su propia sección, fuera de la experiencia
    const educationSection = page.locator("#education");
    await expect(educationSection).toBeVisible();
    await expect(
      educationSection.getByText(/Instituto Tecnológico de Las Américas/i),
    ).toBeVisible();
  });

  test("hero: CTA de CV visible y enlace a GitHub etiquetado", async ({
    page,
  }) => {
    const cvLink = page.getByRole("link", { name: /Descargar CV/i });
    await expect(cvLink).toBeVisible();
    await expect(cvLink).toHaveAttribute("href", /\/resume\/.+\.pdf$/);

    const githubLink = page.getByRole("link", {
      name: /GitHub de Ángel Matos/i,
    });
    await expect(githubLink).toBeVisible();
    await expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/Angelrmatoz",
    );

    // El seguidor de cursor aparece al mover el mouse
    await page.mouse.move(320, 280);
    await expect
      .poll(() =>
        page
          .locator("[data-cursor-follower]")
          .evaluate((el) => el.style.opacity),
      )
      .toBe("1");
  });

  test("debería mostrar la sección de proyectos con datos del backend", async ({
    page,
  }) => {
    await expect(page.getByText(/Proyectos en GitHub/i)).toBeVisible();

    const projectsSection = page.locator("#projects");
    await expect(projectsSection).toBeVisible();
  });
});
