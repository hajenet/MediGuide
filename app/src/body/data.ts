import type { Structure, Topic } from '../lib/topics'
import raw from '../../resources/atlas/body.json'

export type Layer = 'front' | 'back'
export type Organ = Structure & { layer: Layer | 'both'; topic?: string }
export const atlas = raw as Pick<Topic, 'id' | 'ko' | 'en' | 'line' | 'visual' | 'sources' | 'review'> & { structures: Organ[] }
export const find = (id: string) => atlas.structures.find(s => s.id === id)!
/** 장기가 보이는 층. 두 층에 모두 있으면 지금 층을 그대로 둔다 */
export const layerOf = (id: string, now: Layer): Layer => { const l = find(id).layer; return l === 'both' ? now : l }
/** 이름표 번호 순서: 앞쪽 장기의 왼쪽 줄, 오른쪽 줄, 그다음 뒤쪽 장기 */
export const ORDER = ['brain', 'trachea', 'lungs', 'liver', 'gallbladder', 'large-intestine', 'appendix', 'thyroid', 'heart', 'diaphragm', 'spleen', 'stomach', 'small-intestine', 'bladder', 'esophagus', 'ivc', 'adrenal', 'duodenum', 'aorta', 'pancreas', 'kidney', 'ureter'] as const
