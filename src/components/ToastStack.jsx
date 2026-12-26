/**
 * Renders the stack of transient toast notifications.
 * @param {{toasts: {id: number, message: string, error?: boolean}[]}} props
 */
export default function ToastStack({ toasts }) {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast${t.error ? ' error' : ''}`}>{t.message}</div>
      ))}
    </div>
  );
}
