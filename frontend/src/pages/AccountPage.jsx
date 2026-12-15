/**
 * @module frontend/src/pages/AccountPage
 * @description Account preferences and sign-out page.
 */
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { BackButton, LegalLinks } from '../components/Chrome'

export default function AccountPage() {
  const { user, textSize, setTextSize, signOut } = useApp()
  const navigate = useNavigate()

  const option = (value, label) => (
    <button
      className={`segmented__btn${textSize === value ? ' segmented__btn--on' : ''}`}
      aria-pressed={textSize === value}
      onClick={() => setTextSize(value)}
    >
      {label}
      {textSize === value ? ' ✓' : ''}
    </button>
  )

  return (
    <div className="page-inner">
      <div className="page-heading">
        <div>
          <h1>Account settings</h1>
          <p className="muted">Signed in{user ? ` as ${user.email}` : ''} · Manage your history and reading preferences</p>
        </div>
        <BackButton />
      </div>

      <section className="card card--stack">
        <div className="card__row">
          <div>
            <h2>Reading preferences</h2>
            <p className="muted">Text size</p>
          </div>
          <div className="segmented" role="group" aria-label="Text size">
            {option('standard', 'Standard')}
            {option('large', 'Large')}
          </div>
        </div>
        <div className="preview">
          <span className="preview__label">PREVIEW</span>
          <p className="preview__text">
            Peaceful protests and a changing political climate helped bring down the Berlin Wall.
          </p>
        </div>
      </section>

      <section className="card">
        <div className="card__row">
          <div>
            <h2>Conversation history</h2>
            <p className="muted">Open, continue or delete saved conversations.</p>
          </div>
          <Link className="btn btn--outline" to="/history">
            Manage history
          </Link>
        </div>
      </section>

      <section className="card">
        <div className="card__row">
          <div>
            <h2>Your session</h2>
            <p className="muted">Sign out to hide your history on this device.</p>
          </div>
          <button
            className="btn btn--outline"
            onClick={() => {
              signOut()
              navigate('/')
            }}
          >
            Sign out
          </button>
        </div>
      </section>

      <section className="card card--quiet">
        <div className="card__row">
          <div>
            <h3>Questions about your account?</h3>
            <p className="muted muted--small">How conversations, history and your account work.</p>
          </div>
          <Link className="btn btn--outline" to="/help">
            Help &amp; FAQs
          </Link>
        </div>
      </section>

      <footer className="page-footer page-footer--end">
        <LegalLinks />
      </footer>
    </div>
  )
}
