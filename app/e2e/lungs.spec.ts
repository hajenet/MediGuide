import { expect, test, type Page } from '@playwright/test'

const scrub = (p: Page) => p.getByRole('slider', { name: '호흡 시간 조절기' })
const time = async (p: Page) => +(await scrub(p).inputValue())
const zoom = (p: Page) => p.getByRole('button', { name: '폐포 확대' })

/** 그림 좌표(800x860)의 한 점을 실제로 누른다 */
const tap = async (p: Page, x: number, y: number) => {
  const at = await p.locator('svg.heart').evaluate((el, [x, y]) => { const m = (el as SVGSVGElement).getScreenCTM()!; return { x: m.a * x + m.e, y: m.d * y + m.f } }, [x, y])
  await p.mouse.click(at.x, at.y)
}

test('L-31 호흡의 순간을 고른다', async ({ page }) => {
  await page.goto('#/lungs/see'); const a = await time(page); await expect.poll(() => time(page)).not.toBe(a)
  for (const [t, name, word] of [['0.76', '들숨', '낮음'], ['1.66', '들숨 끝', '같음'], ['2.3', '날숨', '높음'], ['3.7', '날숨 끝', '같음']]) {
    await scrub(page).fill(t); await expect(page.locator('.controls .now')).toHaveText(name); await expect(page.locator('.facts')).toContainText(`대기압${word === '같음' ? '과' : '보다'} ${word}`)
    await expect(page.getByRole('img', { name: `가슴 단면. ${name} 순간` })).toBeVisible()
  }
  await expect(page.getByRole('button', { name: '재생' })).toBeVisible(); await expect(page.locator('[data-arrow]')).toHaveCount(0)
  await page.locator('.phases').getByRole('button', { name: '가로막과 바깥갈비사이근' }).click(); expect(await time(page)).toBeCloseTo(0.75, 1)
  await expect(page.locator('[data-arrow=air-down]')).toBeVisible(); await expect(page.locator('[data-arrow=diaphragm-down]')).toBeVisible()
})
test('L-32 폐포 확대', async ({ page }) => {
  await page.goto('#/lungs/see'); await zoom(page).click()
  await expect(page.getByRole('img', { name: /폐포와 모세혈관/ })).toBeVisible(); await expect(page.locator('.gas')).toContainText('104'); await expect(zoom(page)).toHaveAttribute('aria-pressed', 'true')
  await zoom(page).click(); await expect(page.getByRole('img', { name: /가슴 단면/ })).toBeVisible()
})
test('L-33 L-34 산소가 되어 따라간다', async ({ page }) => {
  await page.goto('#/lungs/route'); await page.getByRole('button', { name: '멈춤' }).click()
  await tap(page, 640, 330); await expect(page.getByRole('status')).toContainText('바로 갈 수 없습니다'); await expect(page.locator('.trail li')).toHaveCount(1)
  await page.getByText('목록에서 고르기').click()
  for (const name of ['주기관지', '세기관지']) await page.locator('.picks').getByRole('button', { name, exact: true }).click()
  await expect(page.getByRole('img', { name: /폐포와 모세혈관/ })).toBeVisible()
  await tap(page, 400, 400); await expect(page.getByRole('status')).toContainText('폐포에 도착')
  for (const name of ['호흡막', '폐모세혈관', '적혈구']) await page.locator('.picks').getByRole('button', { name, exact: true }).click()
  await expect(page.getByRole('status')).toContainText('헤모글로빈'); await expect(page.locator('.trail li')).toHaveCount(7); await expect(page.getByRole('link', { name: '용어 익히기' })).toBeVisible()
  await page.getByRole('button', { name: '처음부터 다시' }).click(); await expect(page.getByRole('img', { name: /가슴 단면/ })).toBeVisible()
})
test('L-35 용어를 고르면 그림이 따라 바뀐다', async ({ page }) => {
  await page.goto('#/lungs/terms'); await expect(page.locator('.labels .on')).toContainText('가로막')
  await page.getByRole('button', { name: '호흡막', exact: true }).click(); await expect(page.getByRole('img', { name: /폐포와 모세혈관/ })).toBeVisible(); await expect(page.locator('.labels .on')).toContainText('호흡막')
  await page.getByRole('button', { name: '왼폐', exact: true }).click(); await expect(page.getByRole('img', { name: /가슴 단면/ })).toBeVisible(); await expect(page.locator('.term')).toContainText('Left lung')
  await page.getByRole('button', { name: '멈춤' }).click(); await tap(page, 401, 110); await expect(page.locator('.term')).toContainText('Trachea')
})
test('L-36 틀리면 이유와 맞는 그림을 보여 준다', async ({ page }) => {
  await page.goto('#/lungs/check'); const q = page.locator('.question').last()
  await q.getByRole('button', { name: '멈춘다' }).click(); await expect(q.getByRole('status')).toContainText('공기가 남아 있습니다')
  await q.getByRole('button', { name: '그림에서 보기' }).click(); await expect(page.getByRole('img', { name: '폐포와 모세혈관 단면. 날숨 순간' })).toBeVisible(); expect(await time(page)).toBeCloseTo(2.6)
})
test('L-37 첫 화면에서 폐를 이어 배운다', async ({ page }) => {
  await page.goto(''); await page.locator('.topics').getByRole('link', { name: /^폐/ }).click(); await expect(page).toHaveURL(/#\/lungs\/see/)
  await page.getByRole('link', { name: '설명하기' }).click(); await page.getByLabel('내 설명').fill('가로막이 내려간다'); await page.getByRole('link', { name: 'MediGuide' }).click()
  await page.getByRole('link', { name: '폐 이어서 배우기: 설명하기' }).click(); await expect(page.getByLabel('내 설명')).toHaveValue('가로막이 내려간다')
})
