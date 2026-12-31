import type { Spot, Spots } from '../lesson/Spots'
import { along, closed, line, middle, open, type Pt, type Shapes, VESSELS } from './geometry'

/** 구조마다 가리킬 점, 누를 영역, 이름표 자리 */
export function spots(s: Shapes): Spots {
  const tube = (k: keyof typeof VESSELS, u: number, w: number, label: Spot['label']): Spot => ({ at: along(line(k), u), d: open(line(k)), w, label })
  const room = (ps: Pt[], label: Spot['label']): Spot => ({ at: middle(ps), d: closed(ps), label })
  const valve = (r: readonly Pt[], label: Spot['label']): Spot => ({ at: middle(r), r: 36, label })
  return {
    svc: tube('svc', 0.35, 58, [18, 96, 'start']), ra: room(s.ra, [18, 470, 'start']), tricuspid: valve(s.tricuspid, [18, 560, 'start']), rv: room(s.rv, [18, 660, 'start']),
    ivc: tube('ivc', 0.2, 54, [18, 800, 'start']), 'pulmonary-valve': valve(s.pulmonary, [18, 166, 'start']),
    aorta: tube('aorta', 0.72, 66, [782, 60, 'end']), 'pulmonary-trunk': tube('trunk', 0.5, 62, [782, 168, 'end']), 'pulmonary-veins': { ...tube('pvLower', 0.35, 40, [782, 372, 'end']), d: open(line('pvUpper')) + open(line('pvLower')) },
    la: room(s.la, [782, 278, 'end']), 'aortic-valve': valve(s.aortic, [782, 502, 'end']), mitral: valve(s.mitral, [782, 566, 'end']), chordae: { at: { x: 582, y: s.mitral[0].y + 116 }, r: 30, label: [782, 632, 'end'] },
    lv: room(s.lv, [782, 700, 'end']), septum: { at: { x: 460, y: 612 }, d: open([{ x: 446, y: 530 }, { x: 459, y: 612 }, { x: 482, y: 716 }]), w: 40, label: [782, 806, 'end'] },
  }
}

/** 이름표 번호 순서: 왼쪽 줄 위에서 아래로, 다음에 오른쪽 줄 */
export const TAGS = ['svc', 'pulmonary-valve', 'ra', 'tricuspid', 'rv', 'ivc', 'aorta', 'pulmonary-trunk', 'la', 'pulmonary-veins', 'aortic-valve', 'mitral', 'chordae', 'lv', 'septum'] as const
export const ORDER = ['pulmonary-veins', 'svc', 'ivc', 'ra', 'la', 'rv', 'lv', 'septum', 'aorta', 'pulmonary-trunk', 'chordae', 'tricuspid', 'mitral', 'aortic-valve', 'pulmonary-valve']
