import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check current session on mount
  useEffect(() => {
    let isMounted = true;
    async function checkSession() {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data?.user) {
            setUser({ uid: data.user.id, email: data.user.email });
            setUserProfile(data.user);
          }
        }
      } catch {
        // Offline or server not yet started
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    checkSession();
    return () => { isMounted = false; };
  }, []);

  const login = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Invalid email or password.');
    }
    const loggedUser = data.user || { email, role: 'contractor' };
    setUser({ uid: loggedUser.id || 'usr_1', email: loggedUser.email });
    setUserProfile(loggedUser);
    return loggedUser;
  };

  const signup = async (email, password, profileData = {}) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        email,
        password,
        name: profileData.name || email.split('@')[0],
        role: profileData.role || 'contractor',
        contractorType: profileData.contractorType || 'local',
        companyName: profileData.companyName,
        phone: profileData.phone,
        city: profileData.city,
        trade: profileData.trade
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create account.');
    }
    const createdUser = data.user || { email, role: profileData.role || 'contractor' };
    setUser({ uid: createdUser.id || 'usr_1', email: createdUser.email });
    setUserProfile(createdUser);
    return createdUser;
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {}
    setUser(null);
    setUserProfile(null);
  };

  const value = {
    user,
    userProfile,
    loading,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
