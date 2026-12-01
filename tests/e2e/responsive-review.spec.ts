import { expect, test } from "@playwright/test"
import { detail, ids, image, installFixture } from "./fixtures"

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

