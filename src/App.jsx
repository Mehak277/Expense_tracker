import { AuthProvider, useAuth } from './features/auth/context/AuthContext'
import AuthPage from './features/auth/components/AuthPage'
import ExpenseDashboard from './features/expenses/components/ExpenseDashboard'

function AppContent() {
  const { user } = useAuth()
  return user ? <ExpenseDashboard /> : <AuthPage />
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
