import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
const scale = (p: Page) => p.locator('.view').evaluate(el => new DOMMatrix(getComputedStyle(el).transform)).then(m => ({ k: m.a, x: m.e, y: m.f }))
async function touch(p: Page, steps: [number, number][][]) {
  const c = await p.context().newCDPSession(p), pts = (s: [number, number][]) => s.map(([x, y], id) => ({ x, y, id }))
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(steps[0]) })
  for (const s of steps.slice(1)) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(s) })
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
test('Z-02 두 손가락으로 키우고 한 손가락으로 옮긴다', async ({ page }) => {
  await page.goto('#/heart/see'); await page.locator('.view').waitFor()
  await touch(page, range(12).map(i => [[195, 200 - i * 6], [195, 220 + i * 6]])); const a = await scale(page); expect(a.k).toBeGreaterThan(2)
  await touch(page, range(12).map(i => [[200 - i * 5, 200 - i * 5]])); const b = await scale(page); expect(b.x).toBeLessThan(a.x - 20); expect(b.y).toBeLessThan(a.y - 20); expect(await page.evaluate(() => scrollY)).toBe(0)
})
test('확대하지 않았으면 그림 위에서도 화면이 스크롤된다', async ({ page }) => { await page.goto('#/heart/see'); await page.locator('.view').waitFor(); await touch(page, range(12).map(i => [[195, 320 - i * 15]])); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50); expect((await scale(page)).k).toBe(1) })
for (const r of ['heart/see', 'lungs/see', 'body/see', 'body/label', 'iv/arm', 'iv/steps', 'iv/try', 'shot/see', 'bp/see']) test(`Z-03 Z-05 ${r} 버튼으로 확대`, async ({ page }) => {
  await page.goto(`#/${r}`); await expect(page.getByRole('button', { name: '축소' })).toBeDisabled(); await page.getByRole('button', { name: '확대', exact: true }).click(); await page.getByRole('button', { name: '확대', exact: true }).click()
  const a = await scale(page); expect(a.k).toBeCloseTo(2.56); await page.keyboard.press('ArrowRight'); expect((await scale(page)).x).toBeCloseTo(a.x - 60)
  await page.getByRole('button', { name: '전체', exact: true }).click(); expect(await scale(page)).toEqual({ k: 1, x: 0, y: 0 })
})
test('Z-04 확대한 채 눌러 고르고, 끌면 고르지 않는다', async ({ page }) => {
  await page.goto('#/body/see'); await page.getByRole('button', { name: '확대', exact: true }).click(); await expect(page.locator('.term')).toContainText('Liver')
  const at = await page.locator('[data-hit=heart]').boundingBox(), x = at!.x + at!.width / 2, y = at!.y + at!.height / 2
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - 30, y - 10, { steps: 5 }); await page.mouse.up(); await expect(page.locator('.term')).toContainText('Liver')
  await page.mouse.click(x - 30, y - 10); await expect(page.locator('.term')).toContainText('Heart')
})
test('Z-06 폰의 글자 크기와 메뉴 높이', async ({ page }) => {
  await page.goto('#/heart/check'); expect(await page.locator('.question .opts button').first().evaluate(e => getComputedStyle(e).fontSize)).toBe('14px'); expect(await page.locator('.question h2').first().evaluate(e => getComputedStyle(e).fontSize)).toBe('18px')
  expect((await page.locator('.menu').boundingBox())!.height).toBeLessThanOrEqual(48)
})
