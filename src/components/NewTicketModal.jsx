import { useEffect, useRef, useState } from 'react';
import { CATEGORY_OPTIONS, LOCATION_OPTIONS, PRIORITY_OPTIONS } from '../lib/localDb.js';

const EMPTY = { subject: '', reporter: 'Student User (synthetic)', location: LOCATION_OPTIONS[0], category: CATEGORY_OPTIONS[0], priority: 'Medium', device: '', description: '' };

/**
 * Modal form for raising a new fictional incident.
 * @param {{onClose: () => void, onCreate: (fields: object) => Promise<void>}} props
 */
export default function NewTicketModal({ onClose, onCreate }) {
  const [fields, setFields] = useState(EMPTY);
  const subjectRef = useRef(null);

  useEffect(() => {
    subjectRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    await onCreate(fields);
  }

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Raise a new incident">
        <div className="drawer-head">
          <div><div className="eyebrow">NEW INCIDENT</div><h2>Raise a support ticket</h2></div>
          <button className="close-button" aria-label="Close new ticket" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field full">
                <label htmlFor="new-subject">Subject *</label>
                <input id="new-subject" ref={subjectRef} required minLength={4} maxLength={120} placeholder="e.g. Unable to connect to Wi-Fi" value={fields.subject} onChange={set('subject')} />
              </div>
              <div className="form-field">
                <label htmlFor="new-reporter">Reported by *</label>
                <input id="new-reporter" required minLength={2} maxLength={100} value={fields.reporter} onChange={set('reporter')} />
              </div>
              <div className="form-field">
                <label htmlFor="new-location">Location *</label>
                <select id="new-location" required value={fields.location} onChange={set('location')}>
                  {LOCATION_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="new-category">Category *</label>
                <select id="new-category" required value={fields.category} onChange={set('category')}>
                  {CATEGORY_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="new-priority">Priority</label>
                <select id="new-priority" value={fields.priority} onChange={set('priority')}>
                  {PRIORITY_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-field full">
                <label htmlFor="new-device">Device / service</label>
                <input id="new-device" maxLength={100} placeholder="e.g. AP-LIB-02" value={fields.device} onChange={set('device')} />
              </div>
              <div className="form-field full">
                <label htmlFor="new-description">User report *</label>
                <textarea id="new-description" required minLength={5} maxLength={2000} placeholder="Describe what happened, when, and what the user was trying to do..." value={fields.description} onChange={set('description')} />
              </div>
            </div>
            <div className="small-note">Use invented names and scenarios only. Do not enter real student or staff details.</div>
            <div className="modal-actions">
              <button type="button" className="button" onClick={onClose}>Cancel</button>
              <button type="submit" className="button primary">＋ Create ticket</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
