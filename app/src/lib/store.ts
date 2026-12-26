const PRE = 'mediguide2:'
/** 저장소를 쓸 수 없는 브라우저에서도 앱은 계속 돌아간다 */
export const load = <T,>(key: string, fallback: T): T => { try { const v = localStorage.getItem(PRE + key); return v === null ? fallback : JSON.parse(v) as T } catch { return fallback } }
export const save = (key: string, value: unknown) => { try { localStorage.setItem(PRE + key, JSON.stringify(value)); return true } catch { return false } }
