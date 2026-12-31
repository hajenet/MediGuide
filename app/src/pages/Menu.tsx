// 앱 전체 메뉴. 폰에서는 화면 아래, 넓은 화면에서는 위에 항상 보인다
const PLACES = [
  ['home', '#/', '홈', 'M4 11 12 4l8 7v9h-5v-6H9v6H4z'],
  ['body', '#/body/see', '해부도', 'M12 2.5a2.7 2.7 0 1 1 0 5.4a2.7 2.7 0 1 1 0-5.4M6 11h12M9 11v10.5M15 11v10.5M9 16h6'],
  ['learn', '#/learn', '장기', 'M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 11.5 19 15 12 20z'],
  ['quiz', '#/quiz', '이름표', 'M3 4h9l9 9-8 8-10-9zM7.5 8.5v.01'],
  ['practice', '#/practice', '실습', 'M14 4l6 6M17 7l-8 8-4 1 1-4 8-8M5 19l-2 2M10 8l4 4'],
] as const

function placeOf(page: string, arg?: string) {
  if (!page) return 'home'
  if (page === 'quiz' || arg === 'label') return 'quiz'
  if (['practice', 'iv', 'shot', 'bp'].includes(page)) return 'practice'
  if (page === 'body') return 'body'
  return ['learn', 'heart', 'lungs', 'topic'].includes(page) ? 'learn' : undefined
}
export function Menu({ page, arg }: { page: string; arg?: string }) {
  const now = placeOf(page, arg)
  return <nav className="menu" aria-label="메뉴">{PLACES.map(([id, href, name, d]) => <a key={id} href={href} aria-current={id === now ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{name}</a>)}</nav>
}
