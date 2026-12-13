import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']
const EMPTY_FORM = {
  title: '',
  description: '',
  requester: '',
  email: '',
  category: 'General',
  priority: 'Medium',
}

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
    inbox: <><path d="M4 4h16l2 10v5H2v-5L4 4Z" /><path d="M2 14h5l2 3h6l2-3h5" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    filter: <><path d="M4 5h16M7 12h10m-7 7h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function formatDate(date) {
  if (!date) return 'Just now'
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function App() {
  const now = new Date()
  const day = new Intl.DateTimeFormat('en', { weekday: 'long' }).format(now).toUpperCase()
  const hour = now.getHours()
  const greeting = hour < 5 || hour >= 21 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const [tickets, setTickets] = useState([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [priorityFilter, setPriorityFilter] = useState('All priorities')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const loadTickets = useCallback(async () => {
    setLoading(true)
    setError('')
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (statusFilter !== 'All statuses') params.set('status', statusFilter)
    if (priorityFilter !== 'All priorities') params.set('priority', priorityFilter)

    try {
      const response = await fetch(`/api/tickets?${params}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not load tickets.')
      setTickets(data)
    } catch (requestError) {
      setError(requestError.message || 'Could not connect to the help desk API.')
    } finally {
      setLoading(false)
    }
  }, [query, statusFilter, priorityFilter])

  useEffect(() => {
    const timeout = window.setTimeout(loadTickets, query ? 250 : 0)
    return () => window.clearTimeout(timeout)
  }, [loadTickets, query])

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter((ticket) => ticket.status === 'Open').length,
    progress: tickets.filter((ticket) => ticket.status === 'In Progress').length,
    resolved: tickets.filter((ticket) => ticket.status === 'Resolved' || ticket.status === 'Closed').length,
  }), [tickets])

  async function createTicket(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not create ticket.')
      setShowCreate(false)
      setForm(EMPTY_FORM)
      await loadTickets()
    } catch (requestError) {
      setError(requestError.message || 'Could not create ticket.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(ticketId, status) {
    setError('')
    try {
      const response = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not update ticket.')
      setTickets((current) => current.map((ticket) => ticket._id === ticketId ? data : ticket))
      setSelectedTicket((current) => current?._id === ticketId ? data : current)
    } catch (requestError) {
      setError(requestError.message || 'Could not update ticket.')
      await loadTickets()
    }
  }

  async function deleteTicket(ticketId) {
    if (!window.confirm('Delete this ticket? This cannot be undone.')) return
    setError('')
    try {
      const response = await fetch(`/api/tickets/${ticketId}`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not delete ticket.')
      setTickets((current) => current.filter((ticket) => ticket._id !== ticketId))
      setSelectedTicket(null)
    } catch (requestError) {
      setError(requestError.message || 'Could not delete ticket.')
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="HelpDesk home">
          <span className="brand-mark"><Icon name="inbox" size={21} /></span>
          <span>help<span className="brand-light">desk</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-item" href="#overview"><Icon name="grid" /> Overview</a>
          <a className="nav-item active" href="#tickets"><Icon name="inbox" /> Tickets <span className="nav-count">{stats.total}</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-mark">?</div>
            <div><strong>Need a hand?</strong><span>We’re here to help.</span></div>
            <Icon name="arrow" size={16} />
          </div>
          <div className="profile">
            <div className="profile-avatar">HD</div>
            <div className="profile-copy"><strong>Support team</strong><span>Help desk</span></div>
            <span className="profile-dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">Workspace <Icon name="chevron" size={14} /> <strong>Overview</strong></div>
          <div className="topbar-right"><span className="online-dot" /> All systems operational</div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">{day}, HERE’S YOUR OVERVIEW</p>
              <h1>{greeting} <span className="wave">✦</span></h1>
              <p className="welcome-subtitle">Here’s what’s happening with your support tickets today.</p>
            </div>
            <button className="primary-button" onClick={() => { setError(''); setShowCreate(true) }}>
              <Icon name="plus" size={18} /> Create ticket
            </button>
          </section>

          <section className="stats-grid" aria-label="Ticket overview">
            <StatCard label="Total tickets" value={stats.total} icon="inbox" tone="blue" />
            <StatCard label="Open tickets" value={stats.open} icon="clock" tone="orange" />
            <StatCard label="In progress" value={stats.progress} icon="filter" tone="purple" />
            <StatCard label="Resolved" value={stats.resolved} icon="check" tone="green" />
          </section>

          <section className="ticket-panel" id="tickets">
            <div className="panel-heading">
              <div>
                <h2>All tickets <span className="result-count">{stats.total}</span></h2>
                <p>Manage and keep track of your support requests.</p>
              </div>
              <button className="secondary-button" onClick={() => loadTickets()} aria-label="Refresh tickets">
                <span className={loading ? 'refresh-icon spinning' : 'refresh-icon'}>↻</span> Refresh
              </button>
            </div>

            <div className="toolbar">
              <label className="search-box">
                <Icon name="search" size={18} />
                <input
                  type="search"
                  placeholder="Search tickets..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Search tickets"
                />
                <kbd>⌘ K</kbd>
              </label>
              <label className="filter-control">
                <Icon name="filter" size={16} />
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
                  <option>All statuses</option>
                  {STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
              <label className="filter-control">
                <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filter by priority">
                  <option>All priorities</option>
                  {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
                </select>
              </label>
            </div>

            {error && <div className="inline-error" role="alert">{error}</div>}

            <div className="ticket-table-wrap">
              <table className="ticket-table">
                <thead>
                  <tr><th>Ticket</th><th>Requester</th><th>Priority</th><th>Status</th><th>Created</th><th aria-label="Actions" /></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td className="table-message" colSpan="6">Loading tickets…</td></tr>
                  ) : tickets.length === 0 ? (
                    <tr>
                      <td className="empty-state" colSpan="6">
                        <span className="empty-icon"><Icon name="inbox" size={25} /></span>
                        <strong>{error ? 'Tickets are unavailable' : 'No tickets found'}</strong>
                        <span>{error ? 'Check that the API and database are running.' : 'Try a different search or create your first ticket.'}</span>
                        {!error && <button className="text-button" onClick={() => { setError(''); setShowCreate(true) }}>Create a ticket <Icon name="arrow" size={15} /></button>}
                      </td>
                    </tr>
                  ) : tickets.map((ticket) => (
                    <tr key={ticket._id}>
                      <td>
                        <button className="ticket-title-button" onClick={() => setSelectedTicket(ticket)}>
                          <span className="ticket-id">#{ticket._id.slice(-6).toUpperCase()}</span>
                          <strong>{ticket.title}</strong>
                          <span className="ticket-category">{ticket.category}</span>
                        </button>
                      </td>
                      <td><div className="requester"><span className="requester-avatar">{initials(ticket.requester)}</span><span><strong>{ticket.requester}</strong><small>{ticket.email}</small></span></div></td>
                      <td><span className={`priority priority-${ticket.priority.toLowerCase()}`}><i />{ticket.priority}</span></td>
                      <td>
                        <select
                          className={`status-select status-${ticket.status.toLowerCase().replaceAll(' ', '-')}`}
                          aria-label={`Status for ${ticket.title}`}
                          value={ticket.status}
                          onChange={(event) => updateStatus(ticket._id, event.target.value)}
                        >
                          {STATUSES.map((status) => <option key={status}>{status}</option>)}
                        </select>
                      </td>
                      <td className="date-cell">{formatDate(ticket.createdAt)}</td>
                      <td><button className="icon-button delete-button" aria-label={`Delete ${ticket.title}`} onClick={() => deleteTicket(ticket._id)}><Icon name="trash" size={17} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span>Showing <strong>{tickets.length}</strong> {tickets.length === 1 ? 'ticket' : 'tickets'}</span>
              <span className="footer-note"><span className="online-dot" /> Live data</span>
            </div>
          </section>
          <footer className="page-footer">© {now.getFullYear()} HelpDesk. Built for better support.</footer>
        </div>
      </main>

      {showCreate && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreate(false) }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-heading">
            <div className="modal-heading">
              <div><span className="modal-icon"><Icon name="plus" /></span><div><h2 id="create-heading">Create a ticket</h2><p>Share the details and we’ll take it from here.</p></div></div>
              <button className="icon-button" aria-label="Close dialog" onClick={() => setShowCreate(false)}><Icon name="close" /></button>
            </div>
            <form className="ticket-form" onSubmit={createTicket}>
              <label>Subject<input required maxLength="160" placeholder="What can we help with?" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
              <label>Description<textarea required maxLength="5000" rows="4" placeholder="Add a few details about your request…" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
              <div className="form-grid">
                <label>Requester<input required maxLength="100" placeholder="Full name" value={form.requester} onChange={(event) => setForm({ ...form, requester: event.target.value })} /></label>
                <label>Email<input required type="email" maxLength="254" placeholder="name@company.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
              </div>
              <div className="form-grid">
                <label>Category<input maxLength="60" placeholder="e.g. Billing" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /></label>
                <label>Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
              </div>
              {error && <div className="inline-error" role="alert">{error}</div>}
              <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowCreate(false)}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? 'Creating…' : <><Icon name="plus" size={17} /> Create ticket</>}</button></div>
            </form>
          </section>
        </div>
      )}

      {selectedTicket && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTicket(null) }}>
          <section className="modal-card detail-card" role="dialog" aria-modal="true" aria-labelledby="detail-heading">
            <div className="modal-heading">
              <div><span className="ticket-id">TICKET #{selectedTicket._id.slice(-6).toUpperCase()}</span><h2 id="detail-heading">{selectedTicket.title}</h2></div>
              <button className="icon-button" aria-label="Close dialog" onClick={() => setSelectedTicket(null)}><Icon name="close" /></button>
            </div>
            <div className="detail-meta"><span className={`priority priority-${selectedTicket.priority.toLowerCase()}`}><i />{selectedTicket.priority} priority</span><span>{selectedTicket.category}</span><span>Created {formatDate(selectedTicket.createdAt)}</span></div>
            <div className="detail-description">{selectedTicket.description}</div>
            <div className="detail-requester"><div className="requester-avatar large">{initials(selectedTicket.requester)}</div><div><strong>{selectedTicket.requester}</strong><a href={`mailto:${selectedTicket.email}`}>{selectedTicket.email}</a></div></div>
            <div className="detail-actions"><label>Ticket status<select className={`status-select status-${selectedTicket.status.toLowerCase().replaceAll(' ', '-')}`} value={selectedTicket.status} onChange={(event) => updateStatus(selectedTicket._id, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label><button className="secondary-button danger-button" onClick={() => deleteTicket(selectedTicket._id)}><Icon name="trash" size={16} /> Delete ticket</button></div>
          </section>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon name={icon} size={19} /></div>
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong></div>
      <span className={`stat-accent ${tone}`} />
    </article>
  )
}

export default App
