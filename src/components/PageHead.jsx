/**
 * Page title block with an eyebrow label, heading, subtitle and action buttons.
 * @param {{eyebrow: string, title: string, subtitle: string, actions?: import('react').ReactNode}} props
 */
export default function PageHead({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="page-header">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  );
}
