/**
 * @module frontend/src/components/UtilityRail
 * @description Vertical utility navigation rail.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Avatar } from './Avatar'
import { MessageIcon } from './Icons'
import ProfileMenu from './ProfileMenu'


export default function UtilityRail() {
  const { lastChat } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <aside className="rail">
        <nav className="rail__nav" aria-label="Primary">
          <Link className="rail__btn rail__btn--active" to={lastChat} aria-label="Messages">
            <MessageIcon />
          </Link>
        </nav>
        <button className="rail__profile" onClick={() => setMenuOpen(true)} aria-label="Your profile menu">
          <Avatar kind="user" size={36} />
        </button>
      </aside>
      {menuOpen && <ProfileMenu onClose={() => setMenuOpen(false)} />}
    </>
  )
}
