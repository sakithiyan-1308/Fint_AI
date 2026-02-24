import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Shield, TrendingUp, Eye, EyeOff, AlertCircle, Loader2, UserCheck } from 'lucide-react';

export default function LoginPage() {
    const { login, register } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState<'customer' | 'rm'>('customer');
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const fillDemo = (type: 'customer' | 'rm') => {
        setEmail(type === 'rm' ? 'rm@demo.com' : 'arjun@demo.com');
        setPassword(type === 'rm' ? 'rm123' : 'demo123');
        setRole(type);
        setIsLogin(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await register(email, password, fullName, role);
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
            setError(msg || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4"
            style={{ background: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0f172a 50%, #020617 100%)' }}>
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4" style={{ boxShadow: '0 0 40px rgba(99,102,241,0.5)' }}>
                        <TrendingUp className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">Fint AI</h1>
                    <p className="text-slate-400 mt-1">AI-Driven Financial Wellness</p>
                </div>

                {/* Card */}
                <div className="rounded-2xl p-8 border border-slate-700/50" style={{ background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(20px)' }}>
                    {/* Tab */}
                    <div className="flex bg-slate-800/60 rounded-xl p-1 mb-6">
                        <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${isLogin ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>Sign In</button>
                        <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${!isLogin ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>Create Account</button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                                <input value={fullName} onChange={e => setFullName(e.target.value)} type="text" required placeholder="Arjun Mehra" className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors" />
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                            <input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder="you@example.com" className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                            <div className="relative">
                                <input value={password} onChange={e => setPassword(e.target.value)} type={showPass ? 'text' : 'password'} required placeholder="••••••••" className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-800/60 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors" />
                                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Account Type</label>
                                <div className="flex gap-3">
                                    <button type="button" onClick={() => setRole('customer')} className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-all ${role === 'customer' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-600 text-slate-400 hover:border-slate-500'}`}>Customer</button>
                                    <button type="button" onClick={() => setRole('rm')} className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-all ${role === 'rm' ? 'bg-violet-600 border-violet-500 text-white' : 'border-slate-600 text-slate-400 hover:border-slate-500'}`}>Relationship Manager</button>
                                </div>
                            </div>
                        )}
                        {error && (
                            <div className="flex items-center gap-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3 text-sm">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}
                        <button type="submit" disabled={loading} className="w-full py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                            {loading ? 'Please wait…' : isLogin ? 'Sign In Securely' : 'Create Account'}
                        </button>
                    </form>

                    {/* Demo shortcuts */}
                    <div className="mt-6 pt-6 border-t border-slate-700/50">
                        <p className="text-center text-xs text-slate-500 mb-3">Quick Demo Access</p>
                        <div className="flex gap-2">
                            <button onClick={() => fillDemo('customer')} className="flex-1 py-2 rounded-xl text-xs border border-slate-600 text-slate-400 hover:border-indigo-500 hover:text-indigo-400 transition-colors flex items-center justify-center gap-1.5">
                                <TrendingUp className="w-3 h-3" /> Customer
                            </button>
                            <button onClick={() => fillDemo('rm')} className="flex-1 py-2 rounded-xl text-xs border border-slate-600 text-slate-400 hover:border-violet-500 hover:text-violet-400 transition-colors flex items-center justify-center gap-1.5">
                                <UserCheck className="w-3 h-3" /> RM Portal
                            </button>
                        </div>
                    </div>
                </div>

                <p className="text-center text-xs text-slate-600 mt-4">
                    🔒 Secured with JWT Authentication + AES-256 Encryption
                </p>
            </div>
        </div>
    );
}
