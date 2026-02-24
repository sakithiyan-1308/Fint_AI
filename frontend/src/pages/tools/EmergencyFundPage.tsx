import React, { useState, useEffect } from 'react';
import { Shield, Wallet, AlertTriangle, Lock, Zap, ChevronRight, Settings } from 'lucide-react';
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

export default function EmergencyFundPage() {
	const [data, setData] = useState<any>(null);
	const [profile, setProfile] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const fetchData = async () => {
		try {
			const [toolsRes, profileRes] = await Promise.all([
				toolsApi.emergencyFund(),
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
			<div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const progressColor = data.protection_pct >= 70 ? 'emerald' : data.protection_pct >= 40 ? 'amber' : 'red';

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-white flex items-center gap-2">
						<Shield className="w-6 h-6 text-emerald-400" /> Emergency Fund Builder
					</h1>
					<p className="text-slate-400 text-sm mt-1">Build your financial safety net against unexpected shocks</p>
				</div>
				<button onClick={() => setIsModalOpen(true)}
					className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-all">
					<Settings className="w-4 h-4" /> Refine Inputs
				</button>
			</div>

			{/* Protection Gauge */}
			<Card className="text-center py-8">
				<div className="relative w-48 h-48 mx-auto mb-4">
					<svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
						<circle cx="100" cy="100" r="85" fill="none" stroke="#1e293b" strokeWidth="12" />
						<circle cx="100" cy="100" r="85" fill="none"
							stroke={progressColor === 'emerald' ? '#10b981' : progressColor === 'amber' ? '#f59e0b' : '#ef4444'}
							strokeWidth="12" strokeLinecap="round"
							strokeDasharray={`${data.protection_pct * 5.34} 534`}
							className="transition-all duration-1000" />
					</svg>
					<div className="absolute inset-0 flex flex-col items-center justify-center">
						<span className="text-4xl font-bold text-white">{data.protection_pct}%</span>
						<span className="text-xs text-slate-400">Protected</span>
					</div>
				</div>
				<p className="text-sm text-slate-300 font-medium">{data.insight}</p>
			</Card>

			{/* Fund Status Grid */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
				{[
					{ label: 'Current Fund', value: `₹${data.current_fund.toLocaleString('en-IN')}`, icon: Wallet, color: 'indigo' },
					{ label: 'Recommended', value: `₹${data.ideal_recommended.toLocaleString('en-IN')}`, icon: Shield, color: 'emerald' },
					{ label: 'Monthly Expenses', value: `₹${data.monthly_expenses.toLocaleString('en-IN')}`, icon: Zap, color: 'amber' },
					{ label: 'Job Risk', value: data.job_risk_label, icon: AlertTriangle, color: data.job_risk_label === 'High' ? 'red' : data.job_risk_label === 'Medium' ? 'amber' : 'emerald' },
				].map(({ label, value, icon: Icon, color }) => (
					<Card key={label}>
						<div className="flex items-center justify-between mb-2">
							<p className="text-xs text-slate-500">{label}</p>
							<Icon className={`w-4 h-4 text-${color}-400`} />
						</div>
						<p className="text-xl font-bold text-white">{value}</p>
					</Card>
				))}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{/* Fund Range */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4">Ideal Fund Range</p>
					<div className="space-y-3">
						<div>
							<div className="flex justify-between text-xs mb-1">
								<span className="text-slate-400">Minimum (3 months)</span>
								<span className="text-slate-300">₹{data.ideal_min.toLocaleString('en-IN')}</span>
							</div>
							<div className="h-2 rounded-full bg-slate-800">
								<div className="h-full rounded-full bg-amber-500/60" style={{ width: `${Math.min(100, (data.current_fund / data.ideal_min) * 100)}%` }} />
							</div>
						</div>
						<div>
							<div className="flex justify-between text-xs mb-1">
								<span className="text-slate-400">Recommended ({data.job_risk_label === 'High' ? '9' : '6'} months)</span>
								<span className="text-emerald-400">₹{data.ideal_recommended.toLocaleString('en-IN')}</span>
							</div>
							<div className="h-2 rounded-full bg-slate-800">
								<div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (data.current_fund / data.ideal_recommended) * 100)}%` }} />
							</div>
						</div>
						<div>
							<div className="flex justify-between text-xs mb-1">
								<span className="text-slate-400">Maximum (12 months)</span>
								<span className="text-slate-300">₹{data.ideal_max.toLocaleString('en-IN')}</span>
							</div>
							<div className="h-2 rounded-full bg-slate-800">
								<div className="h-full rounded-full bg-indigo-500/40" style={{ width: `${Math.min(100, (data.current_fund / data.ideal_max) * 100)}%` }} />
							</div>
						</div>
					</div>
					<div className="mt-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
						<p className="text-xs text-indigo-300 flex items-center gap-1"><Zap className="w-3 h-3" /> Auto-Save Suggestion</p>
						<p className="text-sm text-white mt-1">Save <span className="text-emerald-400 font-bold">₹{data.auto_save_amount.toLocaleString('en-IN')}</span>/month → Goal in <span className="text-indigo-400 font-bold">{data.months_to_goal} months</span></p>
					</div>
				</Card>

				{/* Safe-to-Use Rules */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<Lock className="w-4 h-4 text-amber-400" /> Safe-to-Use Rules
					</p>
					<div className="space-y-3">
						{data.safe_to_use_rules.map((rule: string, i: number) => (
							<div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/40">
								<ChevronRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
								<p className="text-sm text-slate-300">{rule}</p>
							</div>
						))}
					</div>
					<div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
						<p className="text-xs text-red-300 flex items-center gap-1"><Lock className="w-3 h-3" /> Emergency-Only Lock</p>
						<p className="text-sm text-slate-400 mt-1">This fund is locked for genuine emergencies only. Accessing it triggers a 48-hour cooling period and notification.</p>
					</div>
				</Card>
			</div>

			{
				profile && (
					<InputModal
						isOpen={isModalOpen}
						onClose={() => setIsModalOpen(false)}
						title="Refine Cashflow & Emergency Inputs"
						onSave={handleSaveInputs}
						initialData={{
							monthly_fixed_expenses: profile.monthly_fixed_expenses || 0,
							monthly_variable_expenses: profile.monthly_variable_expenses || 0,
							essential_expenses: profile.essential_expenses || 0,
							job_stability: profile.job_stability || 'Medium',
							dependents_count: profile.dependents_count || 0,
							city_type: profile.city_type || 'Tier 1',
						}}
						fields={[
							{ key: 'monthly_fixed_expenses', label: 'Monthly Fixed Expenses (Rent, EMIs)', type: 'number', suffix: '₹' },
							{ key: 'monthly_variable_expenses', label: 'Monthly Variable Expenses', type: 'number', suffix: '₹' },
							{ key: 'essential_expenses', label: 'Essential Expenses (Food, Utilities)', type: 'number', suffix: '₹' },
							{
								key: 'job_stability', label: 'Job Stability', type: 'select',
								options: [
									{ value: 'High', label: 'High (Secure)' },
									{ value: 'Medium', label: 'Medium' },
									{ value: 'Low', label: 'Low (Unstable/Freelance)' }
								]
							},
							{ key: 'dependents_count', label: 'Number of Dependents', type: 'number' },
							{
								key: 'city_type', label: 'City Type', type: 'select',
								options: [
									{ value: 'Tier 1', label: 'Tier 1 (Metro)' },
									{ value: 'Tier 2', label: 'Tier 2' },
									{ value: 'Tier 3', label: 'Tier 3' }
								]
							},
						]}
					/>
				)
			}
		</div >
	);
}
