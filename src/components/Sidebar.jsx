/**
 * Primary workspace navigation.
 * @param {{view: string, onNavigate: (view: string) => void, ticketCount: number}} props
 */
export default function Sidebar({ view, onNavigate, ticketCount }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">N<span>★</span></div>
        <div><strong>Northstar</strong><small>SERVICE DESK LAB</small></div>
      </div>
      <div className="workspace-pill"><span className="signal"></span> Campus IT Operations <span className="arrow-icon">⌄</span></div>
      <div className="nav-title">WORKSPACE</div>
      <nav aria-label="Primary navigation">
        <button className={`nav-link${view === 'dashboard' ? ' active' : ''}`} onClick={() => onNavigate('dashboard')}>
          <span className="nav-ico">◫</span> Dashboard <span className="nav-append">⌘</span>
        </button>
        <button className={`nav-link${view === 'tickets' ? ' active' : ''}`} onClick={() => onNavigate('tickets')}>
          <span className="nav-ico">▤</span> Ticket queue <span className="sidebar-count">{ticketCount}</span>
        </button>
      </nav>
      <div className="nav-title">INVESTIGATION</div>
      <nav aria-label="Data navigation">
        <button className={`nav-link${view === 'logs' ? ' active' : ''}`} onClick={() => onNavigate('logs')}>
          <span className="nav-ico">⌁</span> Network logs
        </button>
        <button className={`nav-link${view === 'evidence' ? ' active' : ''}`} onClick={() => onNavigate('evidence')}>
          <span className="nav-ico">▣</span> Evidence library
        </button>
        <button className={`nav-link${view === 'lab' ? ' active' : ''}`} onClick={() => onNavigate('lab')}>
          <span className="nav-ico">⌘</span> Data tools
        </button>
      </nav>
      <div className="sidebar-spacer"></div>
      <div className="sidebar-tip">
        <div className="tip-icon">✦</div>
        <strong>Learning environment</strong>
        <p>Everything here is fictional. Try things, make mistakes and learn.</p>
        <span>PEARSON T LEVEL DSS · 3.1</span>
      </div>
      <div className="sidebar-profile">
        <div className="avatar">ST</div>
        <div><strong>Student Technician</strong><small>Training workspace</small></div>
        <span className="dot-online"></span>
      </div>
    </aside>
  );
}
