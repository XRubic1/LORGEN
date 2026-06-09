import { PasswordGate } from './components/PasswordGate';
import { ReleaseLetterForm } from './components/ReleaseLetterForm';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { authenticated, checked, login, logout } = useAuth();

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!authenticated) {
    return <PasswordGate onLogin={login} />;
  }

  return <ReleaseLetterForm onLogout={logout} />;
}
