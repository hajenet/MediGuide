import { expect, test, type Page } from '@playwright/test'

const set = (p: Page, id: string, v: number) => p.locator(`#${id}`).fill(String(v)), said = (p: Page) => p.getByRole('status')
test('N-04 지혈대를 묶으면 그림이 바뀌고, 자리를 누르면 판단이 나온다', async ({ page }) => {
  await page.goto('#/iv/arm'); await expect(page.getByRole('img', { name: /정맥이 희미합니다/ })).toBeVisible(); await page.getByRole('button', { name: '지혈대 묶기' }).click()
  await expect(page.getByRole('img', { name: /정맥이 부풀었습니다/ })).toBeVisible(); await page.locator('[data-site=arm-cephalic]').click(); await expect(said(page)).toContainText('먼저 살펴볼 곳')
  await page.locator('[data-site=arm-wrist]').click(); await expect(said(page)).toContainText('피할 곳'); await page.getByRole('button', { name: '손등', exact: true }).click(); await expect(page.locator('[data-site=hand-metacarpal]')).toBeVisible()
})
test('N-03 팔 다음에 발로 이어지고, 발은 마지막 선택이라고 알린다', async ({ page }) => {
  await page.goto('#/iv/arm'); await page.getByRole('link', { name: '팔에서 못 찾았다면: 발' }).click(); await expect(page).toHaveURL(/#\/iv\/foot/); await expect(page.locator('.panel')).toContainText('마지막 선택')
  await page.locator('[data-site=foot-saphenous]').click(); await expect(said(page)).toContainText('팔에서 찾지 못했을 때만')
})
test('N-05 N-06 N-07 직접 찔러 본다', async ({ page }) => {
  await page.goto('#/iv/try'); const push = page.getByRole('button', { name: '카테터 밀기' })
  await set(page, 'angle', 20); await set(page, 'depth', 200); await expect(said(page)).toContainText('미끄러졌습니다')
  await page.getByRole('button', { name: '피부 당기기' }).click(); await expect(said(page)).toContainText('피가 비칩니다'); await push.click(); await expect(said(page)).toContainText('걸립니다')
  await set(page, 'angle', 45); await set(page, 'depth', 300); await expect(said(page)).toContainText('뒤쪽 벽까지 뚫었습니다')
  await set(page, 'angle', 15); await expect(said(page)).toContainText('카테터 끝까지'); await push.click(); await expect(said(page)).toContainText('성공했습니다')
})
test('N-08 순서를 누르면 그 순간의 그림이 나온다', async ({ page }) => {
  await page.goto('#/iv/steps'); await page.getByRole('button', { name: /^피 비침 확인/ }).click(); await expect(page.getByRole('img', { name: /피가 비칩니다/ })).toBeVisible()
  await page.getByRole('button', { name: /^연결하고 고정하기/ }).click(); await expect(page.getByRole('img', { name: /카테터가 정맥 안에/ })).toBeVisible()
})
test('N-09 주사를 고르면 각도가 바뀐다', async ({ page }) => { await page.goto('#/shot/see'); await page.getByRole('button', { name: '근육주사' }).click(); await expect(page.getByRole('img', { name: /근육주사, 90도/ })).toBeVisible(); await expect(page.locator('.defs')).toContainText('어깨세모근') })
test('N-10 혈압 재기', async ({ page }) => {
  await page.goto('#/bp/see'); const s = page.getByRole('slider', { name: '혈압 재기 조절기' }); await s.fill('6'); await expect(page.locator('.facts')).toContainText('막힘'); await expect(page.locator('.facts')).toContainText('없음')
  await s.fill('34'); await expect(page.locator('.controls .now')).toHaveText('소리가 사라짐'); await expect(page.locator('.facts')).toContainText('열림')
})
test('N-11 실습 화면과 검수 안내', async ({ page }) => { await page.goto('#/practice'); await expect(page.locator('.tiles a')).toHaveCount(3); await expect(page.locator('main')).toContainText('검수를 받기 전'); await page.getByRole('link', { name: /정맥주사/ }).click(); await expect(page).toHaveURL(/#\/iv\/arm/) })
test('확인 문제에서 틀리면 그림으로 돌아간다', async ({ page }) => { await page.goto('#/iv/check'); const q = page.locator('.question').nth(1); await q.getByRole('button', { name: /없어서/ }).click(); await q.getByRole('button', { name: '그림에서 보기' }).click(); await expect(page.getByRole('img', { name: /왼발 등/ })).toBeVisible() })
