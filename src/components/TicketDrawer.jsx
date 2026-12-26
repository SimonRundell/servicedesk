import { useEffect, useRef, useState } from 'react';
import Tag from './Tag.jsx';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../lib/localDb.js';
import { evidenceCounts, fmtDate, slug } from '../lib/helpers.js';

/**
 * Builds the read-only, fictional "network review" summary for a ticket's location.
 */
function diagnosticsText(ticket, logs) {
  const c = evidenceCounts(logs, ticket.location);
  const line = c.total
    ? `${c.failed} failed out of ${c.total} sampled authentication events (${Math.round((c.failed / c.total) * 100)}%).`
    : 'No matching authentication events in the provided sample.';
  return `NORTHSTAR NETWORK REVIEW  [SIMULATED]
-------------------------------------
Location      : ${ticket.location}
Device/service: ${ticket.device || 'Not recorded'}
Relevant APs  : ${c.aps.join(', ') || 'No matching AP'}
Log summary   : ${line}

These are SYNTHETIC sample records.
They cannot prove a root cause.
Next step: verify equipment status, client device, logs and scope.`;
}

/**
 * Slide-in ticket detail drawer: report, update form, network evidence check and activity log.
 * Mount a fresh instance per ticket (key={ticket.id} at the call site) so this form's state
 * resets naturally when the technician switches tickets.
 * @param {{ticket: object, logs: object[], activity: object[], onClose: () => void, onSave: (fields: object) => Promise<void>}} props
 */
export default function TicketDrawer({ ticket, logs, activity, onClose, onSave }) {
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);
  const [assignedTo, setAssignedTo] = useState(ticket.assigned_to || '');
  const [note, setNote] = useState('');
  const [resolution, setResolution] = useState(ticket.resolution || '');
  const [diagnostics, setDiagnostics] = useState(null);
  const assignedRef = useRef(null);

  useEffect(() => {
    assignedRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSave({ status, priority, assigned_to: assignedTo, note, resolution });
    setNote('');
  }

  const ticketActivity = activity.filter((a) => a.ticket_id === ticket.id).slice(0, 15);

  return (
    <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="drawer" aria-label={`Ticket ${ticket.id} details`} role="dialog" aria-modal="true">
        <div className="drawer-head">
          <div>
            <span className="eyebrow">INCIDENT {ticket.id}</span>
            <h2>{ticket.subject}</h2>
            <div style={{ display: 'flex', gap: 9, marginTop: 12 }}>
              <Tag value={ticket.priority} type={slug(ticket.priority)} />
              <Tag value={ticket.status} type={slug(ticket.status)} />
            </div>
          </div>
          <button className="close-button" aria-label="Close details" onClick={onClose}>×</button>
        </div>
        <div className="drawer-body">
          <div className="drawer-meta">
            <div><span className="meta-label">Reported by</span><span className="meta-value">{ticket.reporter}</span></div>
            <div><span className="meta-label">Created</span><span className="meta-value">{ticket.created_date} · {ticket.created_time}</span></div>
            <div><span className="meta-label">Location</span><span className="meta-value">{ticket.location}</span></div>
            <div><span className="meta-label">Asset / service</span><span className="meta-value">{ticket.device || 'Not recorded'}</span></div>
          </div>
          <div className="drawer-section" style={{ borderTop: 0, paddingTop: 0 }}>
            <h3>User report</h3>
            <p>{ticket.description}</p>
          </div>
          <div className="drawer-section">
            <h3>Technician investigation</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="edit-status">Status</label>
                  <select id="edit-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="edit-priority">Priority</label>
                  <select id="edit-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                    {PRIORITY_OPTIONS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-field full">
                  <label htmlFor="edit-assigned">Assigned technician</label>
                  <input id="edit-assigned" ref={assignedRef} maxLength={80} value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="Your first name or learner ID" />
                </div>
                <div className="form-field full">
                  <label htmlFor="edit-note">Investigation note (optional)</label>
                  <textarea id="edit-note" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you check? What evidence supports your next step?" />
                </div>
                <div className="form-field full">
                  <label htmlFor="edit-resolution">Resolution / closure evidence</label>
                  <textarea id="edit-resolution" maxLength={2000} value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Only record what you actually know, not an assumed root cause." />
                  <span className="hint">Required when moving a ticket to Resolved or Closed.</span>
                </div>
              </div>
              <button className="button primary" style={{ width: '100%' }} type="submit">✓ Save ticket update</button>
            </form>
          </div>
          <div className="drawer-section">
            <h3>Network evidence check</h3>
            <p>Review matching sampled authentication events for this location. This is a fictional investigation tool, not a real diagnostic command.</p>
            <button className="button small" onClick={() => setDiagnostics(diagnosticsText(ticket, logs))}>⌁ Review sampled network data</button>
            {diagnostics && <div className="diagnostic-console" style={{ marginTop: 12 }}>{diagnostics}</div>}
          </div>
          <div className="drawer-section">
            <h3>Ticket activity</h3>
            {ticketActivity.length === 0 && <p>No recorded activity.</p>}
            {ticketActivity.map((a) => (
              <div className="activity-item" key={a.id}>
                <span className="activity-dot"></span>
                <div><strong>{a.action}</strong><p>{a.detail}</p><small>{fmtDate(a.created_at)}</small></div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
