import { useRef } from 'react';
import PageHead from '../components/PageHead.jsx';

const DOWNLOADS = [
  ['tickets', 'Support tickets', 'Human-generated helpdesk records'],
  ['logs', 'Network authentication logs', 'Machine-generated sampled events'],
  ['evidence', 'Evidence sources', 'Source quantity, timeframe, origin and limitations'],
];

/**
 * Data tools: CSV exports, JSON progress backup/restore, and the lesson task cards.
 * @param {{onNavigate: (view: string) => void, onExportCsv: (dataset: string) => void, onSaveProgress: () => void, onRestoreProgress: (file: File) => void, onReset: () => void}} props
 */
export default function Lab({ onNavigate, onExportCsv, onSaveProgress, onRestoreProgress, onReset }) {
  const fileInput = useRef(null);

  return (
    <>
      <PageHead
        eyebrow="Investigation / records"
        title="Data tools"
        subtitle="Review records and export them when you need to share evidence. No coding is required."
        actions={<button className="button primary" onClick={() => onNavigate('tickets')}>▤ Open ticket queue</button>}
      />
      <div className="hero">
        <div className="hero-content">
          <div className="hero-kicker">LESSON 1 · SPECIFICATION 3.1</div>
          <h2>From data → information → knowledge</h2>
          <p>Use ticket reports, sampled authentication events and reliable evidence to make a safe, justified service-desk decision.</p>
        </div>
        <div className="hero-icon">▣</div>
      </div>
      <div className="lab-grid">
        <section className="panel section-card">
          <h2>Download your records</h2>
          <p>Export a CSV for a case handover or later study. For today's practical, you can investigate everything directly inside the simulator.</p>
          {DOWNLOADS.map(([key, name, desc]) => (
            <div className="download-card" key={key}>
              <div><strong>{name}</strong><small>{desc}</small></div>
              <button className="button small" onClick={() => onExportCsv(key)}>↓ CSV</button>
            </div>
          ))}
          <div className="download-card">
            <div><strong>Save your progress</strong><small>Export tickets and technician notes as a JSON backup. Useful when switching devices.</small></div>
            <button className="button small" onClick={onSaveProgress}>↓ Backup</button>
          </div>
          <div className="download-card">
            <div><strong>Restore saved progress</strong><small>Import a backup from this simulator. Replaces the browser’s current training state.</small></div>
            <button className="button small" onClick={() => fileInput.current?.click()}>↑ Restore</button>
          </div>
        </section>
        <section className="panel section-card">
          <h2>How to compare evidence</h2>
          <p>Investigate the original case before raising a new ticket, so your baseline counts stay consistent.</p>
          <ol>
            <li><strong>Tickets:</strong> choose category Wi-Fi; search Library or East Wing; read the filtered count.</li>
            <li><strong>Logs:</strong> choose a location, note the total, then search Failed to find failures in that location.</li>
            <li><strong>Sources:</strong> open the evidence library and consider quantity, timeframe, source and veracity.</li>
            <li><strong>Decision:</strong> record what the evidence suggests and what it does not prove.</li>
          </ol>
          <p className="small-note"><strong>Privacy:</strong> Use fictional reports only and include no unnecessary personal identifiers in your handover.</p>
        </section>
      </div>
      <div style={{ height: 18 }}></div>
      <div className="task-grid">
        <article className="task-card">
          <span className="task-number">ACTIVITY 1 · TRIAGE</span>
          <h3>Handle an incident</h3>
          <ol><li>Open T001 in the ticket queue.</li><li>Read the report, location and device.</li><li>Assign it to yourself and set In Progress.</li><li>Add a factual investigation note.</li></ol>
        </article>
        <article className="task-card">
          <span className="task-number">ACTIVITY 2 · INVESTIGATE</span>
          <h3>Identify patterns</h3>
          <ol><li>Compare Wi-Fi ticket totals by location.</li><li>Filter network logs and count failed events.</li><li>Consider what data is missing.</li><li>Choose your next diagnostic action.</li></ol>
        </article>
        <article className="task-card">
          <span className="task-number">ACTIVITY 3 · EVALUATE</span>
          <h3>Judge evidence quality</h3>
          <ol><li>Compare quantity, timeframe, source and veracity.</li><li>Discuss privacy and user monitoring.</li><li>Explain an AI feedback-loop risk.</li></ol>
        </article>
        <article className="task-card">
          <span className="task-number">EXTENSION · HANDOVER</span>
          <h3>Improve service-desk records</h3>
          <p>Raise a new fictional incident. Compare the structured fields with the free-text report. Explain how a technician could improve data quality.</p>
        </article>
      </div>
      <div className="reset-card">
        <strong>Reset this training scenario</strong>
        <p>Restore the original 24 tickets and 36 network records. This discards your browser-saved tickets, notes, assignments and changes. Export your progress first if you need to keep it.</p>
        <button className="button danger small" onClick={onReset}>Reset training data</button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label="Restore saved training progress"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onRestoreProgress(file);
        }}
      />
    </>
  );
}
