/** time: 틀렸을 때 다시 볼 순간, view: 장면이 여럿인 주제에서 볼 장면 */
export type Question = { id: string; text: string; options: string[]; answer: number; why: string; time: number; view?: string }
export type Said = { ok: boolean; text: string }
export type Move = { ok: boolean; at: number; message: string }
export const STEPS = [['see', '보기'], ['route', '따라가기'], ['terms', '용어'], ['label', '이름표'], ['explain', '설명하기'], ['check', '확인']] as const
export type StepId = typeof STEPS[number][0]
