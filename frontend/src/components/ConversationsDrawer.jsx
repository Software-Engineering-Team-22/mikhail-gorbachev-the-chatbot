/**
 * @module frontend/src/components/ConversationsDrawer
 * @description Drawer listing saved conversations and create controls.
 */
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { PlusIcon } from './Icons'

export default function ConversationsDrawer() {
  const { conversations } = useApp()
  const { id } = useParams()
  const navigate = useNavigate()
  const sorted = [...conversations].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

  return (
    <aside className="drawer" aria-label="Conversations">
      <button className="drawer__new" onClick={() => navigate('/')}>
        <PlusIcon />
        New conversation
      </button>
      <div className="drawer__saved">
        <div className="drawer__heading">
          <span>History</span>
          <Link to="/history">Manage</Link>
        </div>
        {sorted.map((c) => (
          <Link key={c.id} to={`/chat/${c.id}`} className={`drawer__item${c.id === id ? ' drawer__item--active' : ''}`}>
            {c.title}
          </Link>
        ))}
        {sorted.length === 0 && <p className="drawer__empty">No saved conversations yet.</p>}
      </div>
    </aside>
  )
}
