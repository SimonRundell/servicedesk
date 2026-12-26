/** Converts a label into the kebab-case slug used by `.tag` CSS classes. */
export const slug = (value) => String(value).toLowerCase().replace(/\s+/g, '-');

/** True while a ticket is still open work (not Resolved/Closed). */
export const nonfinal = (ticket) => !['Resolved', 'Closed'].includes(ticket.status);

/** Formats an ISO timestamp for display, falling back to the raw value on failure. */
export function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

/** Tallies sampled authentication events by location for a ticket's network evidence check. */
export function evidenceCounts(logs, location) {
  const matches = logs.filter((l) => l.location === location);
  const failed = matches.filter((l) => l.result === 'Failed');
  const aps = [...new Set(matches.map((l) => l.access_point))];
  return { total: matches.length, failed: failed.length, aps };
}
