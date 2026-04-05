import { createContext, useContext, useEffect, useState } from 'react';
import { clearToken, getToken, getMe, login as loginApi, setToken } from './api';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadCurrentUser() {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const payload = await getMe();
        setUser(payload);
      } catch (err) {
        clearToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadCurrentUser();
  }, []);

  async function login(email, password) {
    setError(null);
    try {
      const result = await loginApi(email, password);
      setToken(result.token);
      setUser(result.user);
      return result.user;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    }
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
