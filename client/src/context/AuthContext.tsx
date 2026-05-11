import React, { createContext, useContext, useState, useEffect } from 'react';

interface UserPayload {
  token: string;
  driverId: string;
  name: string;
}

interface AuthContextType {
  user: UserPayload | null;
  login: (token: string, driverId: string, name: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const driverId = localStorage.getItem('driverId');
    const name = localStorage.getItem('name');

    if (token && driverId) {
      setUser({ token, driverId, name: name || '' });
    }

    setIsLoading(false);
  }, []);

  const login = (token: string, driverId: string, name: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('driverId', driverId);
    localStorage.setItem('name', name);
    setUser({ token, driverId, name });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('driverId');
    localStorage.removeItem('name');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
