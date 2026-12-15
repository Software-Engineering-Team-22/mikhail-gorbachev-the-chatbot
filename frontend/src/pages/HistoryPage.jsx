/**
 * @module frontend/src/pages/HistoryPage
 * @description Conversation history search and deletion page.
 */
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { formatWhen, plural } from '../utils'
import { BackButton, LegalLinks } from '../components/Chrome'
import { SearchIcon } from '../components/Icons'
import Checkbox from '../components/Checkbox'
import ConfirmDialog from '../components/ConfirmDialog'

export default function HistoryPage() {
  const { conversations, deleteConversations } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(() => new Set())
  const [confirming, setConfirming] = useState(false)
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState(false)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...conversations]
      .filter((c) => c.title.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }, [conversations, query])

  const selectedIds = conversations.filter((c) => selected.has(c.id)).map((c) => c.id)
  const count = selectedIds.length
  const allVisibleSelected = visible.length > 0 && visible.every((c) => selected.has(c.id))
  const someVisibleSelected = visible.some((c) => selected.has(c.id))
  const selectAllState = allVisibleSelected ? 'checked' : someVisibleSelected ? 'mixed' : 'unchecked'

  const toggle = (id) => {
    setNotice('')
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setNotice('')
    setSelected((prev) => {
      const next = new Set(prev)
      if (allVisibleSelected) visible.forEach((c) => next.delete(c.id))
      else visible.forEach((c) => next.add(c.id))
      return next
    })
  }

  const confirmDelete = async () => {
    if (deleting) return
    setDeleting(true)
    setNotice('')
    try {
      await deleteConversations(selectedIds)
      setNotice(`✓  ${plural(count, 'conversation')} deleted.`)
      setSelected(new Set())
      setConfirming(false)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not delete conversations.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page-inner page-inner--history">
      <div className="page-heading">
        <div>
          <h1>Your conversation history</h1>
          <p className="muted">Open a conversation to continue, or select one or more to delete.</p>
        </div>
        <BackButton />
      </div>

      <label className="search">
        <SearchIcon />
        <input
          type="search"
          placeholder="Search your conversations"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="search__count">{plural(visible.length, 'conversation')}</span>
      </label>

      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}

      <div className="list">
        <div className="list__toolbar">
          <Checkbox state={selectAllState} onChange={toggleAll} label="Select all" />
          <span className="list__selectall">Select all ({visible.length})</span>
          <span className="list__selected">{count > 0 ? `${count} selected` : ''}</span>
          {count > 0 && (
            <button className="link-btn" onClick={() => setSelected(new Set())}>
              Clear selection
            </button>
          )}
          <button className="btn btn--primary" disabled={count === 0} onClick={() => setConfirming(true)}>
            {count > 0 ? `Delete ${plural(count, 'conversation')}` : 'Delete selected'}
          </button>
        </div>

        {visible.map((c) => {
          const isSelected = selected.has(c.id)
          return (
            <div key={c.id} className={`list__row${isSelected ? ' list__row--selected' : ''}`}>
              <Checkbox
                state={isSelected ? 'checked' : 'unchecked'}
                onChange={() => toggle(c.id)}
                label={`Select ${c.title}`}
              />
              <button className="list__title" onClick={() => navigate(`/chat/${c.id}`)}>
                {c.title}
              </button>
              <span className="list__meta">
                {formatWhen(c.updatedAt)} · {plural(c.messages.length, 'message')}
              </span>
            </div>
          )
        })}

        {visible.length === 0 && (
          <p className="list__empty">{query ? 'No conversations match your search.' : 'You have no saved conversations.'}</p>
        )}
      </div>

      <footer className="page-footer">
        <span>History saved to your account</span>
        <LegalLinks />
      </footer>

      {confirming && (
        <ConfirmDialog
          title={`Delete ${plural(count, 'conversation')}?`}
          confirmLabel={deleting ? 'Deleting…' : 'Delete'}
          onConfirm={confirmDelete}
          onCancel={() => !deleting && setConfirming(false)}
        >
          <p>Are you sure you want to delete {count === 1 ? 'this conversation' : `these ${count} conversations`}?</p>
          <p>This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </div>
  )
}
