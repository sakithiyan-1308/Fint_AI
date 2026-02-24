import React, { useState, useEffect } from 'react';
import { CreditCard, TrendingDown, Zap, Heart, ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react';
import { toolsApi } from '../../services/apiService';

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
	return (
		<div className={`rounded-2xl border border-slate-700/50 p-5 ${className}`}
			style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(12px)' }}>
			{children}
		</div>
	);
}

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function DebtOptimizerPage() {
	const [data, setData] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [strategy, setStrategy] = useState<'snowball' | 'avalanche'>('avalanche');

	useEffect(() => {
		toolsApi.debtOptimizer().then(r => {
			setData(r.data);
			setStrategy(r.data.strategies.recommended);
		}).finally(() => setLoading(false));
	}, []);

	if (loading) return (
		<div className="flex items-center justify-center h-64">
			<div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const healthColor = data.credit_health >= 70 ? 'emerald' : data.credit_health >= 40 ? 'amber' : 'red';

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-white flex items-center gap-2">
					<CreditCard className="w-6 h-6 text-amber-400" /> Debt & EMI Optimizer
				</h1>
				<p className="text-slate-400 text-sm mt-1">Analysis, strategies, and savings on your loans</p>
			</div>

			{/* Overview Cards */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
				{[
					{ label: 'Total Outstanding', value: fmt(data.total_outstanding), color: 'red' },
					{ label: 'Monthly EMI', value: fmt(data.total_emi), color: 'amber' },
					{ label: 'EMI-to-Income', value: `${data.emi_to_income_pct}%`, color: data.emi_to_income_pct > 40 ? 'red' : 'emerald' },
					{ label: 'Total Interest Left', value: fmt(data.total_interest_remaining), color: 'violet' },
				].map(({ label, value, color }) => (
					<Card key={label}>
						<p className="text-xs text-slate-500 mb-1">{label}</p>
						<p className={`text-xl font-bold text-${color}-400`}>{value}</p>
					</Card>
				))}
			</div>

			{/* Study Insight */}
			<Card className="border-l-4 border-l-amber-500">
				<div className="flex items-start gap-3">
					<Zap className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
					<p className="text-sm text-slate-300">{data.insight}</p>
				</div>
			</Card>

			{/* Loan Details */}
			<Card>
				<p className="text-sm font-semibold text-white mb-4">Loan-by-Loan Analysis</p>
				<div className="space-y-3">
					{data.loan_details.map((loan: any) => (
						<div key={loan.id} className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/30">
							<div className="flex items-center justify-between mb-2">
								<div>
									<p className="text-sm font-semibold text-white">{loan.type}</p>
									<p className="text-xs text-slate-500">{loan.institution}</p>
								</div>
								<span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">{loan.interest_rate}% p.a.</span>
							</div>
							<div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
								<div>
									<p className="text-xs text-slate-500">Outstanding</p>
									<p className="text-sm font-medium text-white">{fmt(loan.outstanding)}</p>
								</div>
								<div>
									<p className="text-xs text-slate-500">EMI</p>
									<p className="text-sm font-medium text-white">{fmt(loan.emi)}</p>
								</div>
								<div>
									<p className="text-xs text-slate-500">Months Left</p>
									<p className="text-sm font-medium text-white">{loan.months_remaining}</p>
								</div>
								<div>
									<p className="text-xs text-slate-500">Interest Remaining</p>
									<p className="text-sm font-medium text-red-400">{fmt(loan.interest_remaining)}</p>
								</div>
							</div>
							{loan.early_closure_savings > 0 && (
								<div className="mt-3 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
									<p className="text-xs text-emerald-400">💰 Pay 20% extra/month → Save <span className="font-bold">{fmt(loan.early_closure_savings)}</span> in interest</p>
								</div>
							)}
						</div>
					))}
				</div>
			</Card>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{/* Strategy Comparison */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4">Repayment Strategy</p>
					<div className="flex gap-2 mb-4">
						{(['snowball', 'avalanche'] as const).map(s => (
							<button key={s} onClick={() => setStrategy(s)}
								className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${strategy === s ? 'bg-indigo-600 text-white' : 'bg-slate-800/60 text-slate-400 hover:text-white'}`}>
								{s === 'snowball' ? '❄️ Snowball' : '🏔️ Avalanche'}
							</button>
						))}
					</div>
					<p className="text-sm text-slate-400 mb-3">{data.strategies[strategy].description}</p>
					<div className="space-y-2">
						{data.strategies[strategy].order.map((type: string, i: number) => (
							<div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/40">
								<span className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs text-indigo-400 font-bold">{i + 1}</span>
								<span className="text-sm text-slate-300">{type}</span>
								<ArrowRight className="w-3 h-3 text-slate-600 ml-auto" />
							</div>
						))}
					</div>
					{data.strategies.recommended === strategy && (
						<div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400">
							<CheckCircle className="w-3.5 h-3.5" /> Recommended for your profile
						</div>
					)}
				</Card>

				{/* Credit Health */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<Heart className="w-4 h-4 text-pink-400" /> Credit Health Score
					</p>
					<div className="flex items-center justify-center py-6">
						<div className="relative">
							<svg viewBox="0 0 150 150" className="w-40 h-40 transform -rotate-90">
								<circle cx="75" cy="75" r="60" fill="none" stroke="#1e293b" strokeWidth="10" />
								<circle cx="75" cy="75" r="60" fill="none"
									stroke={healthColor === 'emerald' ? '#10b981' : healthColor === 'amber' ? '#f59e0b' : '#ef4444'}
									strokeWidth="10" strokeLinecap="round"
									strokeDasharray={`${data.credit_health * 3.77} 377`} />
							</svg>
							<div className="absolute inset-0 flex flex-col items-center justify-center">
								<span className="text-3xl font-bold text-white">{data.credit_health}</span>
								<span className="text-xs text-slate-400">/100</span>
							</div>
						</div>
					</div>
					<div className="space-y-2 mt-2">
						{data.credit_health < 70 && (
							<div className="flex items-start gap-2 p-2 rounded-lg bg-amber-500/10">
								<AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
								<p className="text-xs text-slate-300">Reduce credit utilization and avoid missed payments to improve score</p>
							</div>
						)}
					</div>
				</Card>
			</div>
		</div>
	);
}
