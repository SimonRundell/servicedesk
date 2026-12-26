import PageHead from '../components/PageHead.jsx';
import Tag from '../components/Tag.jsx';

/**
 * Evidence library: compares data sources by quantity, timeframe, origin and veracity.
 * @param {{store: object, onExportEvidence: () => void}} props
 */
export default function Evidence({ store, onExportEvidence }) {
  return (
    <>
      <PageHead
        eyebrow="Investigation / sources"
        title="Evidence library"
        subtitle="Compare data sources by quantity, timeframe, origin and veracity."
        actions={<button className="button primary" onClick={onExportEvidence}>↓ Download evidence CSV</button>}
      />
      <div className="small-note"><strong>Pearson 3.1.2–3.1.3:</strong> Consider human reports, transaction records, sensor data, IoT, and AI-generated summaries. Which source would you trust for which question? Why?</div>
      <div className="evidence-grid">
        {store.evidence.map((e) => (
          <article className="evidence-card" key={e.id}>
            <div className="evidence-card-top"><span className="task-number">SOURCE {e.id}</span><Tag value={e.category} type="open" /></div>
            <h3>{e.evidence}</h3>
            <p>{e.potential_use}</p>
            <div className="warning"><strong>Limitation:</strong> {e.limitation}</div>
            <dl>
              <dt>Quantity</dt><dd>{e.quantity}</dd>
              <dt>Timeframe</dt><dd>{e.timeframe}</dd>
              <dt>Origin</dt><dd>{e.origin}</dd>
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}
