import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { patterns } from "../content/patterns";

/** One readable line per failing node, so a failure names what to fix. */
async function violations(builder: AxeBuilder) {
  const results = await builder.analyze();
  return results.violations.flatMap((violation) =>
    violation.nodes.map(
      (node) =>
        `${violation.id}: ${node.target.join(" ")} — ${node.failureSummary?.split("\n")[1]?.trim() ?? ""}`,
    ),
  );
}

/**
 * Opens a page with motion off, so axe never measures a color part-way through
 * a fade, and waits for embedded pages, whose landmarks count toward the host's.
 */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.addStyleTag({
    content:
      "*, *::before, *::after { animation: none !important; transition: none !important; }",
  });
  for (const frame of await page.locator("iframe").all()) {
    await frame.contentFrame().locator("body > *").first().waitFor();
  }
}

const routes = [
  { path: "/", heading: "AI Interface Patterns" },
  ...patterns.map((pattern) => ({
    path: `/patterns/${pattern.id}`,
    heading: pattern.name,
  })),
];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const route of routes) {
      test(`${route.path} renders with no accessibility violations`, async ({
        page,
      }) => {
        await open(page, route.path);
        await expect(
          page.getByRole("heading", { level: 1, name: route.heading }),
        ).toBeVisible();

        expect(await violations(new AxeBuilder({ page }))).toEqual([]);
      });
    }
  });
}

for (const pattern of patterns) {
  test(`${pattern.id}: every demo state passes axe`, async ({ page }) => {
    await open(page, `/patterns/${pattern.id}`);
    const states = page
      .getByRole("group", { name: "State" })
      .getByRole("button");
    // Read the labels up front: a state that opens a modal makes the switcher inert.
    const labels = await states.allTextContents();
    for (const label of labels) {
      await page
        .getByRole("group", { name: "State" })
        .getByRole("button", { name: label, exact: true })
        .click();
      expect
        .soft(
          await violations(
            // The stage, plus any popover, menu or dialog the state opened.
            new AxeBuilder({ page })
              .include('[data-slot="demo-stage"]')
              .include('[role="dialog"], [role="alertdialog"], [role="menu"]'),
          ),
          `state: ${label}`,
        )
        .toEqual([]);
      // Close whatever the state opened so the next one can be picked.
      await page.keyboard.press("Escape");
    }
  });
}

test("composer: send with Enter, stop with Escape, draft survives", async ({
  page,
}) => {
  await page.goto("/patterns/composer");
  const textarea = page.getByRole("textbox", { name: "Message" });

  await textarea.fill("What's open on Riverside?");
  await textarea.press("Enter");
  await expect(
    page.getByRole("button", { name: "Stop generating" }),
  ).toBeVisible();
  await expect(textarea).toBeFocused();

  await textarea.pressSequentially("next");
  await textarea.press("Escape");
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeVisible();
  await expect(textarea).toHaveValue("next");
});

test("approval prompt: Escape denies and focus lands on the decision", async ({
  page,
}) => {
  await page.goto("/patterns/approval-prompt");
  await page.getByRole("button", { name: "Requested" }).click();
  await expect(page.getByRole("button", { name: "Deny" })).toBeFocused();

  await page.keyboard.press("Escape");
  const decision = page.getByText("Cancel 14 duplicate claims · Denied");
  await expect(decision).toBeVisible();
  await expect(decision).toBeFocused();
});
