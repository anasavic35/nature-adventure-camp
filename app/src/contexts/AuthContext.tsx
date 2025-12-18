import React, { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "../lib/apiClient";

interface User {
  id: string;
  email?: string;
  [key: string]: any;
}

interface Session {
  access_token: string;
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    // Get initial session
    apiClient.getSession()
      .then(({ session, user }) => {
        if (!isMounted) return;

        setSession(session);
        setUser(user ?? null);
        if (session?.access_token) {
          apiClient.setAuthToken(session.access_token);
        }
        setLoading(false);
      })
      .catch((error) => {
        if (!isMounted) return;
        console.error("Error getting session:", error);
        setSession(null);
        setUser(null);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { user, session } = await apiClient.signIn(email, password);
      setUser(user);
      setSession(session);
      if (session?.access_token) {
        apiClient.setAuthToken(session.access_token);
      }
      return { error: null };
    } catch (error: any) {
      console.error("Sign in error:", error);
      return { error: error.message || "Sign in failed" };
    }
  };

  const signOut = async () => {
    try {
      await apiClient.signOut();
    } catch (error) {
      console.error("SignOut error:", error);
    } finally {
      // Always clear local state
      setSession(null);
      setUser(null);
    }
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
