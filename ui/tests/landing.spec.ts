import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("renders the complete page with glass and no runtime errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Files, without",
  );
  for (const id of ["features", "install", "usage", "how-it-works"]) {
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await expect(page.locator("canvas").first()).toBeAttached();
  await expect(page.locator("[data-glass-ready]").first()).toBeAttached();
  expect(errors).toEqual([]);
});

test("example choices update the command and selected files", async ({
  page,
}) => {
  await page.goto("/");
  const examples = page.getByRole("radiogroup", { name: "Download example" });
  const preview = page.locator(".explorer");
  await examples.getByRole("radio", { name: "File", exact: true }).click();
  await expect(preview.locator("pre")).toHaveText(
    "pgit https://github.com/facebook/react/blob/main/package.json",
  );
  await expect(preview.locator(".file-tree .selected")).toHaveText(
    "package.json",
  );
  await examples
    .getByRole("radio", { name: "Repository", exact: true })
    .click();
  await expect(preview.locator("pre")).toHaveText(
    "pgit https://github.com/facebook/react",
  );
  await expect(preview.locator(".file-tree .selected")).toHaveCount(6);
  await examples.getByRole("radio", { name: "Folder", exact: true }).click();
  await expect(preview.locator("pre")).toHaveText(
    "pgit https://github.com/facebook/react/tree/main/packages/react/src",
  );
});

test("keyboard moves the glass selection and skip link reaches content", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to main content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  const fileType = page.getByRole("radio", { name: "Folder", exact: true });
  await fileType.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".explorer pre")).toContainText(
    "/blob/main/package.json",
  );
});

test("copy uses the selected command and reports success", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const preview = page.locator(".explorer");
  await page.getByRole("radio", { name: "File", exact: true }).click();
  await preview
    .getByRole("button", { name: "Copy command", exact: true })
    .click();
  await expect(preview.getByRole("status")).toHaveText(
    "Command copied to clipboard.",
  );
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "pgit https://github.com/facebook/react/blob/main/package.json",
  );
  await page.getByRole("radio", { name: "Repository", exact: true }).click();
  await expect(
    preview.getByRole("button", { name: "Copy command", exact: true }),
  ).toBeVisible();
  await preview
    .getByRole("button", { name: "Copy command", exact: true })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "pgit https://github.com/facebook/react",
  );
});

test("clipboard denial gives a visible recovery message", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error("Clipboard permission denied");
        },
      },
    });
  });
  await page.goto("/");
  const preview = page.locator(".explorer");
  await preview
    .getByRole("button", { name: "Copy command", exact: true })
    .click();
  await expect(preview.getByRole("status")).toHaveText(
    "Could not copy. Select the command and copy it manually.",
  );
  await expect(preview.locator("pre")).toBeVisible();
});

test("installation switches between curl and wget and copies the exact command", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#install");
  const install = page.locator("#install");
  await expect(install.locator("pre")).toContainText("curl -fsSL");
  await install.getByRole("radio", { name: "wget", exact: true }).click();
  const command =
    "wget -qO- https://raw.githubusercontent.com/rushikeshg25/partial-git/main/scripts/install.sh | bash";
  await expect(install.locator("pre")).toHaveText(command);
  await install
    .getByRole("button", { name: "Copy command", exact: true })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    command,
  );
  await expect(
    install.getByRole("link", { name: "Browse releases" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/rushikeshg25/partial-git/releases",
  );
});

test("all section navigation resolves and source links retain the right repository", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.locator("header").getByRole("link", { name: "GitHub", exact: true }),
  ).toHaveAttribute("href", "https://github.com/rushikeshg25/partial-git");
  const nav = page.getByRole("navigation", {
    name: "Main navigation",
    exact: true,
  });
  for (const [label, hash] of [
    ["Features", "features"],
    ["Usage", "usage"],
    ["How it works", "how-it-works"],
  ]) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${hash}$`));
  }
  await page.getByRole("link", { name: "Get pgit", exact: true }).click();
  await expect(page).toHaveURL(/#install$/);
  await expect(
    page.getByRole("link", { name: "View source", exact: true }),
  ).toHaveAttribute("href", "https://github.com/rushikeshg25/partial-git");
});

test("reflows at narrow, tablet, desktop and landscape widths", async ({
  page,
}) => {
  await page.goto("/");
  for (const font of ["inherit", "Arial, sans-serif"]) {
    await page.locator(".explorer-controls").evaluate((panel, family) => {
      (panel as HTMLElement).style.fontFamily = family;
    }, font);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width === 768 ? 375 : 900 });
      if (width <= 800) {
        const commandsClear = await page
          .locator(".usage-grid article")
          .evaluateAll((rows) =>
            rows.every((row) => {
              const button = row
                .querySelector("button")!
                .getBoundingClientRect();
              const command = row.querySelector("pre")!.getBoundingClientRect();
              return (
                button.bottom <= command.top &&
                button.right <= row.getBoundingClientRect().right
              );
            }),
          );
        expect(
          commandsClear,
          `copy controls leave commands unobstructed at ${width}px`,
        ).toBe(true);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `no page overflow at ${width}px`,
      ).toBe(true);
      await expect(
        page.getByRole("radio", { name: "Repository", exact: true }),
      ).toBeVisible();
      const bounds = await page
        .locator(".explorer-controls")
        .evaluate((panel) => {
          const group = panel.querySelector('[role="radiogroup"]')!;
          const panelRect = panel.getBoundingClientRect();
          const groupRect = group.getBoundingClientRect();
          const style = getComputedStyle(panel);
          return {
            left: groupRect.left,
            right: groupRect.right,
            innerLeft: panelRect.left + parseFloat(style.paddingLeft),
            innerRight: panelRect.right - parseFloat(style.paddingRight),
          };
        });
      expect(
        bounds.left,
        `selector left edge at ${width}px`,
      ).toBeGreaterThanOrEqual(bounds.innerLeft - 1);
      expect(
        bounds.right,
        `selector right edge at ${width}px`,
      ).toBeLessThanOrEqual(bounds.innerRight + 1);
    }
  }
});

test("reduced motion and the built-in WebGL fallback keep controls usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type === "webgl2") return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/");
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe("auto");
  await page.getByRole("radio", { name: "File", exact: true }).click();
  await expect(page.locator(".explorer pre")).toContainText(
    "/blob/main/package.json",
  );
  await page.getByRole("link", { name: "Get pgit", exact: true }).click();
  await expect(page).toHaveURL(/#install$/);
});

test("passes automated WCAG accessibility checks", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
