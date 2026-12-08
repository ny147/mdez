import { expect, test, type Locator, type Page } from "@playwright/test";

const mindmap = `mindmap
  root((ระบบเตือนภาคพื้น))
    หน้า 145–147 Safety nets ใช้ข้อมูลติดตามแจ้ง ATCO
    หน้า 148 STCA เครื่องบินเข้าใกล้กัน
    หน้า 149 MSAW เสี่ยงบินต่ำเหนือภูมิประเทศ
    หน้า 150 APW เข้าใกล้เขตเฝ้าระวัง
    หน้า 151 APM เบี่ยงจากแนวร่อนที่เฝ้าระวัง`;

const markdown = `# Mermaid examples\n\n\`\`\`mermaid\n${mindmap}\n\n\`\`\``;

async function diagramImage(preview: Locator, label = "Mermaid diagram") {
  const image = preview.getByRole("img", { name: label, exact: true });
  await expect(image).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  return image;
}

async function replaceEditorText(page: Page, editor: Locator, text: string) {
  await editor.press("ControlOrMeta+a");
  await page.keyboard.insertText(text);
}

test("renders a Thai mind map in Read and updates diagrams in Split", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Import Markdown", exact: true }).last().click();
  await page.getByLabel("Paste Markdown").fill(markdown);
  await page.getByRole("button", { name: "Import pasted text", exact: true }).click();

  const mobile = (page.viewportSize()?.width ?? 1280) <= 767;
  const navigation = page.locator(mobile ? ".mobile-mode-nav" : ".workspace-mode-nav");
  await navigation.getByRole("tab", { name: "Read", exact: true }).click();
  const preview = page.locator(".markdown-preview");
  const image = await diagramImage(preview);
  const svg = await image.evaluate(async (element: HTMLImageElement) => (await fetch(element.src)).text());
  expect(svg).toContain("ระบบเตือนภาคพื้น");
  expect(svg).toContain("หน้า 151 APM เบี่ยงจากแนวร่อนที่เฝ้าระวัง");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth)
  );
  const diagramViewport = preview.getByRole("group", { name: "Diagram preview" });
  const overflow = await diagramViewport.evaluate((element) => element.scrollWidth - element.clientWidth);
  if (mobile) expect(overflow).toBeGreaterThan(0);
  else expect(overflow).toBe(0);
  await preview.getByText("Diagram source", { exact: true }).click();
  await expect(preview.locator("pre")).toBeVisible();
  expect(await preview.locator("pre").textContent()).toBe(`${mindmap}\n\n`);

  await navigation.getByRole("tab", { name: "Split", exact: true }).click();
  const split = page.locator(".split-workspace");
  const editor = split.getByRole("textbox", { name: "Markdown editor" });
  const editTab = split.getByRole("tab", { name: "Edit", exact: true });
  const previewTab = split.getByRole("tab", { name: "Preview", exact: true });
  if (mobile) await editTab.click();
  await replaceEditorText(page, editor, "```mermaid\nflowchart LR\nA[Broken\n```\n\nStill readable.");
  if (mobile) await previewTab.click();
  await expect(preview.getByText("Could not render Mermaid diagram.")).toBeVisible();
  await expect(preview.locator("pre")).toHaveText("flowchart LR\nA[Broken\n");
  await expect(preview.getByText("Still readable.")).toBeVisible();
  await expect(preview.getByRole("img")).toHaveCount(0);

  if (mobile) await editTab.click();
  await replaceEditorText(page, editor, "```mermaid\nflowchart LR\naccTitle: Updated flowchart\nA[Start] --> B[Done]\n```");
  if (mobile) await previewTab.click();
  await diagramImage(preview, "Updated flowchart");
  await expect(preview.getByText("Could not render Mermaid diagram.")).toHaveCount(0);
});

test("renders multiple diagrams in Quick Share and follows the viewer theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.route("**/api/quick-shares/mermaid-example", (route) => route.fulfill({
    json: {
      publicId: "mermaid-example",
      title: "Shared diagrams",
      markdown: `${markdown}\n\n\`\`\`mermaid\nsequenceDiagram\naccTitle: Shared sequence\nAlice->>Bob: Hello\n\`\`\``,
      createdAt: "2026-12-01T00:00:00.000Z",
      expiresAt: null
    }
  }));
  await page.goto("/share/mermaid-example");
  const preview = page.locator(".markdown-preview");
  const image = await diagramImage(preview);
  await diagramImage(preview, "Shared sequence");
  const lightSource = await image.getAttribute("src");

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await diagramImage(preview);
  expect(await image.getAttribute("src")).not.toBe(lightSource);
  await diagramImage(preview, "Shared sequence");
});
