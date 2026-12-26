import Tag from './Tag.jsx';
import { slug } from '../lib/helpers.js';

/**
 * Sortable-free ticket list table, shared by the Dashboard and Ticket queue views.
 * @param {{tickets: object[], small?: boolean, onOpen: (id: string) => void}} props
 */
export default function TicketTable({ tickets, small = false, onOpen }) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr><th>Ticket</th><th>Subject</th><th>Location</th><th>Priority</th><th>Status</th><th>Assignee</th></tr>
        </thead>
        <tbody>
          {tickets.length === 0 && (
            <tr><td colSpan={6}><div className="empty"><strong>No matching tickets</strong>Adjust your search or create a new incident.</div></td></tr>
          )}
          {tickets.map((t) => (
            <tr
              key={t.id}
              className="clickable"
              tabIndex={0}
              role="button"
              aria-label={`Open ticket ${t.id}`}
              onClick={() => onOpen(t.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(t.id); } }}
            >
              <td><span className="ticket-id">{t.id}</span></td>
              <td>
                <span className="ticket-summary" title={t.subject}>{t.subject}</span>
                {small && <span className="muted">{t.device}</span>}
              </td>
              <td>{t.location}</td>
              <td><Tag value={t.priority} type={slug(t.priority)} /></td>
              <td><Tag value={t.status} type={slug(t.status)} /></td>
              <td>{t.assigned_to || 'Unassigned'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
