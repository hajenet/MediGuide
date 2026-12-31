// 산소 분자가 지나는 길
import type { Move } from '../lesson/types'
import { josa } from '../lib/josa'
import { lungs, structureOf } from '../lib/topics'

export type View = 'chest' | 'alveolus'
export const ROUTE = ['trachea', 'bronchus', 'bronchiole', 'alveolus', 'respiratory-membrane', 'capillary', 'red-cell'] as const
const ZOOM = ['alveolus', 'respiratory-membrane', 'capillary', 'red-cell']
/** 구조가 보이는 장면. 세기관지는 두 장면에 모두 있다 */
export const viewOf = (id: string): View => ZOOM.includes(id) ? 'alveolus' : 'chest'
export const routeView = (at: number): View => at >= 2 ? 'alveolus' : 'chest'

/** 이름표 번호 순서: 가슴 그림의 왼쪽 줄, 오른쪽 줄, 그다음 폐포 그림 */
export const TAGS = ['trachea', 'bronchus', 'right-lung', 'bronchiole', 'carina', 'pleura', 'left-lung', 'intercostals', 'diaphragm', 'alveolus', 'respiratory-membrane', 'red-cell', 'capillary'] as const

const ARRIVE: Record<string, string> = {
  bronchus: '기관갈림에서 갈라져 주기관지로 들어왔습니다. 가지는 점점 가늘어집니다.',
  bronchiole: '세기관지까지 왔습니다. 그림이 이 끝을 크게 보여 줍니다.',
  alveolus: '폐포에 도착했습니다. 산소의 부분압이 피보다 높아 피 쪽으로 퍼져 나갑니다.',
  'respiratory-membrane': '호흡막을 지납니다. 두께가 약 0.5μm라 쉽게 통과합니다.',
  capillary: '폐모세혈관으로 들어왔습니다. 산소가 적은 피가 흘러오고 있습니다.',
  'red-cell': '적혈구의 헤모글로빈에 붙었습니다. 이제 폐정맥을 지나 왼심방으로 갑니다.',
}
const HINT = ['', '기관에서 갈라진 큰 가지', '연골이 없는 가는 가지', '가지 끝의 공기주머니', '폐포와 혈관이 맞닿은 얇은 막', '폐포를 감싼 가는 혈관', '피 속에서 산소를 나르는 세포']
export function tryMove(at: number, id: string): Move {
  const name = (x: string) => structureOf(lungs, x).ko, next = ROUTE[at + 1], i = (ROUTE as readonly string[]).indexOf(id)
  if (!next) return { ok: false, at, message: '이미 적혈구에 도착했습니다.' }
  if (id === next) return { ok: true, at: at + 1, message: ARRIVE[id] }
  const find = `다음에는 ${josa(HINT[at + 1], '을', '를')} 찾으세요.`
  if (id === 'carina' && at === 0) return { ok: false, at, message: '기관갈림은 좌우로 나뉘는 길목입니다. 갈라진 뒤의 큰 가지를 고르세요.' }
  if (i === at) return { ok: false, at, message: `지금 ${name(id)}에 있습니다. ${find}` }
  if (i >= 0 && i < at) return { ok: false, at, message: `${josa(name(id), '은', '는')} 이미 지나왔습니다. ${find}` }
  return { ok: false, at, message: `${name(ROUTE[at])}에서 ${josa(name(id), '으로', '로')} 바로 갈 수 없습니다. ${find}` }
}
