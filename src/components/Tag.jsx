import { slug } from '../lib/helpers.js';

/**
 * Small coloured status/priority pill.
 * @param {{value: string, type?: string}} props
 */
export default function Tag({ value, type }) {
  return <span className={`tag ${type || slug(value)}`}>{value}</span>;
}
