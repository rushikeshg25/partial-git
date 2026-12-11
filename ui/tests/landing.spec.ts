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
    for (const width of [320, 375, 540, 541, 768, 800, 801, 1024, 1440]) {
      await page.setViewportSize({ width, height: width === 768 ? 375 : 900 });
      const navigationFits = await page
        .locator(".header-nav")
        .evaluate((nav) => {
          const bounds = nav.getBoundingClientRect();
          return Array.from(nav.querySelectorAll("a")).every((link) => {
            const rect = link.getBoundingClientRect();
            return (
              rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1
            );
          });
        });
      expect(navigationFits, `navigation fits at ${width}px`).toBe(true);
      if (width > 540) {
        const menuOffset = await page.locator(".header-nav").evaluate((nav) => {
          const rect = nav.getBoundingClientRect();
          return Math.abs(rect.x + rect.width / 2 - innerWidth / 2);
        });
        expect(menuOffset, `navigation is centred at ${width}px`).toBeLessThan(
          1,
        );
      }
      const alignment = await page.evaluate(() => {
        const center = (element: Element) => {
          const rect = element.getBoundingClientRect();
          return rect.y + rect.height / 2;
        };
        const toolbars = Array.from(
          document.querySelectorAll(".code-toolbar"),
        ).filter((bar) => bar.getBoundingClientRect().height > 0);
        return toolbars.map((bar) =>
          Math.abs(
            center(bar.querySelector("span")!) -
              center(bar.querySelector("button")!),
          ),
        );
      });
      expect(
        alignment.every((offset) => offset < 1),
        `toolbar labels align with buttons at ${width}px`,
      ).toBe(true);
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

test("command selection does not move surrounding sections", async ({
  page,
}, testInfo) => {
  test.setTimeout(90000);
  await page.goto("/");
  const widths =
    testInfo.project.name === "mobile" ? [320, 375, 768] : [801, 1024, 1440];
  const positions = () =>
    page.evaluate(() => {
      const top = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect().top + scrollY;
      return { features: top("#features"), usage: top("#usage") };
    });
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await page.getByRole("radio", { name: "Folder", exact: true }).click();
    await page.getByRole("radio", { name: "curl", exact: true }).click();
    const before = await positions();
    for (const name of ["File", "Repository", "Folder", "wget", "curl"]) {
      await page.getByRole("radio", { name, exact: true }).click();
      const after = await positions();
      expect(
        Math.abs(after.features - before.features),
        `${name} preserves preview height at ${width}px`,
      ).toBeLessThan(1);
      expect(
        Math.abs(after.usage - before.usage),
        `${name} preserves install height at ${width}px`,
      ).toBeLessThan(1);
    }
  }
});

test("copy feedback keeps button and command dimensions stable", async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const blocks = page.locator(".code-block");
  for (let i = 0; i < (await blocks.count()); i++) {
    const block = blocks.nth(i);
    await block.scrollIntoViewIfNeeded();
    const dimensions = () =>
      block.evaluate((element) => {
        const button = element.querySelector("button")!;
        const pre = element.querySelector("pre")!;
        return {
          buttonWidth: button.offsetWidth,
          buttonHeight: button.offsetHeight,
          commandWidth: pre.offsetWidth,
          commandHeight: pre.offsetHeight,
        };
      });
    const before = await dimensions();
    const button = block.getByRole("button");
    await button.click();
    await expect(button).toHaveAttribute("aria-label", "Command copied");
    expect(await dimensions()).toEqual(before);
  }
});

test("copy errors stay below commands and preserve label alignment", async ({
  page,
}, testInfo) => {
  test.setTimeout(60000);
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
  for (const width of testInfo.project.name === "mobile"
    ? [320, 768]
    : [801, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    const rows = page.locator(".usage-grid article");
    for (let i = 0; i < (await rows.count()); i++) {
      const row = rows.nth(i);
      await row.getByRole("button").click();
      await expect(row.getByRole("status")).toContainText("Select the command");
      const bounds = await row.evaluate((element) => {
        const label = element.querySelector("h3")!.getBoundingClientRect();
        const button = element.querySelector("button")!.getBoundingClientRect();
        const pre = element.querySelector("pre")!.getBoundingClientRect();
        const error = element
          .querySelector('[role="status"]')!
          .getBoundingClientRect();
        return {
          offset: Math.abs(
            label.y + label.height / 2 - button.y - button.height / 2,
          ),
          clear: error.top >= pre.bottom,
        };
      });
      expect(bounds.offset).toBeLessThan(1);
      expect(bounds.clear).toBe(true);
    }
  }
});
