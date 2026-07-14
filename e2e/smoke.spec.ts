import { expect, test } from '@playwright/test'

test('loads start menu and controller setup', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Bee Flyer' })).toBeVisible()
  await page.getByRole('button', { name: 'Controller Setup' }).click()
  await expect(page.getByRole('heading', { name: 'Controller Setup' })).toBeVisible()
  await expect(page.getByText('8BitDo SN30 Pro setup')).toBeVisible()
})

test('starts the game and shows compact HUD', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByLabel('Game HUD')).toBeVisible()
  await expect(page.getByText('Pollen 0/5')).toBeVisible()
  await expect(page.getByLabel('Pollen sense heat map')).toBeVisible()

  const canvasBox = await page.locator('canvas').boundingBox()
  expect(canvasBox?.width).toBeGreaterThan(300)
  expect(canvasBox?.height).toBeGreaterThan(300)

  const screenshot = await page.screenshot({ fullPage: true })
  test.info().attach('full-yard-visual-pass-gameplay.png', {
    body: screenshot,
    contentType: 'image/png',
  })
})

test('opens pause menu from gameplay', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByLabel('Game HUD')).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
})
