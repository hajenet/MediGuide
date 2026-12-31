import { expect, test, type Page } from '@playwright/test'

const tap = async (p: Page, x: number, y: number) => {
  const at = await p.locator('svg.heart').evaluate((el, [x, y]) => { const m = (el as SVGSVGElement).getScreenCTM()!; return { x: m.a * x + m.e, y: m.d * y + m.f } }, [x, y])
  await p.mouse.click(at.x, at.y)
}
const names = (p: Page) => p.getByRole('group', { name: '이름 고르기' }), tag = (p: Page, id: string) => p.locator(`[data-tag=${id}]`)

test('B-07 장기를 누르면 설명과 이어 배울 곳이 나온다', async ({ page }) => {
  await page.goto('#/body/see'); await tap(page, 320, 440); await expect(page.locator('.term')).toContainText('Lungs')
  await tap(page, 436, 440); await expect(page.locator('.term')).toContainText('Heart'); await page.getByRole('link', { name: '심장 움직임 배우기' }).click(); await expect(page).toHaveURL(/#\/heart\/see/)
})
test('B-08 앞쪽 장기를 걷으면 뒤쪽 장기가 보인다', async ({ page }) => {
  await page.goto('#/body/see'); await expect(tag(page, 'kidney')).toHaveCount(0); await page.getByRole('button', { name: '뒤쪽 장기' }).click()
  await expect(page.getByRole('img', { name: /뒤쪽에 있는 장기/ })).toBeVisible(); await tap(page, 494, 626); await expect(page.locator('.term')).toContainText('Kidney')
  await page.getByRole('group', { name: '장기 목록' }).getByRole('button', { name: '위', exact: true }).click(); await expect(page.getByRole('img', { name: /앞에서 보이는 장기/ })).toBeVisible()
})
test('B-09 첫 화면에서 해부도와 이름표 문제로 간다', async ({ page }) => {
  await page.goto(''); await page.getByRole('link', { name: /인체 해부도/ }).click(); await expect(page).toHaveURL(/#\/body\/see/)
  await page.getByRole('link', { name: '이름표 문제 풀기' }).click(); await expect(page).toHaveURL(/#\/body\/label/)
})
test('T-01 T-02 T-03 T-04 이름을 붙인다', async ({ page }) => {
  await page.goto('#/body/label'); await expect(tag(page, 'brain')).toHaveText('1'); await expect(page.locator('.labels')).not.toContainText('뇌')
  await names(page).getByRole('button', { name: '간', exact: true }).click(); await expect(page.getByRole('status')).toContainText('간이 아닙니다. 힌트'); await expect(tag(page, 'brain')).toHaveText('1')
  await names(page).getByRole('button', { name: '뇌', exact: true }).click(); await expect(tag(page, 'brain')).toHaveText('뇌'); await expect(tag(page, 'trachea')).toHaveClass('on')
  await tag(page, 'stomach').locator('rect').click(); await expect(page.locator('.ask')).toContainText('12번'); await names(page).getByRole('button', { name: '위', exact: true }).click(); await expect(tag(page, 'stomach')).toHaveText('위')
})
test('T-05 자리를 찾는다', async ({ page }) => {
  await page.goto('#/body/label'); await page.getByRole('button', { name: '자리 찾기' }).click()
  const ko = (await page.locator('.ask').textContent())!.split(',')[0], numbers = page.getByRole('group', { name: '번호 고르기' }).getByRole('button')
  await expect(page.locator('.labels .on')).toHaveCount(0)
  for (let i = 0; i < 22; i++) { await numbers.nth(i).click(); const said = (await page.getByRole('status').textContent())!; if (said.startsWith('맞습니다')) { expect(said).toContain(`${ko}(`); return } expect(said).toContain('누른 곳은') }
  throw new Error('맞는 번호가 없다')
})
test('T-06 T-07 폐: 그림이 바뀌고, 틀린 것만 다시 푼다', async ({ page }) => {
  await page.goto('#/lungs/label'); await names(page).getByRole('button', { name: '왼폐', exact: true }).click()
  const order = ['기관', '주기관지', '오른폐', '세기관지', '기관갈림', '가슴막', '왼폐']
  for (const ko of order) await names(page).getByRole('button', { name: ko, exact: true }).click()
  for (let i = 0; i < 6; i++) for (const b of await names(page).getByRole('button').allTextContents()) { await names(page).getByRole('button', { name: b, exact: true }).click(); if ((await page.getByRole('status').textContent())!.startsWith('맞습니다')) break }
  await expect(page.getByRole('img', { name: /폐포와 모세혈관/ })).toBeVisible(); await expect(page.getByRole('heading', { name: '이름표를 모두 채웠습니다' })).toBeVisible()
  await page.getByRole('button', { name: /틀린 \d+개만 다시/ }).click(); await expect(tag(page, 'trachea')).toHaveText('1'); await expect(page.getByRole('img', { name: /가슴 단면/ })).toBeVisible()
})
test('T-08 키보드로 푼다', async ({ page }) => {
  await page.goto('#/heart/label'); await page.getByText('번호로 고르기').focus(); await page.keyboard.press('Enter')
  await page.getByRole('button', { name: '7번', exact: true }).focus(); await page.keyboard.press('Enter'); await expect(page.locator('.ask')).toContainText('7번')
  await names(page).getByRole('button', { name: '대동맥', exact: true }).focus(); await page.keyboard.press('Enter'); await expect(tag(page, 'aorta')).toHaveText('대동맥')
})
