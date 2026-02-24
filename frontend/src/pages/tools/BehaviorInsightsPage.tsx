import React, { useState, useEffect } from 'react';
import { Brain, AlertTriangle, Zap, Calendar, Bell, Settings } from 'lucide-react';
import { toolsApi, customerApi } from '../../services/apiService';
import InputModal from '../../components/InputModal';

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
	return (
		<div className={`rounded-2xl border border-slate-700/50 p-5 ${className}`}
			style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(12px)' }}>
			{children}
		</div>
	);
}

export default function BehaviorInsightsPage() {
	const [data, setData] = useState<any>(null);
	const [profile, setProfile] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const fetchData = async () => {
		try {
			const [toolsRes, profileRes] = await Promise.all([
				toolsApi.behaviorInsights(),
				customerApi.profile()
			]);
			setData(toolsRes.data);
			setProfile(profileRes.data);
		} catch (err) {
			console.error('Error fetching data:', err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchData();
	}, []);

	const handleSaveInputs = async (updatedData: any) => {
		await customerApi.updateProfile(updatedData);
		setLoading(true);
		await fetchData();
	};

	if (loading) return (
		<div className="flex items-center justify-center h-64">
			<div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const scoreColor = data.behavior_score >= 70 ? 'emerald' : data.behavior_score >= 40 ? 'amber' : 'red';
	const severityColors: Record<string, { bg: string; border: string; text: string }> = {
		high: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400' },
		medium: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400' },
		low: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400' },
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-white flex items-center gap-2">
						<Brain className="w-6 h-6 text-purple-400" /> AI Behavior Intelligence
					</h1>
					<p className="text-slate-400 text-sm mt-1">Detects spending patterns and gives proactive nudges</p>
				</div>
				<button onClick={() => setIsModalOpen(true)}
					className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-all">
					<Settings className="w-4 h-4" /> Refine Inputs
				</button>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
				{/* Behavior Score */}
				<Card className="text-center py-6">
					<div className="relative w-36 h-36 mx-auto mb-3">
						<svg viewBox="0 0 150 150" className="w-full h-full transform -rotate-90">
							<circle cx="75" cy="75" r="60" fill="none" stroke="#1e293b" strokeWidth="10" />
							<circle cx="75" cy="75" r="60" fill="none"
								stroke={scoreColor === 'emerald' ? '#10b981' : scoreColor === 'amber' ? '#f59e0b' : '#ef4444'}
								strokeWidth="10" strokeLinecap="round"
								strokeDasharray={`${data.behavior_score * 3.77} 377`} />
						</svg>
						<div className="absolute inset-0 flex flex-col items-center justify-center">
							<span className="text-3xl font-bold text-white">{data.behavior_score}</span>
							<span className="text-xs text-slate-400">Behavior Score</span>
						</div>
					</div>
					<p className="text-sm text-slate-400">
						Spending ratio: <span className="text-white font-medium">{Math.round(data.spending_ratio * 100)}%</span> of income
					</p>
				</Card>

				{/* Spending Triggers */}
				<Card className="lg:col-span-2">
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<AlertTriangle className="w-4 h-4 text-amber-400" /> Spending Triggers Detected
					</p>
					{data.triggers.length === 0 ? (
						<div className="text-center py-6">
							<p className="text-emerald-400 text-sm">No negative spending triggers detected! 🎉</p>
						</div>
					) : (
						<div className="space-y-3">
							{data.triggers.map((t: any, i: number) => {
								const colors = severityColors[t.severity] || severityColors.low;
								return (
									<div key={i} className={`p-4 rounded-xl ${colors.bg} border ${colors.border}`}>
										<div className="flex items-center gap-2 mb-1">
											<span className={`text-xs font-medium uppercase ${colors.text}`}>{t.severity}</span>
											<span className="text-sm font-medium text-white">{t.title}</span>
										</div>
										<p className="text-xs text-slate-400">{t.detail}</p>
									</div>
								);
							})}
						</div>
					)}
				</Card>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{/* Salary Day Insight */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<Calendar className="w-4 h-4 text-indigo-400" /> Salary Day Pattern
					</p>
					<div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 mb-3">
						<p className="text-sm text-indigo-300 font-medium">📊 {data.salary_day_insight.pattern}</p>
					</div>
					<div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
						<p className="text-sm text-emerald-300">💡 {data.salary_day_insight.recommendation}</p>
					</div>
				</Card>

				{/* Festival Alert */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<Bell className="w-4 h-4 text-amber-400" /> Upcoming Spending Alert
					</p>
					{data.upcoming_festival ? (
						<div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center py-6">
							<p className="text-3xl mb-2">🎉</p>
							<p className="text-lg font-bold text-white">{data.upcoming_festival}</p>
							<p className="text-sm text-amber-300 mt-2">Festival season ahead — plan your spending</p>
						</div>
					) : (
						<div className="text-center py-6">
							<p className="text-slate-400 text-sm">No major spending events in the near future</p>
						</div>
					)}
				</Card>
			</div>

			{/* AI Nudges */}
			<Card>
				<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
					<Zap className="w-4 h-4 text-yellow-400" /> AI Nudges
				</p>
				<div className="space-y-2">
					{data.nudges.map((nudge: string, i: number) => (
						<div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/40 hover:bg-slate-800/60 transition-colors">
							<div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
								<Zap className="w-3 h-3 text-yellow-400" />
							</div>
							<p className="text-sm text-slate-300">{nudge}</p>
						</div>
					))}
				</div>
			</Card>

			{profile && (
				<InputModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					title="Refine Behavioral Inputs"
					onSave={handleSaveInputs}
					initialData={{
						food_spending_change: profile.food_spending_change || 0,
						weekend_spike_pct: profile.weekend_spike_pct || 0,
						subscription_count: profile.subscription_count || 0,
					}}
					fields={[
						{ key: 'food_spending_change', label: 'Food Spending Change (e.g. 0.15 for +15%)', type: 'number' },
						{ key: 'weekend_spike_pct', label: 'Weekend Spike (e.g. 0.20 for +20%)', type: 'number' },
						{ key: 'subscription_count', label: 'Number of Active Subscriptions', type: 'number' },
					]}
				/>
			)}
		</div>
	);
}
