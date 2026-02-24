import React from 'react';
import {
    LayoutDashboard, Activity, CreditCard, Map,
    Users, AlertTriangle, LogOut, TrendingUp, Shield, ScanLine, Lock,
    Heart, Calculator, BarChart3, Receipt, Target, Brain, Map as MapIcon,
    FileText, Wallet
} from 'lucide-react';
import { AppView, UserRole } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
    role: UserRole;
    activeView: AppView;
    onViewChange: (view: AppView) => void;
    isLocked?: boolean;
}

const customerNav = [
    { view: AppView.ASSESSMENT, label: 'AI Assessment', icon: ScanLine },
    { view: AppView.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { view: AppView.WELLNESS, label: 'Wellness Score', icon: Activity },
    { view: AppView.ACCOUNTS, label: 'Accounts', icon: CreditCard },
    { view: AppView.PLAN, label: 'Financial Plan', icon: Map },
];

const toolsNav = [
    { view: AppView.EMERGENCY_FUND, label: 'Emergency Fund', icon: Shield },
    { view: AppView.HEALTH_INSURANCE, label: 'Health Insurance', icon: Heart },
    { view: AppView.TERM_INSURANCE, label: 'Term Insurance', icon: Calculator },
    { view: AppView.DEBT_OPTIMIZER, label: 'Debt & EMI', icon: Wallet },
    { view: AppView.INVESTMENT_PLANNER, label: 'Investments', icon: BarChart3 },
    { view: AppView.TAX_OPTIMIZER, label: 'Tax Optimizer', icon: Receipt },
    { view: AppView.LIFE_GOALS, label: 'Life Goals', icon: Target },
    { view: AppView.BEHAVIOR_INSIGHTS, label: 'AI Behavior', icon: Brain },
    { view: AppView.FINANCIAL_JOURNEY, label: 'Journey Map', icon: MapIcon },
    { view: AppView.WEEKLY_REPORT, label: 'CFO Report', icon: FileText },
];

const rmNav = [
    { view: AppView.RM_DASHBOARD, label: 'Command Center', icon: LayoutDashboard },
    { view: AppView.RM_CLIENTS, label: 'Client Portfolio', icon: Users },
    { view: AppView.RM_RISK_ALERTS, label: 'Risk Alerts', icon: AlertTriangle },
    { view: AppView.ASSESSMENT, label: 'AA Assessment', icon: ScanLine },
];

const Sidebar: React.FC<SidebarProps> = ({ role, activeView, onViewChange, isLocked = false }) => {
    const { user, logout } = useAuth();
    const isRM = role === UserRole.RM;
    const navItems = isRM ? rmNav : customerNav;

    return (
        <aside className="w-64 flex-shrink-0 flex flex-col h-screen border-r border-slate-800/60"
            style={{ background: 'rgba(2,6,23,0.95)', backdropFilter: 'blur(10px)' }}>
            {/* Brand */}
            <div className="p-6 border-b border-slate-800/60">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center" style={{ boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
                        <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <p className="font-bold text-white text-sm">Fint AI</p>
                        <p className="text-xs text-slate-500">{isRM ? 'Advisor Terminal v2.4' : 'Wealth Intelligence'}</p>
                    </div>
                </div>
            </div>

            {/* User info */}
            <div className="px-4 py-4 border-b border-slate-800/60">
                <div className="flex items-center gap-3 px-3 py-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.1)' }}>
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold ${isRM ? 'bg-violet-600' : 'bg-indigo-600'}`}>
                        {user?.full_name?.charAt(0) ?? '?'}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{user?.full_name}</p>
                        <p className="text-xs text-slate-500">{isRM ? 'Senior Wealth Advisor' : 'Premium Client'}</p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <p className="text-xs text-slate-600 uppercase tracking-wider px-3 mb-2">Main Menu</p>
                {navItems.map(({ view, label, icon: Icon }) => {
                    const active = activeView === view;
                    const locked = !isRM && isLocked && view !== AppView.ASSESSMENT;

                    return (
                        <button
                            key={view}
                            onClick={() => !locked && onViewChange(view)}
                            disabled={locked}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${active
                                ? 'text-white shadow-lg'
                                : locked ? 'opacity-30 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                                }`}
                            style={active ? { background: isRM ? 'rgba(139,92,246,0.2)' : 'rgba(99,102,241,0.2)', borderLeft: `3px solid ${isRM ? '#8b5cf6' : '#6366f1'}` } : {}}
                        >
                            {locked ? <Lock className="w-4 h-4 text-slate-600" /> : <Icon className={`w-4 h-4 ${active ? (isRM ? 'text-violet-400' : 'text-indigo-400') : ''}`} />}
                            {label}
                            {locked && <span className="ml-auto text-[10px] text-slate-600">Locked</span>}
                            {active && view === AppView.RM_RISK_ALERTS && (
                                <span className="ml-auto w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            )}
                        </button>
                    );
                })}

                {/* Financial Tools Section (Customer Only) */}
                {!isRM && (
                    <>
                        <div className="pt-4 pb-1">
                            <p className="text-xs text-slate-600 uppercase tracking-wider px-3 mb-2">Financial Tools</p>
                        </div>
                        {toolsNav.map(({ view, label, icon: Icon }) => {
                            const active = activeView === view;
                            const locked = isLocked;

                            return (
                                <button
                                    key={view}
                                    onClick={() => !locked && onViewChange(view)}
                                    disabled={locked}
                                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${active
                                        ? 'text-white shadow-lg'
                                        : locked ? 'opacity-30 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                                        }`}
                                    style={active ? { background: 'rgba(99,102,241,0.2)', borderLeft: '3px solid #6366f1' } : {}}
                                >
                                    {locked ? <Lock className="w-4 h-4 text-slate-600" /> : <Icon className={`w-4 h-4 ${active ? 'text-indigo-400' : ''}`} />}
                                    {label}
                                    {locked && <span className="ml-auto text-[10px] text-slate-600">Locked</span>}
                                </button>
                            );
                        })}
                    </>
                )}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800/60">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl mb-2" style={{ background: 'rgba(16,185,129,0.08)' }}>
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-emerald-400">JWT Secured Session</span>
                </div>
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
