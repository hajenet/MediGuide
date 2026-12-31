import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const SCREENS = ['', 'practice', 'iv/arm', 'iv/foot', 'iv/steps', 'iv/try', 'iv/check', 'shot/see', 'bp/see', 'learn', 'quiz', 'body/see', 'body/label', 'heart/see', 'heart/route', 'heart/terms', 'heart/label', 'heart/explain', 'heart/check', 'lungs/see', 'lungs/route', 'lungs/terms', 'lungs/label', 'lungs/explain', 'lungs/check', 'topic/liver', 'topic/arm-iv', 'sources', 'nothing']
const scrub = (p: Page) => p.getByRole('slider', { name: '심전도 시간 조절기' })
const time = async (p: Page) => +(await scrub(p).inputValue())

test('V-01 멈춤과 재생', async ({ page }) => {
  await page.goto('#/heart/see')
  const a = await time(page); await expect.poll(() => time(page)).not.toBe(a)
  await page.getByRole('button', { name: '멈춤' }).click()
  const b = await time(page); await page.waitForTimeout(300); expect(await time(page)).toBe(b)
  await page.getByRole('button', { name: '재생' }).click(); await expect.poll(() => time(page)).not.toBe(b)
})
test('V-02 심전도로 순간을 고른다', async ({ page }) => {
  await page.goto('#/heart/see'); await scrub(page).fill('0.3')
  await expect(page.getByRole('button', { name: '재생' })).toBeVisible()
  await expect(scrub(page)).toHaveAttribute('aria-valuetext', '심실 박출')
  await expect(page.getByRole('img', { name: /심실 박출/ })).toBeVisible()
  await expect(page.locator('.facts')).toContainText('반달판막열림')
  await scrub(page).press('ArrowRight'); expect(await time(page)).toBeCloseTo(0.305)
})
test('V-03 단계 이름으로 이동', async ({ page }) => {
  await page.goto('#/heart/see')
  for (const [name, t] of [['심방 수축', 0.05], ['등용적 이완', 0.405], ['심실 채움', 0.62]] as const) {
    await page.locator('.phases').getByRole('button', { name }).click(); expect(await time(page)).toBeCloseTo(t, 1)
    await expect(page.locator('.controls .now')).toHaveText(name)
  }
})
test('V-04 속도 바꾸기', async ({ page }) => {
  await page.goto('#/heart/see'); await page.getByRole('button', { name: '속도 1/8' }).click()
  await expect(page.getByRole('button', { name: '속도 1/8' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: '속도 1/4' })).toHaveAttribute('aria-pressed', 'false')
})
test('V-05 움직임 줄이기 설정이면 멈춘 채 시작', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('#/heart/see')
  await expect(page.getByRole('button', { name: '재생' })).toBeVisible()
  const a = await time(page); await page.waitForTimeout(300); expect(await time(page)).toBe(a)
})

const PATH = ['오른심방', '삼첨판', '오른심실', '폐동맥판', '폐동맥간', '폐정맥', '왼심방', '승모판', '왼심실', '대동맥판', '대동맥']
test('R-01 R-04 목록으로 끝까지 따라간다', async ({ page }) => {
  await page.goto('#/heart/route'); await page.getByText('목록에서 고르기').click()
  for (const name of PATH) {
    await page.locator('.picks').getByRole('button', { name, exact: true }).click()
    if (name === '폐정맥') await expect(page.getByRole('status')).toContainText('산소를 받고')
  }
  await expect(page.getByRole('status')).toContainText('온몸으로'); await expect(page.locator('.trail li')).toHaveCount(12)
})
test('R-01 그림을 눌러 따라가고 R-02 되돌아갈 수 없다', async ({ page }) => {
  await page.goto('#/heart/route'); await page.getByRole('button', { name: '멈춤' }).click()
  await page.locator('[data-hit=ra]').click(); await expect(page.locator('.trail li')).toHaveCount(2)
  await page.locator('[data-hit=tricuspid]').click(); await page.locator('[data-hit=rv]').click(); await expect(page.locator('.trail li')).toHaveCount(4)
  await page.locator('[data-hit=ra]').click(); await expect(page.getByRole('status')).toContainText('되돌아갈 수 없습니다'); await expect(page.locator('.trail li')).toHaveCount(4)
})
test('T-01 그림과 목록이 함께 바뀐다', async ({ page }) => {
  await page.goto('#/heart/terms'); await page.getByRole('button', { name: '멈춤' }).click()
  await page.locator('[data-hit=lv]').click()
  await expect(page.getByRole('button', { name: '왼심실', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.term')).toContainText('Left ventricle')
  await page.getByRole('button', { name: '대동맥판', exact: true }).click()
  await expect(page.locator('.term')).toContainText('Aortic valve'); await expect(page.locator('.labels .on')).toContainText('대동맥판')
})
test('X-01 X-02 설명이 남고 모범 설명은 접혀 있다', async ({ page }) => {
  await page.goto('#/heart/explain'); await page.getByLabel('내 설명').fill('위대정맥에서 오른심방으로')
  await page.reload(); await expect(page.getByLabel('내 설명')).toHaveValue('위대정맥에서 오른심방으로')
  const model = page.getByText('이렇게 설명할 수도 있습니다'); await expect(model).toBeHidden()
  await page.getByText('핵심 항목과 비교하기').click(); await expect(model).toBeVisible(); await expect(page.getByRole('checkbox')).toHaveCount(4)
})
test('Q-01 틀리면 이유와 그림의 순간을 보여 준다', async ({ page }) => {
  await page.goto('#/heart/check'); const q = page.locator('.question').first()
  await expect(q.getByRole('button', { name: '그림에서 보기' })).toHaveCount(0)
  await q.getByRole('button', { name: '늘어난다' }).click(); await expect(q.getByRole('status')).toContainText('등용적 수축')
  await q.getByRole('button', { name: '그림에서 보기' }).click(); expect(await time(page)).toBeCloseTo(0.125, 2)
  await expect(page.locator('.controls .now')).toHaveText('등용적 수축')
})
test('S-01 폰 첫 화면에서 갈 곳이 스크롤 없이 다 보인다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('')
  const menuTop = (await page.locator('.menu').boundingBox())!.y, tiles = page.locator('.tiles a'); await expect(tiles).toHaveCount(6)
  for (const name of ['인체해부도', '이름표 문제', '심장', '폐', '정맥주사', '혈압 재기']) { const box = (await tiles.filter({ has: page.locator('b', { hasText: new RegExp(`^${name}$`) }) }).boundingBox())!; expect(box.y + box.height, name).toBeLessThanOrEqual(menuTop) }
  await tiles.filter({ has: page.locator('b', { hasText: /^심장$/ }) }).click(); await expect(page).toHaveURL(/#\/heart\/see/)
  await page.getByRole('link', { name: '용어' }).click(); await page.getByRole('link', { name: '홈', exact: true }).click()
  await expect(page.getByRole('link', { name: '심장 이어서 배우기: 용어' })).toBeVisible()
})
for (const width of [390, 1280]) test(`S-04 어디서나 메뉴가 보인다 ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 }); const menu = page.getByRole('navigation', { name: '메뉴' })
  for (const [route, now] of [['', '홈'], ['body/see', '해부도'], ['learn', '장기'], ['heart/see', '장기'], ['lungs/check', '장기'], ['topic/liver', '장기'], ['quiz', '이름표'], ['body/label', '이름표'], ['heart/label', '이름표'], ['practice', '실습'], ['iv/try', '실습'], ['bp/see', '실습'], ['sources', '']]) {
    await page.goto(`#/${route}`); await page.locator('h1').waitFor(); await page.evaluate(() => scrollTo(0, 400))
    await expect(menu.getByRole('link')).toHaveText(['홈', '해부도', '장기', '이름표', '실습']); for (const l of await menu.getByRole('link').all()) await expect(l).toBeInViewport({ ratio: 1 })
    await expect(menu.locator('[aria-current]')).toHaveText(now ? [now] : [])
  }
})
test('S-05 장기 배우기에 9개 주제가 있다', async ({ page }) => { await page.goto('#/learn'); await expect(page.locator('.tiles a')).toHaveCount(2); await expect(page.locator('.topics a')).toHaveCount(7) })
test('S-06 이름표 문제를 고른다', async ({ page }) => {
  await page.goto(''); await page.getByRole('navigation', { name: '메뉴' }).getByRole('link', { name: '이름표' }).click(); await expect(page.locator('.tiles a')).toHaveCount(3)
  await page.locator('.tiles a').filter({ hasText: '폐' }).click(); await expect(page).toHaveURL(/#\/lungs\/label/)
})
test('S-07 배우는 중인 장기와 다른 장기로 가는 길', async ({ page }) => {
  await page.goto('#/heart/see'); await expect(page.locator('.where')).toContainText('심장'); await page.getByRole('link', { name: '다른 장기 배우기' }).click(); await expect(page).toHaveURL(/#\/learn/)
})
test('S-02 준비 중인 주제는 상태와 자료를 보여 준다', async ({ page }) => {
  await page.goto('#/learn'); await page.getByRole('link', { name: /간소엽/ }).click()
  await expect(page.locator('.notice')).toContainText('제작 중')
  expect(await page.locator('.defs dt').count()).toBeGreaterThan(6)
})
test('S-03 출처와 검수 상태', async ({ page }) => {
  await page.goto('#/sources'); await expect(page.locator('.page section')).toHaveCount(13)
  await expect(page.getByText('단순화한 점')).toHaveCount(13); await expect(page.locator('main')).toContainText('전문가 검수를 받지 않았습니다')
})

for (const s of SCREENS) {
  test(`A-01 A-03 ${s || '첫 화면'} 가로 스크롤과 콘솔 오류`, async ({ page }) => {
    const errors: string[] = []; page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', e => errors.push(e.message))
    await page.setViewportSize({ width: 390, height: 844 }); await page.goto(`#/${s}`); await page.locator('h1').waitFor()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); expect(errors).toEqual([])
  })
  test(`A-02 ${s || '첫 화면'} 접근성`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(`#/${s}`); await page.locator('h1').waitFor()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter(v => ['serious', 'critical'].includes(v.impact!)).map(v => `${v.id} ${v.nodes[0].target}`)).toEqual([])
  })
}
test('A-04 없는 주소', async ({ page }) => { await page.goto('#/nothing'); await page.getByRole('link', { name: '홈으로 가기' }).click(); await expect(page.getByRole('heading', { name: '무엇을 배울까요?' })).toBeVisible() })
test('A-05 저장소를 쓸 수 없어도 동작', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('막힘') } }))
  await page.goto('#/heart/explain'); await page.getByLabel('내 설명').fill('글'); await expect(page.getByText('저장할 수 없습니다')).toBeVisible()
})
