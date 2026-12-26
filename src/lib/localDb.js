/**
 * Northstar browser-only storage adapter.
 * Replaces the original Python/SQLite API. No server calls, logins or shared database.
 * Each browser profile has an independent fictional training workspace.
 */
import seedData from '../data/seedData.js';

const KEY = 'northstar-service-desk-v1';
const STATUSES = new Set(['Open', 'In Progress', 'Pending', 'Resolved', 'Closed']);
const PRIORITIES = new Set(['Low', 'Medium', 'High', 'Critical']);
const CATEGORIES = new Set(['Wi-Fi', 'Account', 'Printing', 'Device', 'Software', 'Hardware', 'Security', 'Other']);
const LOCATIONS = new Set(['Library', 'East Wing', 'West Wing', 'Main Building', 'Reception', 'Campus-wide']);
const TICKET_FIELDS = ['Ticket ID', 'Date', 'Time', 'Location', 'Category', 'Device / service', 'User report (synthetic)', 'Priority', 'Entry method', 'Status'];
const LOG_FIELDS = ['Log ID', 'Date', 'Time', 'Location', 'Access point', 'Auth result', 'Latency (ms)', 'System'];
const EVIDENCE_FIELDS = ['ID', 'Source category', 'Evidence', 'Quantity', 'Timeframe', 'Origin', 'Potential use', 'Limitation / ethics'];

export const STATUS_OPTIONS = [...STATUSES];
export const PRIORITY_OPTIONS = [...PRIORITIES];
export const CATEGORY_OPTIONS = [...CATEGORIES];
export const LOCATION_OPTIONS = [...LOCATIONS];

const clone = (object) => structuredClone(object);
const now = () => new Date().toISOString();
const clean = (value) => String(value ?? '').trim();

function fail(message) {
  throw new Error(message);
}

function countsFor(items, property) {
  return items.reduce((result, row) => { result[row[property]] = (result[row[property]] || 0) + 1; return result; }, {});
}

function initialState() {
  return clone(seedData);
}

function validState(data) {
  return !!data && typeof data === 'object' &&
    Array.isArray(data.tickets) && Array.isArray(data.logs) &&
    Array.isArray(data.evidence) && Array.isArray(data.activity) &&
    data.tickets.length <= 5000 && data.logs.length <= 10000 && data.evidence.length <= 1000 && data.activity.length <= 20000 &&
    data.tickets.every(t => t && typeof t.id === 'string' && typeof t.subject === 'string' && typeof t.status === 'string') &&
    data.logs.every(l => l && typeof l.id === 'string' && typeof l.location === 'string') &&
    data.evidence.every(e => e && typeof e.id === 'string');
}

function load() {
  try {
    const text = localStorage.getItem(KEY);
    if (text) {
      const data = JSON.parse(text);
      if (validState(data)) return data;
    }
  } catch (e) {
    console.warn('Unable to load browser-saved Northstar progress:', e);
  }
  return initialState();
}

let state = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    fail('Could not save in this browser. Check storage settings or free some space.');
  }
}

function logEvent(ticketId, action, detail) {
  const id = Math.max(0, ...state.activity.map(a => Number(a.id) || 0)) + 1;
  state.activity.push({ id, ticket_id: ticketId, action, detail, created_at: now() });
}

/** Snapshot of the current workspace, shaped for the UI. */
export function getData() {
  return {
    tickets: clone(state.tickets).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })),
    logs: clone(state.logs).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })),
    evidence: clone(state.evidence).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })),
    activity: clone(state.activity).sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 60),
    counts: countsFor(state.tickets, 'status'),
    categories: countsFor(state.tickets, 'category'),
  };
}

/** Raises a new fictional incident. Throws on validation failure. */
export function createTicket(data) {
  const subject = clean(data.subject);
  const description = clean(data.description);
  const reporter = clean(data.reporter || 'Campus user');
  const location = clean(data.location);
  const category = clean(data.category);
  const priority = clean(data.priority || 'Medium');
  const device = clean(data.device);
  if (subject.length < 4 || subject.length > 120 || description.length < 5 || description.length > 2000)
    fail('Subject 4–120 characters; description 5–2000 characters');
  if (reporter.length < 2 || reporter.length > 100 || device.length > 100)
    fail('Invalid reporter or device');
  if (!LOCATIONS.has(location) || !CATEGORIES.has(category) || !PRIORITIES.has(priority))
    fail('Unknown location, category or priority');
  const idNumber = Math.max(0, ...state.tickets.map(t => Number(String(t.id).replace(/^T/, '')) || 0)) + 1;
  const id = 'T' + String(idNumber).padStart(3, '0');
  const time = new Date();
  const created_date = time.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const created_time = time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  state.tickets.push({
    id, subject, description, reporter, location, category, device, priority,
    method: 'Simulator form', status: 'Open', assigned_to: '', resolution: '', created_date, created_time,
    last_updated: now(), seeded: 0,
  });
  logEvent(id, 'New ticket created', `Raised by ${reporter}`);
  save();
  return { id, message: 'Ticket created' };
}

/** Updates status/priority/assignment/resolution on an existing ticket. Throws on validation failure. */
export function updateTicket(id, data) {
  const ticket = state.tickets.find(t => t.id === id);
  if (!ticket) return fail('Ticket not found');
  const status = clean(data.status);
  const priority = clean(data.priority);
  const assigned = clean(data.assigned_to);
  const resolution = clean(data.resolution);
  const note = clean(data.note);
  if (!STATUSES.has(status) || !PRIORITIES.has(priority)) fail('Invalid status or priority');
  if (assigned.length > 80 || resolution.length > 2000 || note.length > 2000) fail('Notes exceed the permitted length');
  if (['Resolved', 'Closed'].includes(status) && !['Resolved', 'Closed'].includes(ticket.status) && !(resolution || ticket.resolution))
    fail('Add resolution notes before resolving or closing a ticket');
  const changes = [];
  for (const [field, value] of [['status', status], ['priority', priority], ['assigned_to', assigned], ['resolution', resolution]]) {
    const previous = ticket[field] || '';
    if (previous !== value) changes.push(`${field.replace('_', ' ')}: ${previous || 'Unassigned'} → ${value || 'Unassigned'}`);
    ticket[field] = value;
  }
  ticket.last_updated = now();
  if (changes.length) logEvent(id, 'Ticket updated', changes.join('; '));
  if (note) logEvent(id, 'Technician note', note);
  save();
  return { id, message: 'Saved' };
}

/** Restores the original seeded scenario. Requires the confirmation phrase. */
export function resetData(confirmation) {
  if (confirmation !== 'RESET NORTHSTAR') return fail('Confirmation phrase does not match');
  state = initialState();
  save();
  return { message: 'Scenario reset to original 24 tickets and 36 logs' };
}

function csvData(dataset) {
  let fields, rows;
  if (dataset === 'tickets') {
    fields = TICKET_FIELDS;
    rows = getData().tickets.map(t => ({
      'Ticket ID': t.id, 'Date': t.created_date, 'Time': t.created_time, 'Location': t.location,
      'Category': t.category, 'Device / service': t.device, 'User report (synthetic)': t.description,
      'Priority': t.priority, 'Entry method': t.method, 'Status': t.status,
    }));
  } else if (dataset === 'logs') {
    fields = LOG_FIELDS;
    rows = state.logs.map(l => ({
      'Log ID': l.id, 'Date': l.log_date, 'Time': l.log_time, 'Location': l.location,
      'Access point': l.access_point, 'Auth result': l.result, 'Latency (ms)': l.latency, 'System': l.system,
    }));
  } else if (dataset === 'evidence') {
    fields = EVIDENCE_FIELDS;
    rows = state.evidence.map(e => ({
      'ID': e.id, 'Source category': e.category, 'Evidence': e.evidence, 'Quantity': e.quantity,
      'Timeframe': e.timeframe, 'Origin': e.origin, 'Potential use': e.potential_use, 'Limitation / ethics': e.limitation,
    }));
  } else {
    return fail('Unknown dataset');
  }
  function cell(input) {
    let s = String(input ?? '');
    // Prevent spreadsheet formulas from executing when learners open exports in Excel.
    if (/^[\s]*[=+@]|^-[^0-9]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return '﻿' + [fields.map(cell).join(','), ...rows.map(r => fields.map(f => cell(r[f])).join(','))].join('\r\n') + '\r\n';
}

function download(filename, mimetype, content) {
  const blob = new Blob([content], { type: mimetype });
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 2000);
}

/** Downloads one of the `tickets` / `logs` / `evidence` datasets as a CSV file. */
export function downloadCsv(dataset) {
  download(`northstar_${dataset}.csv`, 'text/csv;charset=utf-8', csvData(dataset));
}

/** Downloads the full workspace (tickets, logs, evidence, activity) as a JSON backup. */
export function downloadBackup() {
  download('northstar_progress_backup.json', 'application/json;charset=utf-8',
    JSON.stringify({ app: 'northstar-service-desk', version: 1, exportedAt: now(), data: state }, null, 2));
}

/** Replaces the current workspace with a previously downloaded JSON backup. Throws if invalid. */
export function restoreBackup(backup) {
  if (!backup || backup.app !== 'northstar-service-desk' || backup.version !== 1 || !validState(backup.data))
    return fail('Not a valid Northstar training backup');
  state = clone(backup.data);
  save();
}
