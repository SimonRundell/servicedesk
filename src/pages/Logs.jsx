import { useMemo, useState } from 'react';
import PageHead from '../components/PageHead.jsx';
import Metric from '../components/Metric.jsx';
import Tag from '../components/Tag.jsx';

/**
 * Network authentication log table with location/search filters.
 * @param {{logs: object[]}} props
 */
function LogTable({ logs, total }) {
  return (
    <>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr><th>Log ID</th><th>Date</th><th>Time</th><th>Location</th><th>Access point</th><th>Auth result</th><th>Latency</th></tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="ticket-id">{l.id}</td>
                <td>{l.log_date}</td>
                <td>{l.log_time}</td>
                <td>{l.location}</td>
                <td>{l.access_point}</td>
                <td>{l.result === 'Failed' ? <Tag value="Failed" type="high" /> : <Tag value={l.result} type="low" />}</td>
                <td>{l.latency} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-caption"><span>Showing {logs.length} of {total} sampled log events</span><span>Read-only source data</span></div>
    </>
  );
}

/**
 * Investigation screen for the sampled Wi-Fi authentication log data.
 * @param {{store: object, onExportLogs: () => void}} props
 */
export default function Logs({ store, onExportLogs }) {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const logs = store.logs;
  const locations = useMemo(() => [...new Set(logs.map((l) => l.location))].sort(), [logs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((l) =>
      (!location || l.location === location) &&
      (!q || [l.id, l.log_date, l.location, l.access_point, l.result].some((x) => String(x).toLowerCase().includes(q)))
    );
  }, [logs, query, location]);

  return (
    <>
      <PageHead
        eyebrow="Investigation / systems"
        title="Network authentication logs"
        subtitle="Compare user-reported issues with the sampled records from Northstar’s authentication system."
        actions={<button className="button primary" onClick={onExportLogs}>↓ Download logs (CSV)</button>}
      />
      <div className="small-note"><strong>Important:</strong> These {logs.length} authentication events are a small fictional sample collected on 02–05 November 2026. Failure percentages calculated here do not represent all campus connections.</div>
      <div className="metric-grid">
        <Metric label="Sampled events" count={logs.length} foot="Not a complete log" glyph="⌁" />
        <Metric label="Failed events" count={logs.filter((l) => l.result === 'Failed').length} foot="Across all sampled locations" glyph="!" />
        <Metric label="Locations" count={locations.length} foot="Present in the sample" glyph="◫" />
        <Metric label="Recorded systems" count={[...new Set(logs.map((l) => l.system))].length} foot="Source types" glyph="▣" />
      </div>
      <div className="toolbar">
        <div className="search-wrap">
          <input className="search-field" placeholder="Search access point, result or location..." aria-label="Search network logs" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className="filter-select" aria-label="Filter log location" value={location} onChange={(e) => setLocation(e.target.value)}>
          <option value="">All locations</option>
          {locations.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <section className="panel"><LogTable logs={filtered} total={logs.length} /></section>
      <div className="small-note" style={{ marginTop: 18 }}><strong>Evidence question:</strong> Do the network authentication logs support the helpdesk complaints? What additional information would you request before concluding that an access point is faulty?</div>
    </>
  );
}
