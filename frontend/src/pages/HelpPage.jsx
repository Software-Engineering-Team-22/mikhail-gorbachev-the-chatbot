/**
 * @module frontend/src/pages/HelpPage
 * @description Frequently asked questions and help page.
 */
import { AccountHeader, BackButton, PrivacyFooter } from '../components/Chrome'

const FAQS = [
  {
    q: 'Who am I talking to?',
    a: 'Gorbachev is an AI historical simulation, not the real person. Responses may be inaccurate; check important facts.',
  },
  {
    q: 'How do I start?',
    a: 'Type a message and choose Send. Use New conversation when you want to start over.',
  },
  {
    q: 'Why sign in?',
    a: 'Sign in to access saved conversations and account settings. Your history stays hidden while signed out.',
  },
  {
    q: 'How do I delete history?',
    a: 'Open History, select any number of items, then choose Delete. Confirm the selection count before deleting. This cannot be undone.',
  },
]

export default function HelpPage() {
  return (
    <div className="account-layout">
      <AccountHeader showHelp={false} />
      <main className="account-main">
        <div className="narrow">
          <BackButton className="back" />
          <div className="intro intro--help">
            <h1>Help &amp; FAQs</h1>
            <p className="muted">How conversations, history and your account work.</p>
          </div>
          <div className="faq">
            {FAQS.map((f) => (
              <div key={f.q}>
                <h2>{f.q}</h2>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <PrivacyFooter />
    </div>
  )
}
