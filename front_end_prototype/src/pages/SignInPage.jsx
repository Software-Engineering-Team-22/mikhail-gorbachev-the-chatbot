import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { AccountHeader, BackButton, PrivacyFooter } from '../components/Chrome'

export default function SignInPage() {
  const { user, signIn } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (user) return <Navigate to="/" replace />

  // Fake sign in: any email address + any password works.
  const submit = (e) => {
    e.preventDefault()
    if (!email.includes('@') || !password) {
      setError('Enter a valid email address and your password.')
      return
    }
    signIn(email.trim())
    navigate('/')
  }

  return (
    <div className="account-layout">
      <AccountHeader />
      <main className="account-main">
        <div className="narrow">
          <BackButton className="back" />
          <div className="intro">
            <p className="eyebrow">YOUR ACCOUNT</p>
            <h1>Sign in</h1>
            <p className="muted">Access saved conversations and account settings.</p>
          </div>

          <form className="card form" onSubmit={submit} noValidate>
            <label className="field">
              <span>Email address</span>
              <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </label>
            {error && <p className="form__error" role="alert">{error}</p>}
            <a href="#" className="form__forgot" onClick={(e) => e.preventDefault()}>
              Forgot your password?
            </a>
            <button type="submit" className="btn btn--primary btn--block">
              Sign in
            </button>
          </form>

          <p className="switch">
            Don’t have an account? <Link to="/register">Register</Link>
          </p>
          <p className="muted muted--small">Your history stays hidden until you sign in.</p>
        </div>
      </main>
      <PrivacyFooter />
    </div>
  )
}
