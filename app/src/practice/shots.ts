// 주사 세 가지: 각도, 깊이, 약이 퍼지는 층. 순수 함수.
import { ramp } from '../lib/clock'

export const LAYERS = { skin: 330, dermis: 346, fat: 416, muscle: 610, end: 860 }
export type ShotId = 'id' | 'sc' | 'im'
export type Shot = { id: ShotId; ko: string; en: string; angle: number; depth: number; range: string; volume: string; needle: string; sites: string; why: string }
export const SHOTS: Shot[] = [
  { id: 'id', ko: '피내주사', en: 'Intradermal (ID)', angle: 12, depth: 44, range: '5~15도', volume: '0.1mL 이하', needle: '25~27G', sites: '아래팔 안쪽, 어깨뼈 아래 등', why: '약을 진피에 넣어 천천히 흡수시키고 피부 반응을 봅니다. 제대로 들어가면 작은 물집처럼 부풉니다.' },
  { id: 'sc', ko: '피하주사', en: 'Subcutaneous (SC)', angle: 45, depth: 180, range: '45~90도', volume: '성인 1mL 이하', needle: '25~31G', sites: '위팔 바깥쪽, 배(배꼽 주위는 피함), 넓적다리 앞', why: '혈관이 적은 피하지방에 넣어 천천히 흡수시킵니다. 마른 사람은 45도, 지방이 충분하면 90도로 놓습니다.' },
  { id: 'im', ko: '근육주사', en: 'Intramuscular (IM)', angle: 90, depth: 370, range: '90도', volume: '큰 근육 3mL, 어깨세모근 1mL 이하', needle: '20~25G', sites: '엉덩이 옆쪽(둔부 복면), 넓적다리 가쪽, 어깨세모근', why: '피가 많이 흐르는 근육에 넣어 빠르게 흡수시킵니다. 궁둥신경이 지나는 볼기 뒤쪽은 피합니다.' },
]
export const SHOT_PERIOD = 6
export const layerAt = (y: number) => y < LAYERS.dermis ? 'skin' : y < LAYERS.fat ? 'dermis' : y < LAYERS.muscle ? 'fat' : 'muscle'
export const shotAt = (s: Shot, t: number) => ({ len: s.depth / Math.sin(s.angle * Math.PI / 180) * (ramp(t, 0.4, 2) - ramp(t, 4.2, 5.4)), drug: ramp(t, 2.2, 3.9), y: LAYERS.skin + s.depth })
