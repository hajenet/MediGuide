export type Structure = { id: string; ko: string; en: string; parts: string; desc: string }
export type Topic = {
  order: number; id: string; ko: string; en: string; system: string; stage: 'ready' | 'planned'; line: string
  structures: Structure[]; motion: { id: string; ko: string; desc: string }[]
  visual: { view: string; technique: string; must: string[]; simplified: string[] }
  mistakes: string[]; sources: { title: string; url: string }[]; review: { status: string; needs: string }
}
const files = import.meta.glob<Topic>('../../resources/*.json', { eager: true, import: 'default' })
export const topics = Object.values(files).sort((a, b) => a.order - b.order)
export const heart = topics.find(t => t.id === 'heart')!
export const lungs = topics.find(t => t.id === 'lungs')!
export const structureOf = (t: Topic, id: string) => t.structures.find(s => s.id === id)!
export const structure = (id: string) => structureOf(heart, id)
