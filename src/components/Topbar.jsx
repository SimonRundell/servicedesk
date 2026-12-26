const VIEW_NAMES = { dashboard: 'Overview', tickets: 'Ticket queue', logs: 'Network logs', evidence: 'Evidence library', lab: 'Data tools' };

/**
 * Top breadcrumb bar showing the active view and training-session status.
 * @param {{view: string}} props
 */
export default function Topbar({ view }) {
  return (
    <header className="topbar">
      <div className="breadcrumbs"><span>Northstar Campus</span><span className="chev">›</span><strong>{VIEW_NAMES[view]}</strong></div>
      <div className="top-actions">
        <span className="training-label"><span className="live-dot"></span> Simulated environment</span>
        <span className="top-date">02–05 NOV 2026 · SCENARIO</span>
        <span className="top-avatar">ST</span>
      </div>
    </header>
  );
}
