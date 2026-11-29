import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { AccountHeader, BackButton, PrivacyFooter } from '../components/Chrome'

export default function RegisterPage() {
  const { user, register } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  if (user) return <Navigate to="/" replace />

  // Fake registration: nothing is sent anywhere.
  const submit = (e) => {
    e.preventDefault()
    if (!email.includes('@')) return setError('Enter a valid email address.')
    if (password.length < 4) return setError('Choose a password with at least 4 characters.')
    if (password !== confirm) return setError('The two passwords do not match.')
    register(email.trim())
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
            <h1>Create your account</h1>
            <p className="muted">Save your conversations and manage your account.</p>
          </div>

          <form className="card form" onSubmit={submit} noValidate>
            <label className="field">
              <span>Email address</span>
              <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input type="password" placeholder="Re-enter your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </label>
            {error && <p className="form__error" role="alert">{error}</p>}
            <button type="submit" className="btn btn--primary btn--block">
              Create account
            </button>
          </form>

          <p className="switch">
            Already have an account? <Link to="/sign-in">Sign in</Link>
          </p>
        </div>
      </main>
      <PrivacyFooter />
    </div>
  )
}
