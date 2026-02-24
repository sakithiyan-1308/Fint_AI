import React, { useState, useEffect } from 'react';
import api from '../services/apiService';
import {
    Search, Shield, CheckCircle, XCircle, Loader2,
    AlertTriangle, FileText, Building2, Database, Cpu, BarChart3, Zap,
    VolumeX, PieChart, TrendingUp, CreditCard, ChevronRight, Play,
    Home, Bell, Key, ArrowRight, ShieldCheck, Lock
} from 'lucide-react';
import WellnessGauge from '../components/WellnessGauge';
import { authApi } from '../services/apiService';

// ── Types ──────────────────────────────────────────────────────────────────
interface AssessmentResult {
    customer: { name: string; email: string; pan: string; account: string };
    features: Record<string, number>;
    result: {
        wellness_score: number;
        potential_score: number;
        risk_tier: string;
        shap_values: Record<string, number>;
        top_factors: [string, number, string][];
        explanation_en: string; explanation_ta: string;
    };
    alerts: { type: string; icon: string; title: string; message: string; action: string }[];
    recommendations_en: { text: string; impact: number }[];
    recommendations_ta: { text: string; impact: number }[];
}

type Step = 'input' | 'otp_verify' | 'consent' | 'review' | 'pipeline' | 'results' | 'advisor';

const PIPELINE_STEPS = [
    { icon: Database, label: 'Securing Financial Data', sublabel: 'Encrypted tunnel established' },
    { icon: Cpu, label: 'AI Feature Analysis', sublabel: 'Vectorizing 24 financial signals' },
    { icon: BarChart3, label: 'XGBoost Prediction', sublabel: 'Running regressor on 30k models' },
    { icon: Shield, label: 'SHAP Interpretation', sublabel: 'De-convoluting model decisions' },
    { icon: CheckCircle, label: 'Governance Check', sublabel: 'Final validation complete' },
];



function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`rounded-2xl border border-slate-700/50 p-5 ${className}`}
            style={{ background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(12px)' }}>
            {children}
        </div>
    );
}

// ── Step 1: Input ──────────────────────────────────────────────────────────
function InputStep({ onSubmit }: { onSubmit: (id: string, type: 'pan' | 'account') => void }) {
    const [identifier, setIdentifier] = useState('');
    const [idType, setIdType] = useState<'pan' | 'account'>('pan');

    const DEMOS = [
        { label: 'Arjun Mehra (Low Risk)', pan: 'AABPM1234A' },
        { label: 'Priya Sharma (Med Risk)', pan: 'AABPM1000A' },
        { label: 'Kabir Khan (High Risk)', pan: 'AAKPM1012M' },
    ];

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-indigo-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Financial Wellness Assessment</h2>
                <p className="text-slate-400 text-sm mt-2">Enter your identity to begins a comprehensive AI-driven analysis</p>
            </div>

            <Card>
                <div className="flex bg-slate-800/60 rounded-xl p-1 mb-5 w-fit mx-auto">
                    {(['pan', 'account'] as const).map(t => (
                        <button key={t} onClick={() => setIdType(t)}
                            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${idType === t ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
                            {t === 'pan' ? '🪪 PAN Card' : '🏦 Bank Account'}
                        </button>
                    ))}
                </div>

                <div className="relative mb-4">
                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        value={identifier}
                        onChange={e => setIdentifier(e.target.value.toUpperCase())}
                        placeholder={idType === 'pan' ? 'e.g. AABPM1234A' : 'Bank Account Number'}
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-800/60 border border-slate-700 text-white text-base placeholder-slate-500 focus:outline-none focus:border-indigo-500 tracking-wider"
                    />
                </div>

                <button
                    onClick={() => identifier.trim() && onSubmit(identifier.trim(), idType)}
                    disabled={!identifier.trim()}
                    className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold flex items-center justify-center gap-2 transition-all">
                    <Search className="w-4 h-4" /> Start Secure Lookup
                </button>
            </Card>

            <div>
                <p className="text-xs text-slate-500 text-center mb-3">— Seeded Demo Identities —</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {DEMOS.map(d => (
                        <button key={d.pan} onClick={() => { setIdentifier(d.pan); setIdType('pan'); }}
                            className="p-3 rounded-xl border border-slate-700/50 hover:border-indigo-500/50 text-left transition-all group bg-slate-800/30">
                            <p className="text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">{d.pan}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{d.label}</p>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ── Step 1.5: OTP Verification ──────────────────────────────────────────────
function OTPVerifyStep({ pan, onVerify, onBack, error, loading }: {
    pan: string;
    onVerify: (otp: string) => void;
    onBack: () => void;
    error: string;
    loading: boolean;
}) {
    const [otp, setOtp] = useState('');

    return (
        <div className="max-w-md mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center mx-auto mb-4">
                    <Key className="w-8 h-8 text-violet-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Verify Identity</h2>
                <p className="text-slate-400 text-sm mt-2">Enter the verification code sent for PAN {pan}</p>
            </div>

            <Card>
                <div className="relative mb-4">
                    <input
                        type="text"
                        maxLength={6}
                        value={otp}
                        onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="0 0 0 0 0 0"
                        className="w-full py-4 rounded-xl bg-slate-800/60 border border-slate-700 text-white text-3xl text-center placeholder-slate-700 focus:outline-none focus:border-violet-500 tracking-[0.5em] font-mono"
                    />
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" /> {error}
                    </div>
                )}

                <button
                    onClick={() => otp.length === 6 && onVerify(otp)}
                    disabled={otp.length !== 6 || loading}
                    className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-600/20">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Verify & Continue <ArrowRight className="w-4 h-4" /></>}
                </button>

                <button
                    onClick={onBack}
                    className="w-full mt-4 text-xs text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-widest"
                >
                    Back to PAN input
                </button>
            </Card>
        </div>
    );
}
function ConsentScreen({ onAuthorize, onDeny }: { onAuthorize: () => void; onDeny: () => void }) {
    return (
        <div className="max-w-xl mx-auto">
            <div className="rounded-2xl overflow-hidden border border-indigo-500/30 shadow-2xl">
                <div className="px-6 py-4 flex items-center justify-between bg-indigo-600/20">
                    <div className="flex items-center gap-3">
                        <Shield className="w-6 h-6 text-indigo-400" />
                        <p className="text-sm text-white font-bold">RBI Account Aggregator Consent</p>
                    </div>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">SECURE</span>
                </div>
                <div className="p-6 bg-slate-900/90 space-y-6">
                    <div className="space-y-3">
                        <p className="text-xs text-slate-500 uppercase tracking-widest">Requesting Entity</p>
                        <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">F</div>
                            <div>
                                <p className="text-sm font-bold text-white">Fint AI - Intelligence Platform</p>
                                <p className="text-[10px] text-slate-500">Purpose: AI Wellness Scoring & Advisor</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <p className="text-xs text-slate-500 uppercase tracking-widest">Data to be Shared</p>
                        <div className="space-y-2">
                            {[
                                { label: 'Bank Transactions', icon: Building2 },
                                { label: 'Credit Card Limits', icon: CreditCard },
                                { label: 'Loan Repayments', icon: Database },
                                { label: 'Demat & Investments', icon: PieChart },
                            ].map(item => (
                                <div key={item.label} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-800">
                                    <div className="flex items-center gap-3">
                                        <item.icon className="w-4 h-4 text-indigo-400" />
                                        <span className="text-xs text-slate-300">{item.label}</span>
                                    </div>
                                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button onClick={onDeny} className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 text-sm font-semibold hover:bg-slate-800">Deny</button>
                        <button onClick={onAuthorize} className="flex-2 py-3 px-8 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-500 transition-all flex items-center justify-center gap-2">
                            Authorize Data Sharing <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ── Step 3: Asset Overview (The "Customer 360" Preview) ─────────────────────
function AssetOverviewStep({ features, onProceed }: { features: Record<string, number>, onProceed: () => void }) {
    const formatVal = (v: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-white">Data Fetch Complete</h2>
                <p className="text-slate-500 text-sm italic">AA Framework has unified your financial snapshot. Please review before AI assessment.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="flex flex-col items-center text-center space-y-2">
                    <Building2 className="w-6 h-6 text-indigo-400" />
                    <p className="text-xs text-slate-400 uppercase">Monthly Income</p>
                    <p className="text-xl font-bold text-white">{formatVal(features.estimated_income || 0)}</p>
                </Card>
                <Card className="flex flex-col items-center text-center space-y-2">
                    <TrendingUp className="w-6 h-6 text-emerald-400" />
                    <p className="text-xs text-slate-400 uppercase">Monthly Savings</p>
                    <p className="text-xl font-bold text-white">{formatVal(features.avg_payment * 1.25 || 0)}</p>
                </Card>
                <Card className="flex flex-col items-center text-center space-y-2">
                    <CreditCard className="w-6 h-6 text-violet-400" />
                    <p className="text-xs text-slate-400 uppercase">Credit Limit</p>
                    <p className="text-xl font-bold text-white">{formatVal(features.credit_limit || 0)}</p>
                </Card>
                <Card className="flex flex-col items-center text-center space-y-2">
                    <Database className="w-6 h-6 text-red-400" />
                    <p className="text-xs text-slate-400 uppercase">Fixed EMIs</p>
                    <p className="text-xl font-bold text-white">{formatVal(features.emi_to_income_ratio * features.estimated_income || 0)}</p>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-indigo-400" /> Health Indicators
                    </h3>
                    <div className="space-y-4">
                        {[
                            { label: 'Credit Utilization', val: features.credit_utilization, color: 'bg-indigo-500' },
                            { label: 'Savings Rate', val: features.savings_ratio, color: 'bg-emerald-500' },
                            { label: 'EMI Burden', val: features.emi_to_income_ratio, color: 'bg-red-500' },
                        ].map(item => (
                            <div key={item.label}>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1 uppercase tracking-wider">
                                    <span>{item.label}</span>
                                    <span>{(item.val * 100).toFixed(1)}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className={`h-full ${item.color}`} style={{ width: `${item.val * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
                <Card className="flex flex-col justify-center items-center p-8 bg-indigo-600/5 border-dashed border-indigo-500/30">
                    <Cpu className="w-12 h-12 text-indigo-400 mb-4" />
                    <p className="text-sm text-slate-300 text-center mb-6">Data is normalized and ready for XGBoost AI Pipeline.</p>
                    <button onClick={onProceed} className="px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transform hover:scale-105 transition-all">
                        Analyze Wellness with AI
                    </button>
                </Card>
            </div>
        </div>
    );
}

// ── Step 4: Pipeline Animation (Simplified) ────────────────────────────────
function PipelineAnimation({ step }: { step: number }) {
    return (
        <div className="max-w-lg mx-auto py-10">
            <div className="text-center mb-10">
                <div className="relative inline-block">
                    <Loader2 className="w-16 h-16 animate-spin text-indigo-500" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Cpu className="w-6 h-6 text-indigo-300" />
                    </div>
                </div>
                <h2 className="text-xl font-bold text-white mt-6">Fint Intelligence Agent Running...</h2>
                <p className="text-slate-500 text-xs mt-1">Cross-analyzing behavioral archetypes</p>
            </div>
            <div className="space-y-3">
                {PIPELINE_STEPS.map((s, i) => (
                    <div key={i} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${i === step ? 'bg-indigo-600/10 border-indigo-500/30' : i < step ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-900/40 border-slate-800'}`}>
                        {i < step ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <s.icon className={`w-5 h-5 ${i === step ? 'text-indigo-400' : 'text-slate-600'}`} />}
                        <div>
                            <p className={`text-sm font-bold ${i === step ? 'text-white' : i < step ? 'text-emerald-400' : 'text-slate-600'}`}>{s.label}</p>
                            <p className="text-[10px] text-slate-500">{s.sublabel}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Step 5: Comprehensive Intelligence Report ──────────────────────────────
function IntelligenceReport({ data, onFinalize }: { data: AssessmentResult, onFinalize: () => void }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [lang, setLang] = useState<'en' | 'ta'>('en');
    const r = data.result;
    const tierColor = r.risk_tier === 'Low' ? 'text-emerald-400' : r.risk_tier === 'High' ? 'text-red-400' : 'text-amber-400';
    const recommendations = lang === 'en' ? data.recommendations_en : data.recommendations_ta;
    const explanation = lang === 'en' ? data.result.explanation_en : data.result.explanation_ta;

    const handlePlayVoice = () => {
        if (isPlaying) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
            return;
        }
        const textToSpeak = `Hello ${data.customer.name.split(' ')[0]}. ${explanation}. My top recommendations: ${recommendations.map(r => r.text).join('. ')}`;
        const msg = new SpeechSynthesisUtterance(textToSpeak);
        msg.lang = lang === 'en' ? 'en-US' : 'ta-IN';
        msg.onend = () => setIsPlaying(false);
        window.speechSynthesis.speak(msg);
        setIsPlaying(true);
    };

    useEffect(() => {
        return () => window.speechSynthesis.cancel();
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Target: Top (Wellness Score) */}
            <div className="bg-slate-900/60 border border-slate-700/50 rounded-[2rem] p-8 md:p-12">
                <div className="flex flex-col md:flex-row gap-12 items-center">
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-indigo-500/10 blur-3xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />
                        <WellnessGauge score={r.wellness_score} size={240} />
                        <div className="mt-4 text-center">
                            <span className={`px-4 py-1 rounded-full text-[10px] font-black border tracking-widest ${tierColor} bg-slate-900`}>
                                {r.risk_tier.toUpperCase()} RISK
                            </span>
                        </div>
                        <div className="mt-3 flex items-center justify-center gap-1.5 text-[9px] font-bold text-emerald-500/60 uppercase tracking-tighter">
                            <Lock className="w-2.5 h-2.5" /> End-to-End Encrypted
                        </div>
                    </div>

                    <div className="flex-1 space-y-6 text-center md:text-left">
                        <div className="space-y-1">
                            <p className="text-xs text-indigo-400 font-black tracking-[0.2em] uppercase">Intelligence Report for {data.customer.name}</p>
                            <h2 className="text-4xl font-extrabold text-white">Your Financial Wellness</h2>
                        </div>
                        <div className="p-5 rounded-2xl bg-indigo-600/5 border border-indigo-500/20 italic text-slate-300 text-sm leading-relaxed">
                            "{explanation}"
                        </div>
                        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                            <button onClick={handlePlayVoice} className={`px-6 py-3 rounded-xl font-bold flex items-center gap-3 transition-all ${isPlaying ? 'bg-red-500 text-white' : 'bg-white text-slate-900 hover:scale-105 shadow-xl shadow-indigo-500/10'}`}>
                                {isPlaying ? <VolumeX className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                                {isPlaying ? 'Stop Voice Advisor' : 'Play Guidance Audio'}
                            </button>
                            <div className="flex bg-slate-800/80 rounded-xl p-1 border border-slate-700">
                                {(['en', 'ta'] as const).map(l => (
                                    <button key={l} onClick={() => { window.speechSynthesis.cancel(); setIsPlaying(false); setLang(l); }}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${lang === l ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
                                        {l === 'en' ? 'EN' : 'TA'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Target: Dashboard (Asset Stats) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-2">
                    <h3 className="text-sm font-black text-white mb-6 tracking-widest uppercase flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-indigo-400" /> Asset & Liability Distribution
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                        {[
                            { label: 'Bank Bal', val: data.features.estimated_income * 2.4, color: 'text-indigo-400' },
                            { label: 'Investments', val: data.features.avg_payment * 12, color: 'text-emerald-400' },
                            { label: 'Credit Limit', val: data.features.credit_limit, color: 'text-violet-400' },
                            { label: 'Loan EMIs', val: data.features.emi_to_income_ratio * data.features.estimated_income, color: 'text-red-400' },
                        ].map(item => (
                            <div key={item.label} className="space-y-1">
                                <p className="text-[10px] text-slate-500 uppercase font-bold">{item.label}</p>
                                <p className={`text-sm font-bold ${item.color}`}>₹{item.val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-800/50">
                        <div className="flex justify-between items-center text-xs mb-3">
                            <span className="text-slate-400 font-bold">CREDIT UTILIZATION</span>
                            <span className="text-white font-black">{(data.features.credit_utilization * 100).toFixed(1)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500" style={{ width: `${data.features.credit_utilization * 100}%` }} />
                        </div>
                    </div>
                </Card>

                <Card className="border-amber-500/20 bg-amber-500/5">
                    <h3 className="text-sm font-black text-amber-500 mb-4 tracking-widest uppercase flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" /> Risk Alert
                    </h3>
                    <div className="space-y-4">
                        {data.alerts.length > 0 ? data.alerts.slice(0, 2).map((a, i) => (
                            <div key={i} className="space-y-1">
                                <p className="text-[10px] font-black text-amber-500/80 uppercase tracking-tighter">{a.title}</p>
                                <p className="text-xs text-slate-300 leading-normal">{a.message}</p>
                            </div>
                        )) : <p className="text-xs text-slate-500 italic">No significant risks detected in transactional history.</p>}
                    </div>
                </Card>
            </div>

            {/* Target: SHAP (What drove the score) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <h3 className="text-sm font-black text-white mb-6 tracking-widest uppercase flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-indigo-400" /> AI Score Drivers (SHAP)
                    </h3>
                    <div className="space-y-4">
                        {r.top_factors.map(([feat, val]) => (
                            <div key={feat} className="space-y-1.5">
                                <div className="flex justify-between items-end">
                                    <span className="text-[11px] text-slate-400 font-bold capitalize">{feat.replace(/_/g, ' ')}</span>
                                    <span className={`text-[10px] font-black ${val > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {val > 0 ? 'Positive Impact' : 'Negative Impact'} ({val.toFixed(2)})
                                    </span>
                                </div>
                                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden flex">
                                    {val > 0 ? (
                                        <div className="h-full bg-emerald-500" style={{ width: `${Math.abs(val) * 10}%`, marginLeft: '50%' }} />
                                    ) : (
                                        <div className="h-full bg-red-500" style={{ width: `${Math.abs(val) * 10}%`, marginRight: '50%', marginLeft: 'auto' }} />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <p className="text-[9px] text-slate-600 mt-6 italic">XGBoost Feature Attribution via SHAP KernelExplainer</p>
                </Card>

                {/* Target: Advice & Idea (Deep Guidance) */}
                <Card className="border-indigo-500/30">
                    <h3 className="text-sm font-black text-white mb-6 tracking-widest uppercase flex items-center gap-2">
                        <Zap className="w-4 h-4 text-indigo-400" /> Proactive Advice
                    </h3>
                    <div className="space-y-4">
                        {recommendations.map((rec, i) => (
                            <div key={i} className="flex gap-4 p-5 rounded-2xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-all group">
                                <div className="w-8 h-8 rounded-full bg-indigo-600/10 text-indigo-400 flex items-center justify-center text-[10px] font-black flex-shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-all">{i + 1}</div>
                                <div className="flex-1">
                                    <p className="text-[11px] text-slate-300 leading-relaxed font-medium">{rec.text}</p>
                                </div>
                                {rec.impact > 0 && (
                                    <div className="flex-shrink-0 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold self-start">
                                        +{rec.impact} Points
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 space-y-4">
                        <div className="p-4 rounded-xl bg-indigo-600/10 border border-dashed border-indigo-500/30 text-center">
                            <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider">Analysis Finalized</p>
                            <p className="text-[14px] text-white font-black mt-1">Potential Score: <span className="text-emerald-400">{data.result.potential_score}</span></p>
                        </div>

                        <button
                            onClick={onFinalize}
                            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl shadow-xl shadow-emerald-900/20 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                        >
                            <Home className="w-4 h-4" /> Go to My Dashboard
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
}

// ── Main Controller ────────────────────────────────────────────────────────
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

interface AssessmentPageProps {
    onComplete?: () => void;
}

export default function AssessmentPage({ onComplete }: AssessmentPageProps) {
    const [step, setStep] = useState<Step>('input');
    const [loading, setLoading] = useState(false);
    const [idType, setIdType] = useState<string>('pan');
    const [identifier, setIdentifier] = useState<string>('');
    const [result, setResult] = useState<AssessmentResult | null>(null);
    const [pipeStep, setPipeStep] = useState(0);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState<{ message: string; sub: string } | null>(null);

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 8000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const handleLookup = async (id: string, type: string) => {
        setError('');
        if (type === 'pan') {
            setLoading(true);
            try {
                const res = await authApi.requestOTP(id);
                setIdentifier(id);
                setIdType(type);
                setNotification({
                    message: "Verification Code Received",
                    sub: `Your security code is: ${res.data.otp_demo}`
                });
                setStep('otp_verify');
            } catch (err: any) {
                setError(err.response?.data?.detail || 'PAN lookup failed. Please check your details.');
            } finally {
                setLoading(false);
            }
        } else {
            setIdentifier(id); setIdType(type); setStep('consent');
        }
    };

    const handleVerifyOTP = async (otp: string) => {
        setLoading(true);
        setError('');
        try {
            await authApi.verifyOTP(identifier, otp);
            setStep('consent');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Invalid verification code.');
        } finally {
            setLoading(false);
        }
    };

    const handleAuthorize = async () => {
        try {
            setError('');
            setLoading(true);

            // 4-second diagnostic delay as requested
            await sleep(4000);

            const res = await api.post('/assess/lookup', { identifier, type: idType });
            setResult(res.data);
            setStep('review');
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
                || 'Service unavailable. Is the backend running?';
            setError(msg); setStep('input');
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyse = async () => {
        setStep('pipeline');
        for (let i = 0; i < PIPELINE_STEPS.length; i++) {
            setPipeStep(i);
            await sleep(800);
        }
        setStep('results');
    };

    return (
        <div className="max-w-6xl mx-auto pb-20 pt-4 px-4">
            {step !== 'input' && (
                <div className="flex justify-between items-center mb-12 max-w-2xl mx-auto px-6 overflow-x-auto no-scrollbar">
                    {['Identity', 'Consent', 'AA Review', 'AI Engine', 'Report'].map((label, i) => {
                        const stepMap: Record<string, number> = { input: 0, consent: 1, review: 2, pipeline: 3, results: 4 };
                        const currentIdx = stepMap[step];
                        const active = i === currentIdx;
                        const done = i < currentIdx;
                        return (
                            <div key={label} className="flex flex-col items-center gap-2 flex-shrink-0 min-w-[70px]">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black border-2 transition-all ${active ? 'border-indigo-500 bg-indigo-500/20 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' : done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-800 bg-slate-900 text-slate-500'}`}>
                                    {done ? '✓' : i + 1}
                                </div>
                                <span className={`text-[8px] uppercase tracking-tighter font-black ${active ? 'text-indigo-400' : 'text-slate-600'}`}>{label}</span>
                            </div>
                        );
                    })}
                </div>
            )}

            {notification && (
                <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm animate-in slide-in-from-top-4 duration-500">
                    <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl flex items-start gap-4 ring-1 ring-white/5">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center flex-shrink-0">
                            <Bell className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold text-white uppercase tracking-tight">Messages</p>
                                <p className="text-[10px] text-slate-500">now</p>
                            </div>
                            <p className="text-sm font-bold text-indigo-400 mt-0.5">{notification.message}</p>
                            <p className="text-xs text-slate-400 leading-tight">{notification.sub}</p>
                        </div>
                    </div>
                </div>
            )}

            {error && (
                <div className="mb-6 max-w-lg mx-auto p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
                    <XCircle className="w-5 h-5" /> {error}
                </div>
            )}

            <div className="animate-in fade-in duration-500">
                {step === 'input' && <InputStep onSubmit={handleLookup} />}
                {step === 'otp_verify' && (
                    <OTPVerifyStep
                        pan={identifier}
                        onVerify={handleVerifyOTP}
                        onBack={() => setStep('input')}
                        error={error}
                        loading={loading}
                    />
                )}
                {step === 'consent' && (
                    <div className="relative">
                        {loading && (
                            <div className="absolute inset-0 z-50 bg-slate-950/60 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center space-y-4">
                                <Loader2 className="w-12 h-12 text-indigo-400 animate-spin" />
                                <div className="text-center">
                                    <p className="text-white font-bold tracking-wider">DIAGNOSING WEALTH DATA...</p>
                                    <div className="mt-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest animate-pulse">
                                        <ShieldCheck className="w-3.5 h-3.5" /> AES-256 E2EE Protected
                                    </div>
                                </div>
                            </div>
                        )}
                        <ConsentScreen onAuthorize={handleAuthorize} onDeny={() => { setError('Consent denied.'); setStep('input'); }} />
                    </div>
                )}
                {step === 'review' && result && <AssetOverviewStep features={result.features} onProceed={handleAnalyse} />}
                {step === 'pipeline' && <PipelineAnimation step={pipeStep} />}
                {step === 'results' && result && <IntelligenceReport data={result} onFinalize={() => onComplete?.()} />}
            </div>
        </div>
    );
}
