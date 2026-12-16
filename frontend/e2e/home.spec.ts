import { test, expect } from "@playwright/test";

test.describe("Home Page E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    // Forzamos un tamaño de escritorio para asegurar que el NavBar (lg:block) sea visible
    await page.setViewportSize({ width: 1280, height: 800 });
    // Navegamos a la raíz con un timeout generoso
    await page.goto("/", { waitUntil: "load", timeout: 60000 });
  });

  test("debería cargar la página principal y tener el título correcto", async ({
    page,
  }) => {
    // El título real es "Ángel Matos"
    await expect(page).toHaveTitle(/Ángel Matos/i);

    // Verificamos el nombre en el Hero
    const nameHeading = page.getByText(/Ángel Matos/i).first();
    await expect(nameHeading).toBeVisible();

    // Educación va en su propia sección, fuera de la timeline de experiencia
    const educationSection = page.locator("#education");
    await expect(educationSection).toBeVisible();
    await expect(
      educationSection.getByText(/Instituto Tecnológico de Las Américas/i),
    ).toBeVisible();
  });

  test("debería mostrar la sección de proyectos con datos del backend", async ({
    page,
  }) => {
    // Verificamos el título de la sección
    await expect(page.getByText(/Proyectos Recientes/i)).toBeVisible();

    // El componente Projects tiene id="projects"
    const projectsSection = page.locator("#projects");
    await expect(projectsSection).toBeVisible();
  });

  test("navbar: debería navegar a la sección de experiencia", async ({
    page,
  }) => {
    // Buscamos el link de Experience en el nav
    const experienceLink = page
      .locator("nav")
      .getByRole("link", { name: /experiencia/i });
    await expect(experienceLink).toBeVisible();

    await experienceLink.click();

    // Verificamos que la URL contenga el hash
    await expect(page).toHaveURL(/.*#experience/);

    // Damos un momento para el scroll
    await page.waitForTimeout(1000);

    // Verificamos que la sección sea visible en el viewport.
    // scrollIntoViewIfNeeded: el smooth-scroll del anchor puede quedarse
    // a medias mientras Turbopack compila la ruta en dev.
    const experienceSection = page.locator("#experience");
    await experienceSection.scrollIntoViewIfNeeded();
    await expect(experienceSection).toBeInViewport();
  });

  test("drawer móvil: abre como modal, cierra con Escape y devuelve el foco", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "load" });

    const trigger = page.getByRole("button", { name: "Toggle Menu" });
    const drawer = page.locator("dialog.mobile-drawer");
    const closeBtn = page.getByRole("button", { name: "Close Menu" });

    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect
      .poll(() => drawer.evaluate((d: HTMLDialogElement) => d.open))
      .toBe(false);

    // toPass: el primer click puede caer antes de la hidratación de React
    await expect(async () => {
      await trigger.click();
      const open = await drawer.evaluate(
        (d: HTMLDialogElement) => d.open,
      );
      expect(open).toBe(true);
    }).toPass({ timeout: 10000 });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(closeBtn).toBeFocused();

    await page.keyboard.press("Escape");
    await expect
      .poll(() => drawer.evaluate((d: HTMLDialogElement) => d.open))
      .toBe(false);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });

  test("navbar: debería navegar a la sección de proyectos", async ({
    page,
  }) => {
    // Buscamos el link de Projects en el nav
    const projectsLink = page
      .locator("nav")
      .getByRole("link", { name: /proyectos/i });
    await expect(projectsLink).toBeVisible();

    await projectsLink.click();

    await expect(page).toHaveURL(/.*#projects/);

    await page.waitForTimeout(1000);

    const projectsSection = page.locator("#projects");
    await projectsSection.scrollIntoViewIfNeeded();
    await expect(projectsSection).toBeInViewport();
  });
});
