// 그림 확대. 왼쪽 위를 기준으로 k배 하고 (x, y)만큼 옮긴다. 순수 함수.
export type View = { k: number; x: number; y: number }
export type Box = { w: number; h: number }
export const WHOLE: View = { k: 1, x: 0, y: 0 }, MAX = 5
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
/** 그림이 창 밖으로 달아나지 않게 한다 */
export const fit = ({ k, x, y }: View, { w, h }: Box): View => { const s = within(k, 1, MAX); return { k: s, x: within(x, w - w * s, 0), y: within(y, h - h * s, 0) } }
/** (px, py)에 있던 곳이 그 자리에 머물도록 확대한다 */
export const zoomAt = (v: View, k: number, px: number, py: number, box: Box): View => { const s = within(k, 1, MAX), r = s / v.k; return fit({ k: s, x: px - (px - v.x) * r, y: py - (py - v.y) * r }, box) }
export const pan = (v: View, dx: number, dy: number, box: Box): View => fit({ k: v.k, x: v.x + dx, y: v.y + dy }, box)
