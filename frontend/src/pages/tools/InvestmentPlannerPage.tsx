import React, { useState, useEffect } from 'react';
import { BarChart3, CheckCircle, Circle, TrendingUp, PiggyBank, Gem, Settings } from 'lucide-react';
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

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function InvestmentPlannerPage() {
	const [data, setData] = useState<any>(null);
	const [forecast, setForecast] = useState<any>(null);
	const [profile, setProfile] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [activeTab, setActiveTab] = useState('beginner');

	const fetchData = async () => {
		try {
			const [toolsRes, profileRes, forecastRes] = await Promise.all([
				toolsApi.investmentPlanner(),
				customerApi.profile(),
				toolsApi.aiForecast()
			]);
			setData(toolsRes.data);
			setProfile(profileRes.data);
			setForecast(forecastRes.data);
			if (!data) setActiveTab(toolsRes.data.current_stage);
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
			<div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const stageIcons: Record<string, any> = { beginner: PiggyBank, growth: TrendingUp, advanced: Gem };
	const stageColors: Record<string, string> = { beginner: 'emerald', growth: 'indigo', advanced: 'violet' };
	const stages = Object.entries(data.stages) as [string, any][];
	const currentStage = data.stages[activeTab];
	const color = stageColors[activeTab];

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-white flex items-center gap-2">
						<BarChart3 className="w-6 h-6 text-emerald-400" /> Smart Investment Planner
					</h1>
					<p className="text-slate-400 text-sm mt-1">India-friendly portfolio building in 3 stages</p>
				</div>
				<button onClick={() => setIsModalOpen(true)}
					className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-all">
					<Settings className="w-4 h-4" /> Refine Inputs
				</button>
			</div>

			{/* Stage Tabs */}
			<div className="flex gap-2">
				{stages.map(([key, stage]) => {
					const Icon = stageIcons[key];
					const isActive = activeTab === key;
					const isCurrent = data.current_stage === key;
					return (
						<button key={key} onClick={() => setActiveTab(key)}
							className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${isActive
								? `bg-${stageColors[key]}-600 text-white shadow-lg`
								: 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
								}`}>
							<Icon className="w-4 h-4" />
							{stage.label}
							{isCurrent && <span className="w-2 h-2 rounded-full bg-white animate-pulse" />}
						</button>
					);
				})}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{/* Stage Checklist */}
				<Card>
					<p className="text-sm font-semibold text-white mb-1">{currentStage.label} Stage</p>
					<p className="text-xs text-slate-500 mb-4">{currentStage.action}</p>
					<div className="space-y-3">
						{currentStage.checklist.map((item: any, i: number) => (
							<div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${item.done ? `bg-${color}-500/10 border border-${color}-500/20` : 'bg-slate-800/40'}`}>
								{item.done
									? <CheckCircle className={`w-5 h-5 text-${color}-400 flex-shrink-0`} />
									: <Circle className="w-5 h-5 text-slate-600 flex-shrink-0" />}
								<span className={`text-sm ${item.done ? `text-${color}-300` : 'text-slate-400'}`}>{item.item}</span>
							</div>
						))}
					</div>
					{data.current_stage === activeTab && (
						<div className={`mt-4 p-3 rounded-xl bg-${color}-500/10 border border-${color}-500/20`}>
							<p className={`text-xs text-${color}-300 font-medium`}>📍 You are currently at this stage</p>
						</div>
					)}
				</Card>

				{/* SIP & Allocation */}
				<div className="space-y-4">
					{/* SIP Amount */}
					<Card>
						<p className="text-sm font-semibold text-white mb-3">Recommended Monthly SIP</p>
						<div className="text-center py-4">
							<p className="text-4xl font-bold text-emerald-400">{fmt(data.sip_recommendation.monthly_amount)}</p>
							<p className="text-xs text-slate-400 mt-1">per month across all categories</p>
						</div>
					</Card>

					{/* Fund Categories */}
					<Card>
						<p className="text-sm font-semibold text-white mb-4">Fund Category Allocation</p>
						<div className="space-y-3">
							{data.sip_recommendation.categories.map((cat: any, i: number) => {
								const colors = ['#6366f1', '#8b5cf6', '#a78bfa', '#10b981', '#f59e0b'];
								return (
									<div key={i}>
										<div className="flex items-center justify-between text-xs mb-1">
											<span className="text-slate-400">{cat.name}</span>
											<span className="text-slate-300">{cat.pct}%</span>
										</div>
										<div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
											<div className="h-full rounded-full transition-all duration-1000" style={{ width: `${cat.pct}%`, background: colors[i % colors.length] }} />
										</div>
									</div>
								);
							})}
						</div>
					</Card>

					{/* Asset Allocation Summary */}
					<Card>
						<p className="text-sm font-semibold text-white mb-3">Risk-Adjusted Allocation</p>
						<div className="flex gap-3">
							{[
								{ label: 'Equity', pct: data.allocation.equity, color: '#6366f1' },
								{ label: 'Debt', pct: data.allocation.debt, color: '#10b981' },
								{ label: 'Gold', pct: data.allocation.gold, color: '#f59e0b' },
							].map(a => (
								<div key={a.label} className="flex-1 text-center p-3 rounded-xl bg-slate-800/40">
									<div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center" style={{ background: `${a.color}20`, border: `2px solid ${a.color}50` }}>
										<span className="text-xs font-bold" style={{ color: a.color }}>{a.pct}%</span>
									</div>
									<p className="text-xs text-slate-400">{a.label}</p>
								</div>
							))}
						</div>
					</Card>
				</div>
			</div>

			{/* AI Wealth Forecast Section */}
			{forecast && (
				<Card className="border-t-4 border-t-indigo-500">
					<div className="flex items-center justify-between mb-6">
						<div>
							<h3 className="text-lg font-bold text-white flex items-center gap-2">
								<TrendingUp className="w-5 h-5 text-indigo-400" /> AI Wealth Projection
							</h3>
							<p className="text-xs text-slate-400">Projected growth based on your risk profile and SIP</p>
						</div>
						<div className="text-right">
							<span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded-lg border border-indigo-500/30 font-semibold">
								{forecast.confidence_score}% Confidence
							</span>
						</div>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
						{/* Growth Visual */}
						<div className="lg:col-span-2 bg-slate-800/20 rounded-2xl p-4 border border-slate-700/30">
							<div className="flex items-end justify-between h-48 gap-1">
								{forecast.forecast.map((f: any, i: number) => {
									const maxWealth = forecast.forecast[forecast.forecast.length - 1].projected_wealth;
									const height = (f.projected_wealth / maxWealth) * 100;
									return (
										<div key={i} className="flex-1 flex flex-col items-center group">
											<div className="w-full bg-indigo-500/40 group-hover:bg-indigo-500 transition-all rounded-t-sm" style={{ height: `${height}%` }}>
												<div className="hidden group-hover:block absolute -top-8 bg-slate-900 border border-slate-700 px-2 py-1 rounded text-[10px] whitespace-nowrap z-10">
													{fmt(f.projected_wealth)}
												</div>
											</div>
											<span className="text-[10px] text-slate-500 mt-2">Yr {f.year}</span>
										</div>
									);
								})}
							</div>
						</div>

						{/* AI Insights & Recommendation */}
						<div className="space-y-4">
							<div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
								<p className="text-xs font-bold text-indigo-400 uppercase mb-2">AI Insights</p>
								<ul className="space-y-2">
									{forecast.insights.map((insight: string, i: number) => (
										<li key={i} className="text-sm text-slate-300 flex items-start gap-2">
											<div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
											{insight}
										</li>
									))}
								</ul>
							</div>
							<div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
								<p className="text-xs font-bold text-emerald-400 uppercase mb-1">Recommendation</p>
								<p className="text-sm text-slate-300">{forecast.recommendation}</p>
							</div>
						</div>
					</div>
				</Card>
			)}

			{profile && (
				<InputModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					title="Refine Investment Inputs"
					onSave={handleSaveInputs}
					initialData={{
						risk_tolerance: profile.risk_tolerance || 'Moderate',
						investment_horizon: profile.investment_horizon || 5,
						current_portfolio_value: profile.current_portfolio_value || 0,
						monthly_savings: profile.monthly_savings || 0,
					}}
					fields={[
						{
							key: 'risk_tolerance', label: 'Risk Tolerance', type: 'select',
							options: [
								{ value: 'Conservative', label: 'Conservative' },
								{ value: 'Moderate', label: 'Moderate' },
								{ value: 'Aggressive', label: 'Aggressive' }
							]
						},
						{ key: 'investment_horizon', label: 'Investment Horizon', type: 'number', suffix: 'years' },
						{ key: 'current_portfolio_value', label: 'Current Portfolio Value', type: 'number', suffix: '₹' },
						{ key: 'monthly_savings', label: 'Monthly Savings Amount', type: 'number', suffix: '₹' },
					]}
				/>
			)}
		</div>
	);
}
