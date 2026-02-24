import React, { useState, useEffect } from 'react';
import { Target, ChevronRight } from 'lucide-react';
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
const fmtL = (n: number) => n >= 10000000 ? `₹${(n / 10000000).toFixed(1)}Cr` : `₹${(n / 100000).toFixed(1)}L`;

const goalColors: Record<string, string> = {
	home: '#6366f1', education: '#8b5cf6', startup: '#f59e0b', marriage: '#ec4899', retirement: '#10b981',
};

export default function LifeGoalPlannerPage() {
	const [data, setData] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

	useEffect(() => {
		toolsApi.lifeGoals().then(r => {
			setData(r.data);
			if (r.data.goals.length > 0) setSelectedGoal(r.data.goals[0].id);
		}).finally(() => setLoading(false));
	}, []);

	if (loading) return (
		<div className="flex items-center justify-center h-64">
			<div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const goal = data.goals.find((g: any) => g.id === selectedGoal);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-white flex items-center gap-2">
					<Target className="w-6 h-6 text-indigo-400" /> Life Goal Planner
				</h1>
				<p className="text-slate-400 text-sm mt-1">Plan for what matters most — with clear numbers</p>
			</div>

			<Card className="flex items-center gap-3">
				<p className="text-sm text-slate-400">Monthly investable surplus:</p>
				<p className="text-lg font-bold text-emerald-400">{fmt(data.monthly_investable)}</p>
			</Card>

			{/* Goal Selector */}
			<div className="flex gap-2 overflow-x-auto pb-2">
				{data.goals.map((g: any) => {
					const isActive = selectedGoal === g.id;
					const color = goalColors[g.id] || '#6366f1';
					return (
						<button key={g.id} onClick={() => setSelectedGoal(g.id)}
							className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${isActive
								? 'text-white shadow-lg'
								: 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
								}`}
							style={isActive ? { background: `${color}30`, border: `1px solid ${color}50` } : {}}>
							<span className="text-lg">{g.icon}</span>
							{g.name}
						</button>
					);
				})}
			</div>

			{/* Goal Detail */}
			{goal && (
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
					{/* Goal Overview */}
					<Card>
						<div className="text-center py-4">
							<p className="text-4xl mb-3">{goal.icon}</p>
							<p className="text-lg font-bold text-white">{goal.name}</p>
							<p className="text-3xl font-bold text-white mt-2">{fmtL(goal.target_amount)}</p>
							<p className="text-xs text-slate-400 mt-1">in {goal.timeline_years} years @ {goal.expected_return}% returns</p>
						</div>

						{/* Feasibility Meter */}
						<div className="mt-4">
							<div className="flex justify-between text-xs mb-1">
								<span className="text-slate-400">Feasibility</span>
								<span className={`font-medium ${goal.feasibility_pct >= 70 ? 'text-emerald-400' : goal.feasibility_pct >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
									{goal.feasibility_pct}%
								</span>
							</div>
							<div className="h-3 rounded-full bg-slate-800 overflow-hidden">
								<div className="h-full rounded-full transition-all duration-1000"
									style={{
										width: `${goal.feasibility_pct}%`,
										background: goal.feasibility_pct >= 70 ? '#10b981' : goal.feasibility_pct >= 40 ? '#f59e0b' : '#ef4444',
									}} />
							</div>
							<p className="text-xs text-slate-500 mt-1">
								{goal.feasibility_pct >= 70 ? 'This goal is achievable with your current savings' : goal.feasibility_pct >= 40 ? 'Stretch target — increase savings to achieve' : 'Ambitious — consider extending timeline or increasing income'}
							</p>
						</div>

						{/* Monthly SIP Needed */}
						<div className="mt-4 p-4 rounded-xl text-center" style={{ background: `${goalColors[goal.id] || '#6366f1'}15`, border: `1px solid ${goalColors[goal.id] || '#6366f1'}30` }}>
							<p className="text-xs text-slate-400 mb-1">Monthly SIP Needed</p>
							<p className="text-2xl font-bold text-white">{fmt(goal.monthly_sip_needed)}</p>
						</div>
					</Card>

					{/* Recommended Instruments */}
					<Card>
						<p className="text-sm font-semibold text-white mb-4">Best Instruments for This Goal</p>
						<div className="space-y-3">
							{goal.instruments.map((inst: string, i: number) => (
								<div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 hover:bg-slate-800/60 transition-colors">
									<div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${goalColors[goal.id] || '#6366f1'}20` }}>
										<span className="text-sm font-bold" style={{ color: goalColors[goal.id] || '#6366f1' }}>{i + 1}</span>
									</div>
									<span className="text-sm text-slate-300">{inst}</span>
									<ChevronRight className="w-4 h-4 text-slate-600 ml-auto" />
								</div>
							))}
						</div>

						{/* All Goals Summary */}
						<div className="mt-6 pt-4 border-t border-slate-800/60">
							<p className="text-sm font-semibold text-white mb-3">All Goals Summary</p>
							<div className="space-y-2">
								{data.goals.map((g: any) => (
									<div key={g.id} className="flex items-center justify-between text-xs py-1.5">
										<span className="text-slate-400">{g.icon} {g.name}</span>
										<div className="flex items-center gap-3">
											<span className="text-slate-300">{fmt(g.monthly_sip_needed)}/mo</span>
											<span className={`w-16 text-right font-medium ${g.feasibility_pct >= 70 ? 'text-emerald-400' : g.feasibility_pct >= 40 ? 'text-amber-400' : 'text-red-400'}`}>{g.feasibility_pct}%</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</Card>
				</div>
			)}
		</div>
	);
}
