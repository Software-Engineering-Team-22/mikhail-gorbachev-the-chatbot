/**
 * @module frontend/src/components/ProfileMenu
 * @description Signed-in profile menu and sign-out controls.
 */
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function ProfileMenu({ onClose }) {
  const { signOut } = useApp()
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const go = (path) => {
    onClose()
    navigate(path)
  }

  return (
    <>
      <div className="overlay-dismiss" onClick={onClose} />
      <div className="profile-menu" role="menu">
        <button role="menuitem" className="profile-menu__item" onClick={() => go('/help')}>
          Help &amp; FAQs
        </button>
        <button role="menuitem" className="profile-menu__item" onClick={() => go('/account')}>
          Settings
        </button>
        <div className="profile-menu__divider" />
        <button
          role="menuitem"
          className="profile-menu__item"
          onClick={() => {
            onClose()
            signOut()
            navigate('/')
          }}
        >
          Log out
        </button>
      </div>
    </>
  )
}
