import React, { useState, useEffect } from 'react';
import { Shield, Calculator, Users, GraduationCap, Home, BadgeCheck, Settings } from 'lucide-react';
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
const fmtL = (n: number) => `₹${(n / 100000).toFixed(1)}L`;
const fmtCr = (n: number) => n >= 10000000 ? `₹${(n / 10000000).toFixed(1)}Cr` : fmtL(n);

export default function TermInsurancePage() {
	const [data, setData] = useState<any>(null);
	const [profile, setProfile] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const fetchData = async () => {
		try {
			const [toolsRes, profileRes] = await Promise.all([
				toolsApi.termInsurance(),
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
			<div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const bd = data.breakdown;
	const parts = [
		{ label: 'Income Replacement', value: bd.income_replacement, color: '#6366f1', icon: Calculator },
		{ label: 'Dependents Needs', value: bd.dependents_needs, color: '#8b5cf6', icon: Users },
		{ label: 'Education Costs', value: bd.education_costs, color: '#a78bfa', icon: GraduationCap },
		{ label: 'Loan Liabilities', value: bd.loan_liabilities, color: '#c4b5fd', icon: Home },
	];

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-white flex items-center gap-2">
						<Shield className="w-6 h-6 text-violet-400" /> Term Insurance Planner
					</h1>
					<p className="text-slate-400 text-sm mt-1">Pure math. No agent bias. Protect your family's future.</p>
				</div>
				<button onClick={() => setIsModalOpen(true)}
					className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-all">
					<Settings className="w-4 h-4" /> Refine Inputs
				</button>
			</div>

			{/* Recommended Coverage Hero */}
			<Card className="text-center py-8">
				<p className="text-xs text-slate-500 mb-2">Recommended Total Coverage</p>
				<p className="text-5xl font-bold text-white">{fmtCr(data.recommended_total)}</p>
				<p className="text-sm text-emerald-400 mt-2">
					{data.additional_cover_needed > 0
						? `Top-up of ${fmtCr(data.additional_cover_needed)} recommended`
						: 'Existing coverage is adequate'}
				</p>
				<div className="flex items-center justify-center gap-2 mt-4">
					<BadgeCheck className="w-5 h-5 text-emerald-400" />
					<span className="text-xs text-emerald-400 font-medium">{data.transparency_note}</span>
				</div>
			</Card>

			{/* Coverage Breakdown */}
			<Card>
				<p className="text-sm font-semibold text-white mb-4">Coverage Breakdown</p>
				<div className="space-y-3">
					{parts.map(({ label, value, color, icon: Icon }) => {
						const pct = (value / data.recommended_total) * 100;
						return (
							<div key={label}>
								<div className="flex items-center justify-between text-xs mb-1">
									<span className="text-slate-400 flex items-center gap-1.5">
										<Icon className="w-3.5 h-3.5" style={{ color }} />
										{label}
									</span>
									<span className="text-slate-300">{fmtL(value)} ({pct.toFixed(0)}%)</span>
								</div>
								<div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
									<div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: color }} />
								</div>
							</div>
						);
					})}
				</div>
			</Card>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{/* Affordability */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4">Premium Affordability</p>
					<div className="grid grid-cols-2 gap-4">
						<div className="p-4 rounded-xl bg-slate-800/40 text-center">
							<p className="text-xs text-slate-500 mb-1">Monthly (Low)</p>
							<p className="text-2xl font-bold text-emerald-400">{fmt(data.premium_range.monthly_low)}</p>
							<p className="text-xs text-slate-500 mt-1">Healthy non-smoker</p>
						</div>
						<div className="p-4 rounded-xl bg-slate-800/40 text-center">
							<p className="text-xs text-slate-500 mb-1">Monthly (High)</p>
							<p className="text-2xl font-bold text-amber-400">{fmt(data.premium_range.monthly_high)}</p>
							<p className="text-xs text-slate-500 mt-1">Average profile</p>
						</div>
					</div>
					<div className="mt-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
						<p className="text-sm text-slate-300">
							Premium is just <span className="text-indigo-400 font-bold">{data.affordability_pct}%</span> of your monthly income
						</p>
					</div>
				</Card>

				{/* Key Details */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4">Key Details</p>
					<div className="space-y-3">
						<div className="flex justify-between py-2 border-b border-slate-800/60">
							<span className="text-sm text-slate-400">Annual Income</span>
							<span className="text-sm text-white font-medium">{fmt(data.annual_income)}</span>
						</div>
						<div className="flex justify-between py-2 border-b border-slate-800/60">
							<span className="text-sm text-slate-400">Policy Term</span>
							<span className="text-sm text-white font-medium">{data.policy_term_years} years</span>
						</div>
						<div className="flex justify-between py-2 border-b border-slate-800/60">
							<span className="text-sm text-slate-400">Existing Cover</span>
							<span className="text-sm text-white font-medium">{fmtCr(data.existing_cover)}</span>
						</div>
						<div className="flex justify-between py-2">
							<span className="text-sm text-slate-400">Coverage Multiple</span>
							<span className="text-sm text-violet-400 font-medium">{Math.round(data.recommended_total / data.annual_income)}x income</span>
						</div>
					</div>
					<div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
						<p className="text-xs text-emerald-300">{data.transparency_note}</p>
					</div>
				</Card>
			</div>

			{
				profile && (
					<InputModal
						isOpen={isModalOpen}
						onClose={() => setIsModalOpen(false)}
						title="Refine Term Insurance Inputs"
						onSave={handleSaveInputs}
						initialData={{
							monthly_income: profile.monthly_income || 0,
							investment_horizon: profile.investment_horizon || 20,
							dependents_count: profile.dependents_count || 0,
							existing_term_cover: profile.existing_term_cover || 0,
						}}
						fields={[
							{ key: 'monthly_income', label: 'Monthly Income', type: 'number', suffix: '₹' },
							{ key: 'investment_horizon', label: 'Years to Retirement', type: 'number', suffix: 'years' },
							{ key: 'dependents_count', label: 'Number of Dependents', type: 'number' },
							{ key: 'existing_term_cover', label: 'Existing Term Insurance Cover', type: 'number', suffix: '₹' },
						]}
					/>
				)
			}
		</div >
	);
}
