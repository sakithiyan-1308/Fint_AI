import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import {
  TrendingUp, TrendingDown, Minus, Shield, AlertTriangle,
  CheckCircle, Wallet, CreditCard, BarChart3,
  Search, RefreshCw, ChevronRight, Star,
  Loader2, ArrowUp, ArrowDown, Target, Zap
} from 'lucide-react';

import WellnessGauge from './components/WellnessGauge';
import Sidebar from './components/Sidebar';
import ChatWidget from './components/ChatWidget';
import LoginPage from './pages/LoginPage';
import AssessmentPage from './pages/AssessmentPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { customerApi, rmApi } from './services/apiService';
import { AppView, UserRole } from './types';
import type { CustomerProfile, AccountsData, Alert, RMClient } from './types';

// ── Financial Tool Pages ─────────────────────────────────────────────────────
import EmergencyFundPage from './pages/tools/EmergencyFundPage';
import HealthInsurancePage from './pages/tools/HealthInsurancePage';
import TermInsurancePage from './pages/tools/TermInsurancePage';
import DebtOptimizerPage from './pages/tools/DebtOptimizerPage';
import InvestmentPlannerPage from './pages/tools/InvestmentPlannerPage';
import TaxOptimizerPage from './pages/tools/TaxOptimizerPage';
import LifeGoalPlannerPage from './pages/tools/LifeGoalPlannerPage';
import BehaviorInsightsPage from './pages/tools/BehaviorInsightsPage';
import FinancialJourneyPage from './pages/tools/FinancialJourneyPage';
import WeeklyCFOReportPage from './pages/tools/WeeklyCFOReportPage';
// ── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

function TrendIcon({ t }: { t: 'up' | 'down' | 'neutral' }) {
  if (t === 'up') return <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />;
  if (t === 'down') return <TrendingDown className="w-3.5 h-3.5 text-red-400" />;
  return <Minus className="w-3.5 h-3.5 text-slate-400" />;
}

function RiskBadge({ tier }: { tier: string }) {
  const cfg = tier === 'Low' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    : tier === 'High' ? 'bg-red-500/20 text-red-400 border-red-500/30'
      : 'bg-amber-500/20 text-amber-400 border-amber-500/30';
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg}`}>{tier} Risk</span>;
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-700/50 p-5 ${className}`}
      style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(12px)' }}>
      {children}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mx-auto mb-3" />
        <p className="text-slate-400 text-sm">Loading...</p>
      </div>
    </div>
  );
}

// ─── Customer: Dashboard ─────────────────────────────────────────────────────
function CustomerDashboard({ profile }: { profile: CustomerProfile }) {
  const { user } = useAuth();
  const metrics = [
    { label: 'Monthly Income', value: fmt(profile.monthly_income), change: '+12%', trend: 'up' as const },
    { label: 'Monthly Savings', value: fmt(profile.monthly_savings), change: `${pct(profile.savings_ratio)}`, trend: 'up' as const },
    { label: 'EMI Obligations', value: fmt(profile.loan_emi), change: `${((profile.loan_emi / profile.monthly_income) * 100).toFixed(0)}% of income`, trend: 'neutral' as const },
    { label: 'Credit Used', value: fmt(profile.credit_used), change: pct(profile.credit_utilization), trend: profile.credit_utilization > 0.5 ? 'down' as const : 'up' as const },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Wealth Intelligence</h1>
        <p className="text-slate-400 text-sm mt-0.5">Welcome back, {user?.full_name} · Premium Member</p>
      </div>
      {/* Wellness summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-1 flex flex-col items-center justify-center py-8">
          <WellnessGauge score={profile.wellness_score} size={220} />
          <div className="mt-4 text-center">
            <RiskBadge tier={profile.risk_tier} />
            <p className="text-xs text-slate-500 mt-2">Based on 247 data points</p>
          </div>
        </Card>
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          {metrics.map((m) => (
            <Card key={m.label}>
              <p className="text-xs text-slate-500 mb-1">{m.label}</p>
              <p className="text-xl font-bold text-white">{m.value}</p>
              <div className="flex items-center gap-1 mt-1">
                <TrendIcon t={m.trend} />
                <span className="text-xs text-slate-400">{m.change}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
      {/* Score breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Credit Health', value: 1 - profile.credit_utilization, icon: CreditCard, color: 'indigo' },
          { label: 'Savings Power', value: profile.savings_ratio * 3, icon: Wallet, color: 'emerald' },
          { label: 'Payment Safety', value: 1 - profile.delinquency_risk, icon: Shield, color: 'violet' },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-300">{label}</span>
              <Icon className={`w-4 h-4 text-${color}-400`} />
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className={`h-full rounded-full bg-${color}-500 transition-all duration-1000`} style={{ width: `${Math.min(100, value * 100).toFixed(0)}%` }} />
            </div>
            <p className="text-right text-xs text-slate-400 mt-1">{(Math.min(1, value) * 100).toFixed(0)}%</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Customer: Wellness Deep-Dive ────────────────────────────────────────────
function WellnessView({ profile }: { profile: CustomerProfile }) {
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const shap = profile.shap_explanation;
  const roadmap = [
    { date: 'Feb 2025', title: 'Reduce credit utilization to 30%', done: profile.credit_utilization <= 0.3 },
    { date: 'Apr 2025', title: 'Build 3-month emergency fund', done: profile.monthly_savings > profile.monthly_income * 0.2 },
    { date: 'Jun 2025', title: 'Start SIP of ₹5,000/month', done: false },
    { date: 'Dec 2025', title: 'Reach Wellness Score 85+', done: profile.wellness_score >= 85 },
  ];
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Financial Wellness Deep-Dive</h1>
          <p className="text-slate-400 text-sm mt-0.5">We've analyzed 247 data points · Top 15% of savers</p>
        </div>
        <div className="flex bg-slate-800/60 rounded-xl p-1">
          {(['en', 'ta'] as const).map(l => (
            <button key={l} onClick={() => setLang(l)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${lang === l ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
              {l === 'en' ? 'English' : 'தமிழ்'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="flex flex-col items-center py-6">
          <WellnessGauge score={profile.wellness_score} size={240} />
          <div className="mt-4 w-full px-4">
            <p className="text-sm text-slate-300 font-medium mb-1">AI Explanation</p>
            <p className="text-sm text-slate-400 leading-relaxed">
              {shap ? (lang === 'ta' ? shap.explanation_ta : shap.explanation_en) : `Your score of ${profile.wellness_score.toFixed(0)} reflects ${profile.risk_tier.toLowerCase()} financial health. ${profile.credit_utilization > 0.5 ? 'High credit utilization is your main concern.' : 'Keep up the good payment discipline!'}`}
            </p>
          </div>
        </Card>

        <div className="space-y-4">
          {shap?.top_factors && shap.top_factors.length > 0 ? (
            <Card>
              <p className="text-sm font-semibold text-white mb-3">Top SHAP Impact Factors</p>
              {shap.top_factors.slice(0, 5).map(([feature, value, direction], i) => (
                <div key={i} className="flex items-center gap-2 mb-2">
                  {direction === 'positive' ? <ArrowUp className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <ArrowDown className="w-4 h-4 text-red-400 flex-shrink-0" />}
                  <span className="text-xs text-slate-400 flex-1 capitalize">{feature.replace(/_/g, ' ')}</span>
                  <div className="w-24 h-1.5 rounded-full bg-slate-800">
                    <div className={`h-full rounded-full ${direction === 'positive' ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${Math.min(100, Math.abs(value) * 100).toFixed(0)}%` }} />
                  </div>
                  <span className="text-xs text-slate-500 w-12 text-right">{(value > 0 ? '+' : '') + value.toFixed(2)}</span>
                </div>
              ))}
            </Card>
          ) : (
            <Card>
              <p className="text-sm font-semibold text-white mb-3">Score Breakdown</p>
              {[
                { label: 'Credit Utilization', raw: profile.credit_utilization, good: false },
                { label: 'Savings Ratio', raw: profile.savings_ratio, good: true },
                { label: 'Payment Safety', raw: 1 - profile.delinquency_risk, good: true },
              ].map(({ label, raw, good }) => (
                <div key={label} className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{label}</span>
                    <span className="text-slate-300">{(raw * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800">
                    <div className={`h-full rounded-full ${good ? 'bg-emerald-500' : raw > 0.5 ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${(raw * 100).toFixed(0)}%` }} />
                  </div>
                </div>
              ))}
            </Card>
          )}

          <Card>
            <p className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Target className="w-4 h-4 text-indigo-400" /> Goal Milestone</p>
            <p className="text-xs text-slate-400 mb-3">You are only ₹1.2L away from your "Early Retirement" safety net target.</p>
            {roadmap.map((step, i) => (
              <div key={i} className="flex items-center gap-3 mb-2">
                {step.done ? <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-600 flex-shrink-0" />}
                <div>
                  <p className="text-xs text-slate-500">{step.date}</p>
                  <p className={`text-xs ${step.done ? 'text-emerald-400 line-through' : 'text-slate-300'}`}>{step.title}</p>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Customer: Accounts ───────────────────────────────────────────────────────
function AccountsView() {
  const [data, setData] = useState<AccountsData | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    customerApi.accounts().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);
  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-red-400 text-center mt-10">Failed to load accounts.</div>;
  const s = data.summary;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Portfolio Accounts</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Balance', val: fmt(s.total_bank_balance), icon: Wallet },
          { label: 'Credit Available', val: fmt(s.total_credit_available), icon: CreditCard },
          { label: 'Monthly EMI', val: fmt(s.total_monthly_emi), icon: RefreshCw },
          { label: 'Net Worth Ind.', val: fmt(Math.abs(s.net_worth_indicator)), icon: BarChart3 },
        ].map(({ label, val, icon: Icon }) => (
          <Card key={label}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-slate-500">{label}</p>
              <Icon className="w-4 h-4 text-indigo-400" />
            </div>
            <p className="text-xl font-bold text-white">{val}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <p className="text-sm font-semibold text-white mb-4 flex items-center gap-2"><Wallet className="w-4 h-4 text-indigo-400" /> Bank Accounts</p>
          {data.bank_accounts.map(a => (
            <div key={a.id} className="flex items-center justify-between py-3 border-b border-slate-800/60 last:border-0">
              <div>
                <p className="text-sm font-medium text-white">{a.bank}</p>
                <p className="text-xs text-slate-500">{a.account_number} · {a.type}</p>
              </div>
              <p className="text-sm font-bold text-emerald-400">{fmt(a.balance)}</p>
            </div>
          ))}
        </Card>

        <Card>
          <p className="text-sm font-semibold text-white mb-4 flex items-center gap-2"><CreditCard className="w-4 h-4 text-violet-400" /> Credit Cards</p>
          {data.credit_cards.map(c => (
            <div key={c.id} className="rounded-xl p-4 mb-3 border border-slate-700/50" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))' }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold tracking-wider">{c.card_name}</p>
                  <p className="text-sm text-slate-300 mt-0.5">**** {c.last4}</p>
                </div>
                {c.balance_due > 0 && <span className="text-xs text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full">{c.due_date ? `Due in ${Math.max(0, Math.ceil((new Date(c.due_date).getTime() - Date.now()) / 86400000))} days` : 'Due'}</span>}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div><p className="text-xs text-slate-500">Available Limit</p><p className="text-sm font-semibold text-white">{fmt(c.available_limit)}</p></div>
                {c.balance_due > 0 && <div><p className="text-xs text-slate-500">Balance Due</p><p className="text-sm font-semibold text-red-400">{fmt(c.balance_due)}</p></div>}
              </div>
            </div>
          ))}
        </Card>
      </div>

      <Card>
        <p className="text-sm font-semibold text-white mb-4">Loans & EMIs</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.loans.map(l => (
            <div key={l.id} className="p-4 rounded-xl border border-slate-700/50" style={{ background: 'rgba(30,41,59,0.5)' }}>
              <p className="text-sm font-semibold text-white">{l.type}</p>
              <p className="text-xs text-slate-500 mb-3">{l.institution}</p>
              <div className="space-y-1">
                <div className="flex justify-between text-xs"><span className="text-slate-400">Outstanding</span><span className="text-white font-medium">{fmt(l.outstanding)}</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-400">EMI/month</span><span className="text-amber-400 font-medium">{fmt(l.emi)}</span></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── Customer: Financial Plan ─────────────────────────────────────────────────
function PlanView() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [recs, setRecs] = useState<string[]>([]);
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  useEffect(() => {
    Promise.all([
      customerApi.alerts().then(r => setAlerts(r.data.alerts || [])),
      customerApi.recommendations(lang).then(r => setRecs(r.data.recommendations || [])),
    ]).finally(() => setLoadingAlerts(false));
  }, [lang]);

  const roadmapSteps = [
    { date: 'Feb 2025', title: 'Emergency Fund Target', desc: 'Save 3 months expenses', status: 'done' },
    { date: 'Apr 2025', title: 'Debt Reduction Plan', desc: 'Consolidate high-interest loans', status: 'active' },
    { date: 'Jun 2025', title: 'Investment Start', desc: 'Begin systematic SIP', status: 'pending' },
    { date: 'Sep 2025', title: 'Insurance Review', desc: 'Optimize coverage', status: 'pending' },
    { date: 'Dec 2025', title: 'Annual Review', desc: 'Complete financial health check', status: 'pending' },
  ];

  const alertColors: Record<string, string> = { danger: 'border-red-500/30 bg-red-500/10', warning: 'border-amber-500/30 bg-amber-500/10', opportunity: 'border-emerald-500/30 bg-emerald-500/10', info: 'border-blue-500/30 bg-blue-500/10' };
  const alertTextColors: Record<string, string> = { danger: 'text-red-400', warning: 'text-amber-400', opportunity: 'text-emerald-400', info: 'text-blue-400' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Financial Roadmap 2024–2025</h1>
        <div className="flex bg-slate-800/60 rounded-xl p-1">
          {(['en', 'ta'] as const).map(l => (
            <button key={l} onClick={() => setLang(l)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${lang === l ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>{l === 'en' ? 'English' : 'தமிழ்'}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Roadmap */}
        <Card className="lg:col-span-1">
          <p className="text-sm font-semibold text-white mb-4">Roadmap Timeline</p>
          <div className="relative">
            <div className="absolute left-[15px] top-0 bottom-0 w-0.5 bg-slate-800" />
            {roadmapSteps.map((step, i) => (
              <div key={i} className="relative pl-10 pb-6 last:pb-0">
                <div className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center ${step.status === 'done' ? 'bg-emerald-500/20 border-2 border-emerald-500' : step.status === 'active' ? 'bg-indigo-500/20 border-2 border-indigo-500' : 'bg-slate-800 border-2 border-slate-700'}`}>
                  {step.status === 'done' ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : step.status === 'active' ? <Zap className="w-4 h-4 text-indigo-400" /> : <div className="w-2 h-2 rounded-full bg-slate-600" />}
                </div>
                <p className="text-xs text-slate-500">{step.date}</p>
                <p className={`text-sm font-medium ${step.status === 'done' ? 'text-emerald-400' : 'text-white'}`}>{step.title}</p>
                <p className="text-xs text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Alerts */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <p className="text-sm font-semibold text-white mb-3">Risk & Opportunity Alerts</p>
            {loadingAlerts ? <LoadingSpinner /> : alerts.length === 0 ? (
              <p className="text-slate-400 text-sm">No active alerts. Great financial health!</p>
            ) : alerts.slice(0, 4).map((a, i) => (
              <div key={i} className={`rounded-xl p-3 mb-2 border ${alertColors[a.type] || alertColors.info}`}>
                <div className="flex items-start gap-2">
                  <AlertTriangle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${alertTextColors[a.type] || alertTextColors.info}`} />
                  <div>
                    <p className={`text-sm font-medium ${alertTextColors[a.type] || alertTextColors.info}`}>{a.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{a.message}</p>
                    <p className="text-xs text-slate-500 mt-1 italic">→ {a.action}</p>
                  </div>
                </div>
              </div>
            ))}
          </Card>

          <Card>
            <p className="text-sm font-semibold text-white mb-3">AI Recommendations</p>
            {recs.map((r, i) => (
              <div key={i} className="flex items-start gap-2 mb-2">
                <Star className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300">{r}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── RM: Command Center ────────────────────────────────────────────────────────
function RMDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<{ rm_name: string; total_managed: number; total_aum: number; risk_alerts: number; avg_wellness_score: number; conversion_goal_pct: number; metrics: { label: string; value: string; change: string; trend: string }[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<RMClient[]>([]);
  useEffect(() => {
    Promise.all([
      rmApi.dashboard().then(r => setData(r.data)),
      rmApi.clients().then(r => setClients(r.data.clients || [])),
    ]).finally(() => setLoading(false));
  }, []);
  if (loading) return <LoadingSpinner />;
  const interventions = clients.filter(c => c.missed_emi_probability > 40).sort((a, b) => b.missed_emi_probability - a.missed_emi_probability);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Staff Terminal</h1>
        <p className="text-slate-400 text-sm mt-0.5">Advisor Terminal v2.4 · {user?.full_name}</p>
      </div>
      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {data?.metrics.map(m => (
          <Card key={m.label}>
            <p className="text-xs text-slate-500 mb-1">{m.label}</p>
            <p className="text-xl font-bold text-white">{m.value}</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendIcon t={m.trend as 'up' | 'down' | 'neutral'} />
              <span className="text-xs text-slate-400">{m.change}</span>
            </div>
          </Card>
        ))}
      </div>
      {/* Conversion goal */}
      <Card>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-white">You're at {data?.conversion_goal_pct}% of your monthly conversion goal.</p>
          <span className="text-xs text-indigo-400">{data?.conversion_goal_pct}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-800">
          <div className="h-full rounded-full bg-indigo-500 transition-all duration-1000" style={{ width: `${data?.conversion_goal_pct}%` }} />
        </div>
        <p className="text-xs text-slate-500 mt-1">Daily Performance</p>
      </Card>
      {/* Immediate interventions */}
      <Card>
        <p className="text-sm font-semibold text-white mb-4">Immediate Interventions</p>
        {interventions.slice(0, 4).map(c => (
          <div key={c.id} className="flex items-center justify-between py-3 border-b border-slate-800/60 last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-red-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{c.name}</p>
                <p className="text-xs text-slate-500">Missed last two repayments for Personal Loan.</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-red-400">{c.missed_emi_probability}%</p>
              <p className="text-xs text-slate-500">Default Risk</p>
            </div>
          </div>
        ))}
        {interventions.length === 0 && <p className="text-slate-400 text-sm">No high-risk interventions needed.</p>}
      </Card>
    </div>
  );
}

// ─── RM: Client Portfolio Hub ────────────────────────────────────────────────
function RMClients() {
  const [clients, setClients] = useState<RMClient[]>([]);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchClients = useCallback(() => {
    setLoading(true);
    rmApi.clients(search, riskFilter).then(r => setClients(r.data.clients || [])).finally(() => setLoading(false));
  }, [search, riskFilter]);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Portfolio Client Hub</h1>
        <p className="text-slate-400 text-sm mt-0.5">Detailed insights for all managed profiles</p>
      </div>
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500" />
        </div>
        <select value={riskFilter} onChange={e => setRiskFilter(e.target.value)} className="px-4 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-300 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">All Risk Tiers</option>
          <option value="High">High Risk</option>
          <option value="Medium">Medium Risk</option>
          <option value="Low">Low Risk</option>
        </select>
      </div>
      <Card>
        <p className="text-xs text-slate-500 mb-4">Showing {clients.length} Managed Accounts</p>
        {loading ? <LoadingSpinner /> : (
          <div className="space-y-2">
            {clients.map(c => (
              <div key={c.id} className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-slate-800/40 transition-colors border border-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center text-sm font-bold text-indigo-300">{c.name.charAt(0)}</div>
                  <div>
                    <p className="text-sm font-semibold text-white">{c.name}</p>
                    <p className="text-xs text-slate-500">ID: {c.id} · {c.opportunity_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden md:block">
                    <p className="text-xs text-slate-500">Wellness</p>
                    <p className="text-sm font-bold text-white">{c.score}</p>
                  </div>
                  <RiskBadge tier={c.status} />
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── RM: Risk Alerts ──────────────────────────────────────────────────────────
function RMRiskAlerts() {
  const [alerts, setAlerts] = useState<{ id: string; name: string; default_risk_pct: number; wellness_score: number; missed_payments: number; emi: number; action: string; reason: string }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    rmApi.riskAlerts().then(r => setAlerts(r.data.alerts || [])).finally(() => setLoading(false));
  }, []);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Critical Risk Monitoring</h1>
        <p className="text-slate-400 text-sm mt-0.5">Clients with default probability &gt; 40%</p>
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="space-y-4">
          {alerts.length === 0 ? (
            <Card><p className="text-slate-400 text-center py-6">No high-risk alerts at this time.</p></Card>
          ) : alerts.map(a => (
            <Card key={a.id}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{a.name}</p>
                    <p className="text-xs text-slate-500">Client Since 2021 · {a.id}</p>
                    <p className="text-xs text-red-400/80 mt-1">{a.reason}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-red-400">{a.default_risk_pct}%</p>
                  <p className="text-xs text-slate-500">Default Risk</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 flex-1 rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-red-500" style={{ width: `${a.default_risk_pct}%` }} />
                </div>
                <button className="px-4 py-1.5 rounded-xl text-xs bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors">
                  {a.action}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main App Layout ──────────────────────────────────────────────────────────
function AppLayout() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<AppView>(AppView.ASSESSMENT);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [assessmentSessionDone, setAssessmentSessionDone] = useState(false);

  const isRM = user?.role === 'rm';
  const role = isRM ? UserRole.RM : UserRole.CUSTOMER;

  const fetchProfile = useCallback(() => {
    if (user && !isRM) {
      setProfileLoading(true);
      customerApi.profile()
        .then(r => {
          setProfile(r.data);
          // If wellness score is 0, force them to Assessment
          if (r.data.wellness_score === 0) {
            setView(AppView.ASSESSMENT);
          } else {
            // Even if they have a score, we start at Assessment
            // but we don't force a redirect if they've already completed this session
            if (!assessmentSessionDone) setView(AppView.ASSESSMENT);
          }
        })
        .finally(() => setProfileLoading(false));
    } else if (user && isRM) {
      setView(AppView.RM_DASHBOARD);
      setProfileLoading(false);
    }
  }, [user, isRM]);

  const handleAssessmentComplete = useCallback(() => {
    setAssessmentSessionDone(true);
    fetchProfile();
    setView(AppView.DASHBOARD);
  }, [fetchProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-indigo-400" />
    </div>
  );

  if (!user) return <LoginPage />;

  const isLocked = !isRM && !assessmentSessionDone;

  const renderView = () => {
    if (isRM) {
      if (view === AppView.RM_DASHBOARD) return <RMDashboard />;
      if (view === AppView.RM_CLIENTS) return <RMClients />;
      if (view === AppView.RM_RISK_ALERTS) return <RMRiskAlerts />;
      if (view === AppView.ASSESSMENT) return <AssessmentPage onComplete={handleAssessmentComplete} />;
    } else {
      if (view === AppView.ASSESSMENT || isLocked) return <AssessmentPage onComplete={handleAssessmentComplete} />;
      if (profileLoading) return <LoadingSpinner />;
      if (!profile) return <div className="text-red-400 text-center mt-20">Failed to load profile. Please refresh.</div>;
      if (view === AppView.DASHBOARD) return <CustomerDashboard profile={profile} />;
      if (view === AppView.WELLNESS) return <WellnessView profile={profile} />;
      if (view === AppView.ACCOUNTS) return <AccountsView />;
      if (view === AppView.PLAN) return <PlanView />;
      if (view === AppView.EMERGENCY_FUND) return <EmergencyFundPage />;
      if (view === AppView.HEALTH_INSURANCE) return <HealthInsurancePage />;
      if (view === AppView.TERM_INSURANCE) return <TermInsurancePage />;
      if (view === AppView.DEBT_OPTIMIZER) return <DebtOptimizerPage />;
      if (view === AppView.INVESTMENT_PLANNER) return <InvestmentPlannerPage />;
      if (view === AppView.TAX_OPTIMIZER) return <TaxOptimizerPage />;
      if (view === AppView.LIFE_GOALS) return <LifeGoalPlannerPage />;
      if (view === AppView.BEHAVIOR_INSIGHTS) return <BehaviorInsightsPage />;
      if (view === AppView.FINANCIAL_JOURNEY) return <FinancialJourneyPage />;
      if (view === AppView.WEEKLY_REPORT) return <WeeklyCFOReportPage />;
    }
    return null;
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'radial-gradient(ellipse at top left, #1e1b4b 0%, #0f172a 40%, #020617 100%)' }}>
      <Sidebar
        role={role}
        activeView={view}
        onViewChange={setView}
        isLocked={isLocked}
      />
      <main className="flex-1 overflow-y-auto p-8">
        {renderView()}
      </main>

      {!isRM && <ChatWidget userFullName={user.full_name} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppLayout />
    </AuthProvider>
  );
}
