import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { AuthUser } from '../types';
import { authApi } from '../services/apiService';

interface AuthContextValue {
    user: AuthUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, fullName: string, role: string) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('finwell_user');
        const token = localStorage.getItem('finwell_token');
        if (stored && token) {
            setUser({ ...JSON.parse(stored), token });
        }
        setLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        const res = await authApi.login(email, password);
        const { access_token, role, full_name, is_pan_verified } = res.data;
        const authUser: AuthUser = { email, full_name, role, token: access_token, is_pan_verified };
        localStorage.setItem('finwell_token', access_token);
        localStorage.setItem('finwell_user', JSON.stringify({ email, full_name, role, is_pan_verified }));
        setUser(authUser);
    };

    const refreshUser = async () => {
        try {
            const res = await authApi.me();
            const { email, full_name, role, is_pan_verified } = res.data;
            const token = localStorage.getItem('finwell_token') || '';
            const authUser: AuthUser = { email, full_name, role, token, is_pan_verified };
            localStorage.setItem('finwell_user', JSON.stringify({ email, full_name, role, is_pan_verified }));
            setUser(authUser);
        } catch (err) {
            console.error('Failed to refresh user', err);
        }
    };

    const register = async (email: string, password: string, fullName: string, role: string) => {
        await authApi.register(email, password, fullName, role);
        await login(email, password);
    };

    const logout = () => {
        localStorage.removeItem('finwell_token');
        localStorage.removeItem('finwell_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
