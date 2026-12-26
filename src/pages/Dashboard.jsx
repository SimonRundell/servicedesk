import PageHead from '../components/PageHead.jsx';
import Metric from '../components/Metric.jsx';
import TicketTable from '../components/TicketTable.jsx';
import { nonfinal } from '../lib/helpers.js';

/**
 * Overview screen: KPI tiles, top open tickets, and category breakdown.
 * @param {{store: object, onOpenTicket: (id: string) => void, onNewTicket: () => void, onExportTickets: () => void, onNavigate: (view: string) => void}} props
 */
export default function Dashboard({ store, onOpenTicket, onNewTicket, onExportTickets, onNavigate }) {
  const open = store.tickets.filter((t) => t.status === 'Open').length;
  const working = store.tickets.filter((t) => ['In Progress', 'Pending'].includes(t.status)).length;
  const solved = store.tickets.filter((t) => ['Resolved', 'Closed'].includes(t.status)).length;
  const urgent = store.tickets.filter((t) => nonfinal(t) && ['High', 'Critical'].includes(t.priority)).length;
  const top = store.tickets.filter(nonfinal).slice(0, 7);
  const counts = Object.entries(store.categories).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...counts.map((v) => v[1]));

  return (
    <>
      <PageHead
        eyebrow="Service desk / overview"
        title="Good morning, technician."
        subtitle="Your training workspace is ready. Investigate simulated campus support incidents."
        actions={<>
          <button className="button" onClick={onExportTickets}>↓ Export tickets</button>
          <button className="button primary" onClick={onNewTicket}>＋ New ticket</button>
        </>}
      />
      <div className="hero">
        <div className="hero-content">
          <div className="hero-kicker">YOUR MISSION · NORTHSTAR CAMPUS</div>
          <h2>Find patterns. Solve problems.</h2>
          <p>Students and staff are reporting intermittent Wi-Fi issues. Review the ticket queue, inspect authentication logs, and make a recommendation supported by evidence.</p>
        </div>
        <div className="hero-icon" aria-hidden="true">✳</div>
      </div>
      <div className="metric-grid">
        <Metric label="Open tickets" count={open} foot="Waiting for triage" glyph="▤" />
        <Metric label="Being investigated" count={working} foot="In progress or pending" glyph="◷" />
        <Metric label="Resolved / closed" count={solved} foot="Completed records" glyph="✓" />
        <Metric label="High-priority active" count={urgent} foot="Require attention" glyph="!" />
      </div>
      <div className="content-grid">
        <section className="panel">
          <div className="panel-head">
            <div><h3>Ticket queue</h3><p>Choose a ticket to view its details and update progress</p></div>
            <button className="link-button" onClick={() => onNavigate('tickets')}>View all tickets →</button>
          </div>
          <TicketTable tickets={top} small onOpen={onOpenTicket} />
          <div className="table-caption"><span>{store.tickets.length} tickets in the system</span><span>Select a row to investigate</span></div>
        </section>
        <section className="panel">
          <div className="panel-head"><div><h3>Incidents by category</h3><p>Raw ticket counts, not verified causes</p></div></div>
          <div className="panel-body">
            {counts.map(([name, num]) => (
              <div className="mini-row" key={name}>
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><label>{name}</label><span>{num}</span></div>
                  <div className="bar-track"><div className="bar-fill" style={{ width: `${(100 * num) / max}%` }}></div></div>
                </div>
              </div>
            ))}
            <div className="mini-panel-footer">These totals describe the submitted tickets. A repeated complaint or incomplete report can make the data misleading.</div>
            <button className="button small" onClick={() => onNavigate('logs')}>Investigate network evidence ↗</button>
          </div>
        </section>
      </div>
      <p className="footer-note">NORTHSTAR IT SERVICES · FICTIONAL DATA · BROWSER-BASED TRAINING</p>
    </>
  );
}
