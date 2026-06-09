import { useCallback, useEffect, useState } from 'react';
import { isAuthenticated, setAuthenticated, verifyPassword } from '../utils/letterHelpers';

/** Manages password gate session state */
export function useAuth() {
  const [authenticated, setAuthState] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setAuthState(isAuthenticated());
    setChecked(true);
  }, []);

  const login = useCallback((password: string): boolean => {
    const valid = verifyPassword(password);
    if (valid) {
      setAuthenticated(true);
      setAuthState(true);
    }
    return valid;
  }, []);

  const logout = useCallback(() => {
    setAuthenticated(false);
    setAuthState(false);
  }, []);

  return { authenticated, checked, login, logout };
}
