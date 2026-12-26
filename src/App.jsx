import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import ToastStack from './components/ToastStack.jsx';
import TicketDrawer from './components/TicketDrawer.jsx';
import NewTicketModal from './components/NewTicketModal.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tickets from './pages/Tickets.jsx';
import Logs from './pages/Logs.jsx';
import Evidence from './pages/Evidence.jsx';
import Lab from './pages/Lab.jsx';
import { nonfinal } from './lib/helpers.js';
import * as db from './lib/localDb.js';
import CMFloatAd from './cmFloatAd.jsx';

const EMPTY_STORE = { tickets: [], logs: [], evidence: [], activity: [], counts: {}, categories: {} };

/**
 * Root application: owns the workspace data, current view, drawer/modal state and toasts.
 */
export default function App() {
  const [store, setStore] = useState(EMPTY_STORE);
  const [loadError, setLoadError] = useState(null);
  const [view, setView] = useState('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const toast = useCallback((message, error = false) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, error }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const refresh = useCallback(() => {
    try {
      setStore(db.getData());
      setLoadError(null);
    } catch (e) {
      setLoadError(e.message);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  function nav(nextView) {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openTicket(id) {
    if (!store.tickets.some((t) => t.id === id)) { toast('Ticket no longer exists', true); return; }
    setSelectedTicketId(id);
  }

  async function saveTicketUpdate(fields) {
    try {
      await db.updateTicket(selectedTicketId, fields);
      refresh();
      toast(`Ticket ${selectedTicketId} updated`);
    } catch (e) {
      toast(e.message, true);
    }
  }

  async function createTicket(fields) {
    try {
      const res = await db.createTicket(fields);
      refresh();
      setNewTicketOpen(false);
      nav('tickets');
      setSelectedTicketId(res.id);
      toast(`Ticket ${res.id} created`);
    } catch (e) {
      toast(e.message, true);
    }
  }

  async function resetTraining() {
    const val = window.prompt('Type RESET NORTHSTAR to restore the original training data. All local changes will be lost.');
    if (val === null) return;
    try {
      db.resetData(val);
      refresh();
      toast('Training scenario restored');
    } catch (e) {
      toast(e.message, true);
    }
  }

  function exportCsv(dataset) {
    db.downloadCsv(dataset);
    toast(`Downloaded ${dataset} CSV`);
  }

  async function restoreProgress(file) {
    try {
      if (file.size > 2000000) throw new Error('Backup file too large');
      const incoming = JSON.parse(await file.text());
      if (!window.confirm('Restore this saved progress? Your current browser changes will be replaced.')) return;
      db.restoreBackup(incoming);
      refresh();
      toast('Progress restored successfully');
    } catch (err) {
      toast('Could not restore progress: ' + err.message, true);
    }
  }

  if (loadError) {
    return (
      <div className="app-shell">
        <div className="main-layout">
          <main className="content">
            <div className="panel section-card">
              <h2>Unable to start service desk</h2>
              <p>{loadError}. Open the published URL or check that your browser allows local storage.</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const selectedTicket = selectedTicketId ? store.tickets.find((t) => t.id === selectedTicketId) : null;

  return (
    <div className="app-shell">
      <Sidebar view={view} onNavigate={nav} ticketCount={store.tickets.filter(nonfinal).length} />
      <div className="main-layout">
        <Topbar view={view} />
        <main className="content" tabIndex={-1}>
          {view === 'dashboard' && (
            <Dashboard store={store} onOpenTicket={openTicket} onNewTicket={() => setNewTicketOpen(true)} onExportTickets={() => exportCsv('tickets')} onNavigate={nav} />
          )}
          {view === 'tickets' && (
            <Tickets store={store} onOpenTicket={openTicket} onNewTicket={() => setNewTicketOpen(true)} onExportTickets={() => exportCsv('tickets')} />
          )}
          {view === 'logs' && <Logs store={store} onExportLogs={() => exportCsv('logs')} />}
          {view === 'evidence' && <Evidence store={store} onExportEvidence={() => exportCsv('evidence')} />}
          {view === 'lab' && (
            <Lab
              onNavigate={nav}
              onExportCsv={exportCsv}
              onSaveProgress={() => { db.downloadBackup(); toast('Training progress downloaded'); }}
              onRestoreProgress={restoreProgress}
              onReset={resetTraining}
            />
          )}
        </main>
      <CMFloatAd />
      </div>
      <ToastStack toasts={toasts} />
      {selectedTicket && (
        <TicketDrawer key={selectedTicket.id} ticket={selectedTicket} logs={store.logs} activity={store.activity} onClose={() => setSelectedTicketId(null)} onSave={saveTicketUpdate} />
      )}
      {newTicketOpen && <NewTicketModal onClose={() => setNewTicketOpen(false)} onCreate={createTicket} />}
    </div>
  );
}
