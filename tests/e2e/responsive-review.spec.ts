import { expect, test } from "@playwright/test"
import { readFileSync } from "node:fs"
import { detail, ids, image, installFixture, pageOf } from "./fixtures"

test("feed card actions align with different numbers of needs", async ({ page }) => {
  await installFixture(page)
  await page.route("**/api/v1/cases?*", (route) => route.fulfill({ json: pageOf(
    [[], ["FOOD"], ["FOOD", "TRANSPORT", "FOSTER", "ADOPTION"]].map((needs, index) => ({
      ...detail,
      id: `20000000-0000-4000-8000-00000000000${index + 1}`,
      title: `Карточка ${index + 1}`,
      openNeedTypes: needs,
      topNeed: null,
    })),
  ) }))
  await page.goto("/cases")
  const cards = page.locator('a').filter({ has: page.getByRole("heading", { name: /^Карточка / }) })
  await expect(cards).toHaveCount(3)
  for (const width of [1920, 1280, 640, 320]) {
    await page.setViewportSize({ width, height: 900 })
    const boxes = await cards.evaluateAll((elements) => elements.map((card) => {
      const bounds = card.parentElement!.getBoundingClientRect()
      const action = card.lastElementChild!.lastElementChild!.getBoundingClientRect()
      return { top: bounds.top, bottom: bounds.bottom, actionBottom: action.bottom }
    }))
    for (const box of boxes) {
      expect(Math.abs(box.bottom - box.actionBottom - 13)).toBeLessThan(2)
      for (const other of boxes.filter((other) => Math.abs(other.top - box.top) < 1)) {
        expect(Math.abs(other.actionBottom - box.actionBottom)).toBeLessThan(1)
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test("dog banner preserves the full photo and fits mobile and wide screens", async ({ page }) => {
  await installFixture(page)
  await page.route("**/_next/image?**", (route) =>
    route.request().url().includes("cases-banner-dog")
      ? route.fulfill({ contentType: "image/webp", body: readFileSync("public/cases-banner-dog-cutout.webp") })
      : route.fallback(),
  )
  await page.goto("/cases")
  const banner = page.getByRole("region", { name: "Помощь животным" })
  const dog = banner.locator('img[src*="cases-banner-dog"]')
  for (const width of [640, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(dog).toBeVisible()
    await expect(dog).toHaveCSS("object-fit", "contain")
    await expect.poll(() => dog.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    const text = await banner.getByRole("heading").boundingBox()
    const picture = await dog.boundingBox()
    expect(text!.x + text!.width).toBeLessThanOrEqual(picture!.x)
  }
  expect((await banner.boundingBox())!.height).toBeLessThan(400)
  await banner.screenshot({ path: test.info().outputPath("dog-banner-desktop.png") })
  await page.setViewportSize({ width: 320, height: 740 })
  await expect(dog).toBeHidden()
  expect(await banner.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(320)
  await banner.screenshot({ path: test.info().outputPath("dog-banner-mobile.png") })
})

test("profile sections fit phone and desktop and personal navigation remains accessible", async ({
  page,
}) => {
  await installFixture(page)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto("/account")
  const selector = page.getByRole("combobox", { name: "Раздел профиля" })
  await expect(selector).toBeVisible()
  await selector.click()
  await page.getByRole("option", { name: "Личные данные" }).click()
  await expect(page).toHaveURL(/#personal$/)
  await expect(
    page.getByRole("heading", { name: "Личные данные", exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await page.getByRole("button", { name: "Меню профиля" }).click()
  await expect(
    page.getByRole("menuitem", { name: "Мои отклики" }),
  ).toBeVisible()
  await expect(page.getByRole("menuitem", { name: "Избранное" })).toBeVisible()
  await page.keyboard.press("Escape")
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(selector).toBeHidden()
  await expect(
    page
      .getByRole("navigation", { name: "Разделы профиля" })
      .getByRole("link", { name: "Безопасность" }),
  ).toBeVisible()
  await expect(page.locator("main aside")).toHaveCount(0)
  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.screenshot({ path: test.info().outputPath("profile-desktop.png") })
})

test("author edits a draft through the normal form", async ({ page }) => {
  await installFixture(page, { owner: true })
  let title = detail.title
  await page.route("**/api/v1/cases/" + ids.animalCase, async (route) => {
    if (route.request().method() === "PATCH")
      title = route.request().postDataJSON().title
    await route.fulfill({ json: { ...detail, title, status: "DRAFT" } })
  })
  await page.goto("/cases/" + ids.animalCase + "/edit")
  await expect(page.getByLabel("Название", { exact: true })).toHaveValue(
    detail.title,
  )
  await page.getByLabel("Название", { exact: true }).fill("Черновик обновлён")
  await page.getByRole("button", { name: "Сохранить изменения" }).click()
  await expect.poll(() => title).toBe("Черновик обновлён")
})

test("map expands on mobile and returns focus after Escape", async ({
  page,
}) => {
  await installFixture(page)
  await page.route("https://*.tile.openstreetmap.org/**", (route) =>
    route.fulfill({ contentType: "image/png", body: image }),
  )
  await page.goto("/cases?priority=HIGH")
  const expand = page.getByRole("button", { name: "Развернуть карту" })
  await expand.click()
  const dialog = page.getByRole("dialog", { name: "Карта объявлений" })
  await expect(dialog).toHaveCSS("height", "844px")
  await expect(dialog.locator(".leaflet-container")).toBeVisible()
  await dialog.locator(".leaflet-container").focus()
  await page.keyboard.press("ArrowRight")
  await page.screenshot({
    path: test.info().outputPath("map-fullscreen-mobile.png"),
  })
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()
  await expect(page).toHaveURL(/priority=HIGH/)
})

