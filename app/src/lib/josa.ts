/** 받침이 있으면 a, 없으면 b를 붙인다. '으로/로'는 ㄹ받침도 b를 쓴다 */
export const josa = (w: string, a: string, b: string) => { const k = (w.charCodeAt(w.length - 1) - 0xac00) % 28; return w + (k && !(a === '으로' && k === 8) ? a : b) }
