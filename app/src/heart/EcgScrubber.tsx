import { BEAT, PHASES, ecg, phaseAt, wrap } from './cycle'
import type { Clock } from './useBeat'
import { SPEEDS } from './useBeat'

const FROM = -0.06, W = 800, H = 84, x = (t: number) => (t - FROM) / BEAT * W, y = (v: number) => 62 - v * 52
const trace = 'M' + Array.from({ length: 401 }, (_, i) => { const t = FROM + i / 400 * BEAT; return `${x(t).toFixed(1)} ${y(ecg(t)).toFixed(1)}` }).join('L')
const shown = (t: number) => { const w = wrap(t); return w > BEAT + FROM ? w - BEAT : w }

export function Controls({ clock, labels, setLabels }: { clock: Clock; labels: boolean; setLabels: (v: boolean) => void }) {
  const t = shown(clock.time), phase = phaseAt(t)
  return <div className="controls">
    <div className="ecg">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        {PHASES.map(p => <rect key={p.id} x={x(p.start)} width={(p.end - p.start) / BEAT * W} height={H} fill={p.id === phase.id ? '#177165' : 'none'} />)}
        {PHASES.map(p => <path key={p.id} d={`M${x(p.start)} 0V${H}`} stroke="#4F8D83" vectorEffect="non-scaling-stroke" />)}
        <path d={trace} fill="none" stroke="#FFD75E" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <path d={`M${x(t)} 0V${H}`} stroke="#fff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <input type="range" min={FROM} max={FROM + BEAT} step="0.005" value={t} aria-label="심전도 시간 조절기" aria-valuetext={phase.ko} onChange={e => clock.seek(+e.target.value)} />
    </div>
    <div className="row">
      <p className="now">{phase.ko}</p>
      <button className="play" onClick={() => clock.setPlaying(!clock.playing)}>{clock.playing ? '멈춤' : '재생'}</button>
      {SPEEDS.map(([v, name]) => <button key={v} aria-pressed={clock.speed === v} aria-label={`속도 ${name}`} onClick={() => clock.setSpeed(v)}>{name}</button>)}
      <button aria-pressed={labels} onClick={() => setLabels(!labels)}>이름표</button>
    </div>
  </div>
}
