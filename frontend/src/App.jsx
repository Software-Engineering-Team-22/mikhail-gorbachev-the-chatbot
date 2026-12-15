/**
 * @module frontend/src/App
 * @description Defines the application's top-level routes.
 */
import { Navigate, Route, Routes } from 'react-router-dom'
import ChatPage from './pages/ChatPage'
import HistoryPage from './pages/HistoryPage'
import AccountPage from './pages/AccountPage'
import SignInPage from './pages/SignInPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import HelpPage from './pages/HelpPage'
import SignedInLayout from './components/SignedInLayout'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ChatPage />} />
      <Route path="/chat/:id" element={<ChatPage />} />
      <Route
        path="/history"
        element={
          <SignedInLayout>
            <HistoryPage />
          </SignedInLayout>
        }
      />
      <Route
        path="/account"
        element={
          <SignedInLayout>
            <AccountPage />
          </SignedInLayout>
        }
      />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/help" element={<HelpPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
