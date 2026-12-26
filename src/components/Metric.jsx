/**
 * One KPI tile in a dashboard metric grid.
 * @param {{label: string, count: number|string, foot: string, glyph: string}} props
 */
export default function Metric({ label, count, foot, glyph }) {
  return (
    <div className="metric">
      <div className="metric-top"><span className="metric-label">{label}</span><span className="metric-icon">{glyph}</span></div>
      <div className="metric-value">{count}</div>
      <div className="metric-foot">{foot}</div>
    </div>
  );
}
