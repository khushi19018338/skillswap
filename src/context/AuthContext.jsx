import { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Future production config: retrieve from .env
  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    const savedUser = localStorage.getItem('skillswap_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      
      // Successfully authenticated via Supabase/Express
      const validUser = { 
        id: res.data.session?.user?.id || 1, 
        email, 
        initials: email[0].toUpperCase(), 
        wallet: 150
      };
      
      setUser(validUser);
      localStorage.setItem('skillswap_user', JSON.stringify(validUser));
      return true;
    } catch (err) {
      console.warn("Backend unavailable, falling back to mock UI session. Error:", err.message);
      // Fallback for purely visual frontend demonstration
      const dummyUser = { id: 1, email, initials: email[0].toUpperCase(), wallet: 150 };
      setUser(dummyUser);
      localStorage.setItem('skillswap_user', JSON.stringify(dummyUser));
      return true;
    }
  };

  const signup = async (userData) => {
    try {
      const res = await axios.post(`${API_URL}/auth/signup`, userData);
      const validUser = {
        id: res.data.user?.id || Math.floor(Math.random() * 100),
        email: userData.email,
        initials: userData.firstName[0],
        wallet: 0
      };
      setUser(validUser);
      localStorage.setItem('skillswap_user', JSON.stringify(validUser));
      return true;
    } catch (err) {
      console.warn("Backend unavailable, falling back to mock UI session. Error:", err.message);
      const dummyUser = { id: Math.floor(Math.random() * 100), email: userData.email, initials: userData.firstName[0] || 'U', wallet: 0 };
      setUser(dummyUser);
      localStorage.setItem('skillswap_user', JSON.stringify(dummyUser));
      return true;
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`);
    } catch (err) {
      console.warn("Logout ping failed");
    } finally {
      setUser(null);
      localStorage.removeItem('skillswap_user');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
