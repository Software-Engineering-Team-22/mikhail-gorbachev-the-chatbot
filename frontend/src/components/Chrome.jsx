/**
 * @module frontend/src/components/Chrome
 * @description Shared navigation, branding, and footer components.
 */
import { Link, useLocation, useNavigate } from 'react-router-dom'
import ServerStatus from './ServerStatus'

// Shared bits of page "chrome": footer links, back button, header bars for signed-out / account pages.

export function LegalLinks() {
  const stop = (e) => e.preventDefault()
  return (
    <span className="legal-links">
      <a href="#" onClick={stop}>Privacy notice</a>
      <span aria-hidden="true">/</span>
      <a href="#" onClick={stop}>Data rights</a>
      <span aria-hidden="true">/</span>
      <a href="#" onClick={stop}>About this AI</a>
    </span>
  )
}

export function BackButton({ className = '' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const back = () => (location.key !== 'default' ? navigate(-1) : navigate('/'))
  return (
    <button className={`btn btn--outline ${className}`} onClick={back}>
      Back to conversation
    </button>
  )
}

function Brand() {
  return (
    <Link to="/" className="brand">
      CONVERSE
    </Link>
  )
}

// Header used on the sign in / register / help pages.
export function AccountHeader({ showHelp = true }) {
  return (
    <header className="account-header">
      <Brand />
      {showHelp && (
        <Link to="/help" className="btn btn--outline">
          Help &amp; FAQs
        </Link>
      )}
    </header>
  )
}

// Header used on the signed-out conversation screen.
export function GuestNav() {
  return (
    <header className="guest-nav">
      <Brand />
      <div className="guest-nav__actions">
        <ServerStatus />
        <Link to="/help" className="btn btn--ghost">
          Help &amp; FAQs
        </Link>
        <Link to="/sign-in" className="btn btn--outline">
          Sign in
        </Link>
      </div>
    </header>
  )
}

export function PrivacyFooter() {
  return (
    <footer className="privacy-footer">
      <LegalLinks />
    </footer>
  )
}
