import type { ReactNode } from 'react'
import { SPEEDS, type Clock, type Phase, type Speed } from '../lib/clock'

export const W = 800, H = 84
/** from: 조절기 왼쪽 끝의 시각, shown: 지금 시각을 조절기 범위로 옮긴 값, trace: 배경에 그리는 선 */
export type Dial = { name: string; from: number; period: number; step: number; phases: readonly Phase[]; trace: string; shown: (t: number) => number; phaseAt: (t: number) => Phase; speeds?: readonly Speed[] }

/** 곡선이 곧 시간 조절기다. 단계, 재생, 속도, 이름표를 함께 둔다. setLabels가 없으면(이름표 문제) 재생만 남겨 그림과 문제에 자리를 준다 */
export function Controls({ dial, clock, labels, setLabels, children }: { dial: Dial; clock: Clock; labels: boolean; setLabels?: (v: boolean) => void; children?: ReactNode }) {
  const { from, period, phases } = dial, t = dial.shown(clock.time), phase = dial.phaseAt(t), x = (v: number) => (v - from) / period * W
  return <div className={setLabels ? 'controls' : 'controls compact'}>
    {setLabels && <div className="ecg">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        {phases.map(p => <rect key={p.id} x={x(p.start)} width={(p.end - p.start) / period * W} height={H} fill={p.id === phase.id ? '#177165' : 'none'} />)}
        {phases.map(p => <path key={p.id} d={`M${x(p.start)} 0V${H}`} stroke="#4F8D83" vectorEffect="non-scaling-stroke" />)}
        <path d={dial.trace} fill="none" stroke="#FFD75E" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <path d={`M${x(t)} 0V${H}`} stroke="#fff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <input type="range" min={from} max={from + period} step={dial.step} value={t} aria-label={dial.name} aria-valuetext={phase.ko} onChange={e => clock.seek(+e.target.value)} />
    </div>}
    <div className="row">
      <p className="now">{phase.ko}</p>{children}
      <button className="play" onClick={() => clock.setPlaying(!clock.playing)}>{clock.playing ? '멈춤' : '재생'}</button>
      {setLabels && (dial.speeds ?? SPEEDS).map(([v, name]) => <button key={v} aria-pressed={clock.speed === v} aria-label={`속도 ${name}`} onClick={() => clock.setSpeed(v)}>{name}</button>)}
      {setLabels && <button aria-pressed={labels} onClick={() => setLabels(!labels)}>이름표</button>}
    </div>
  </div>
}
