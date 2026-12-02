/** HAUVI-Logo (Variante 2 „Türstufe“, 02.12.2026): Haus + Sprechblase, Fenster mit 4 Feldern.
 *  Farbe folgt `color` (Standard: --brand), damit es im Dark Mode lesbar bleibt. */
const MARK = 'M50 11 L85 40 Q87 42 87 45 V71 Q87 80 78 80 H58 L50 92 L42 80 H22 Q13 80 13 71 V45 Q13 42 15 40 Z M40 39 h9 v9 h-9 Z M51 39 h9 v9 h-9 Z M40 50 h9 v9 h-9 Z M51 50 h9 v9 h-9 Z'

export default function Logo({ size = 40, withName = true }: { size?: number; withName?: boolean }) {
  return (
    <span className="logo" aria-label="HAUVI">
      <svg width={size} height={size * 1.0875} viewBox="10 8 80 87" aria-hidden="true">
        <path fillRule="evenodd" fill="currentColor" d={MARK} />
      </svg>
      {withName && <span className="logo-word" style={{ fontSize: size * 0.72 }}>HAUVI</span>}
    </span>
  )
}
