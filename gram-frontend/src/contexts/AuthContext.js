import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// Axios baseURL is configured globally in src/index.js via REACT_APP_API_URL

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Set up axios interceptor for auth token
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  // Check if user is logged in on app start
  useEffect(() => {
    const verifyToken = async () => {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      
      if (token) {
        try {
          // If using fallback token, get user from localStorage
          if (token.startsWith('fallback-token-')) {
            initializeAdminUser();
            const userData = localStorage.getItem('user');
            if (userData) {
              setUser(JSON.parse(userData));
            }
          } else {
            // Try backend verification
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            const response = await axios.get('/api/auth/verify');
            
            if (response.data.success) {
              setUser(response.data.user);
            } else {
              localStorage.removeItem('authToken');
              delete axios.defaults.headers.common['Authorization'];
            }
          }
        } catch (err) {
          console.error('Token verification failed:', err);
          // If backend is down but we have a fallback token, try localStorage
          if (token.startsWith('fallback-token-')) {
            const userData = localStorage.getItem('user');
            if (userData) {
              setUser(JSON.parse(userData));
            }
          } else {
            localStorage.removeItem('authToken');
            delete axios.defaults.headers.common['Authorization'];
          }
        }
      }
      setLoading(false);
    };

    verifyToken();
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      
      // Validate input
      if (!email || !password) {
        return { success: false, error: 'Please enter email and password' };
      }

      const response = await axios.post('/api/auth/login', {
        email,
        password
      });

      if (response.data.success) {
        const { token, user } = response.data;
        
        // Store token and set up axios header
        localStorage.setItem('authToken', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser(user);
        return { success: true };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle different types of errors
      if (error.code === 'ECONNREFUSED' || 
          error.message.includes('Network Error') || 
          error.response?.status === 404 ||
          error.response?.status === 500) {
        // Fallback to localStorage if backend is not available
        console.warn('Backend not available, using localStorage fallback');
        return await loginFallback(email, password);
      }
      
      const errorMessage = error.response?.data?.error || 'Login failed. Please try again.';
      setError(errorMessage);
      return { 
        success: false, 
        error: errorMessage
      };
    }
  };

  const signup = async (userData) => {
    try {
      setError(null);
      
      // Validate required fields
      if (!userData.email || !userData.password || !userData.name) {
        return { success: false, error: 'Please fill all required fields' };
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        return { success: false, error: 'Please enter a valid email address' };
      }

      // Validate password length
      if (userData.password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long' };
      }

      const response = await axios.post('/api/auth/signup', userData);

      if (response.data.success) {
        const { token, user } = response.data;
        
        // Store token and set up axios header
        localStorage.setItem('authToken', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser(user);
        return { success: true };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Signup error:', error);
      
      // Handle different types of errors
      if (error.code === 'ECONNREFUSED' || 
          error.message.includes('Network Error') || 
          error.response?.status === 404 ||
          error.response?.status === 500) {
        // Fallback to localStorage if backend is not available
        console.warn('Backend not available, using localStorage fallback');
        return await signupFallback(userData);
      }
      
      const errorMessage = error.response?.data?.error || 'Signup failed. Please try again.';
      setError(errorMessage);
      return { 
        success: false, 
        error: errorMessage
      };
    }
  };

  // Initialize admin user if not exists
  const initializeAdminUser = () => {
    const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const adminExists = storedUsers.find(u => u.email === 'admin@gramseva.com');
    
    if (!adminExists) {
      const adminUser = {
        _id: 'admin-001',
        name: 'System Administrator',
        email: 'admin@gramseva.com',
        password: 'admin123',
        phone: '',
        village: '',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      
      const updatedUsers = [...storedUsers, adminUser];
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
    }
  };

  // Fallback login function for when backend is not available
  const loginFallback = async (email, password) => {
    try {
      initializeAdminUser(); // Ensure admin user exists
      
      const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const existingUser = storedUsers.find(u => u.email === email && u.password === password);
      
      if (existingUser) {
        const { password: _, ...userWithoutPassword } = existingUser;
        localStorage.setItem('authToken', `fallback-token-${existingUser._id}`);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        setUser(userWithoutPassword);
        return { success: true };
      }
      
      return { success: false, error: 'Invalid email or password' };
    } catch (error) {
      console.error('Fallback login error:', error);
      return { 
        success: false, 
        error: 'Login failed. Please try again.' 
      };
    }
  };

  // Fallback signup function for when backend is not available
  const signupFallback = async (userData) => {
    try {
      // Check if user already exists in localStorage
      const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const existingUser = storedUsers.find(u => u.email === userData.email);
      
      if (existingUser) {
        return { success: false, error: 'User with this email already exists' };
      }

      // Create new user
      const newUser = {
        _id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
        password: userData.password, // In fallback mode, store as-is
        phone: userData.phone || '',
        village: userData.village || '',
        role: userData.role || 'citizen',
        createdAt: new Date().toISOString()
      };

      // Save to localStorage
      const updatedUsers = [...storedUsers, newUser];
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));

      // Login the user automatically
      const { password: _, ...userWithoutPassword } = newUser;
      localStorage.setItem('authToken', `fallback-token-${newUser._id}`);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      
      setUser(userWithoutPassword);
      return { success: true };
    } catch (error) {
      console.error('Fallback signup error:', error);
      return { 
        success: false, 
        error: 'Signup failed. Please try again.' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setError(null);
  };

  const updateProfile = async (profileData) => {
    try {
      setError(null);
      
      if (!user) {
        return { success: false, error: 'No user logged in' };
      }

      const response = await axios.put('/api/auth/profile', profileData);

      if (response.data.success) {
        setUser(response.data.user);
        return { success: true };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Profile update error:', error);
      const errorMessage = error.response?.data?.error || 'Profile update failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isAuthority: user?.role === 'authority' || user?.role === 'admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};