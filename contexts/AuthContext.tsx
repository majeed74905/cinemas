
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password?: string) => boolean;
  logout: () => void;
  register: (userDetails: Omit<User, 'role'> & { password?: string }) => { success: boolean, message: string };
  getAllUsers: () => User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
        const storedUser = localStorage.getItem('currentUser');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        return null;
    }
  });

  // Helper to get users from localStorage
  const getUsers = (): (User & {password: string})[] => {
     try {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
     } catch (e) {
        return [];
     }
  };

  // Helper to save users to localStorage
  const setUsers = (users: (User & {password: string})[]) => {
      localStorage.setItem('users', JSON.stringify(users));
  };


  useEffect(() => {
    try {
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
    } catch (error) {
        console.error("Failed to set user in localStorage", error);
    }
  }, [currentUser]);

  const login = (email: string, password?: string): boolean => {
    // In this demo, any non-empty password is fine.
    // A real app would hash and compare passwords.
    if (!password) return false; 

    const users = getUsers();
    const userExists = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    const role = email.toLowerCase() === 'admin@bmscinemas.com' ? 'admin' : 'user';

    // Special case for admin or if user exists in our mock DB
    if (email.toLowerCase() === 'admin@bmscinemas.com' || userExists) {
      const userToLogin: User = userExists 
        ? { email: userExists.email, name: userExists.name, phone: userExists.phone, role: userExists.role }
        : { email, name: 'Admin', phone: 'N/A', role };
      
      setCurrentUser(userToLogin);
      return true;
    }
    
    return false;
  };

  const register = (userDetails: Omit<User, 'role'> & { password?: string }): { success: boolean, message: string } => {
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === userDetails.email.toLowerCase())) {
        return { success: false, message: 'An account with this email already exists.' };
    }

    // FIX: Explicitly type `role` to prevent TypeScript from widening it to `string`.
    // This ensures `userToLogin` has the correct type `User` and can be passed to `setCurrentUser`.
    const role: 'user' | 'admin' = userDetails.email.toLowerCase() === 'admin@bmscinemas.com' ? 'admin' : 'user';
    const newUser = { ...userDetails, role };

    setUsers([...users, newUser as User & { password: string }]);
    
    const { password, ...userToLogin } = newUser;
    setCurrentUser(userToLogin);

    return { success: true, message: 'Registration successful!' };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const getAllUsers = (): User[] => {
    const storedUsers = getUsers();
    // Don't expose password to the components
    return storedUsers.map(({ password, ...user }) => user);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, register, getAllUsers }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
