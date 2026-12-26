import { useMemo, useState } from 'react';
import PageHead from '../components/PageHead.jsx';
import TicketTable from '../components/TicketTable.jsx';
import { STATUS_OPTIONS } from '../lib/localDb.js';

/**
 * Ticket queue: search and filter incidents, then open one to investigate.
 * @param {{store: object, onOpenTicket: (id: string) => void, onNewTicket: () => void, onExportTickets: () => void}} props
 */
export default function Tickets({ store, onOpenTicket, onNewTicket, onExportTickets }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const categories = useMemo(() => [...new Set(store.tickets.map((t) => t.category))].sort(), [store.tickets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.tickets.filter((t) =>
      (!status || t.status === status) &&
      (!category || t.category === category) &&
      (!q || [t.id, t.subject, t.description, t.location, t.device, t.reporter].some((x) => String(x || '').toLowerCase().includes(q)))
    );
  }, [store.tickets, query, status, category]);

  return (
    <>
      <PageHead
        eyebrow="Workspace / tickets"
        title="Ticket queue"
        subtitle="Filter incidents, claim work, add technician notes and move tickets through the lifecycle."
        actions={<>
          <button className="button" onClick={onExportTickets}>↓ Export CSV</button>
          <button className="button primary" onClick={onNewTicket}>＋ Raise incident</button>
        </>}
      />
      <div className="small-note"><strong>Student task:</strong> Choose a Wi-Fi incident, assign it to yourself, and record a reasonable investigation step. Do not close a ticket until there is evidence to support a resolution.</div>
      <div className="toolbar">
        <div className="search-wrap">
          <label htmlFor="ticket-search" className="sr-only">Search tickets</label>
          <input id="ticket-search" className="search-field" placeholder="Search ticket, issue, device or location..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className="filter-select" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="filter-select" aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="panel">
        <TicketTable tickets={filtered} onOpen={onOpenTicket} />
        <div className="table-caption">
          <span>Showing {filtered.length} of {store.tickets.length} tickets</span>
          <span>Saved in this browser only</span>
        </div>
      </div>
    </>
  );
}
