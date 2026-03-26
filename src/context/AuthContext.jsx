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
      
      const userId = res.data.user?.id || res.data.session?.user?.id;
      if (!userId) {
        throw new Error("Could not retrieve user session. Your email might need confirmation, or login failed.");
      }
      
      const validUser = { 
        id: userId, 
        email, 
        initials: email[0].toUpperCase(), 
        wallet: 150
      };
      
      setUser(validUser);
      localStorage.setItem('skillswap_user', JSON.stringify(validUser));
      return true;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      throw new Error(errorMsg);
    }
  };

  const signup = async (userData) => {
    try {
      const res = await axios.post(`${API_URL}/auth/signup`, userData);
      const userId = res.data.user?.id;
      if (!userId) {
        throw new Error("Registration succeeded but no User ID was returned.");
      }
      const validUser = {
        id: userId,
        email: userData.email,
        initials: userData.firstName[0],
        wallet: 0
      };
      setUser(validUser);
      localStorage.setItem('skillswap_user', JSON.stringify(validUser));
      return true;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      throw new Error(errorMsg);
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
