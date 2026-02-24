import React, { useState, useEffect } from 'react';
import { Receipt, PiggyBank, Building, Landmark, CheckCircle, Zap, Settings } from 'lucide-react';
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

export default function TaxOptimizerPage() {
	const [data, setData] = useState<any>(null);
	const [profile, setProfile] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const fetchData = async () => {
		try {
			const [toolsRes, profileRes] = await Promise.all([
				toolsApi.taxOptimizer(),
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
			<div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-white flex items-center gap-2">
						<Receipt className="w-6 h-6 text-teal-400" /> Tax Optimization Engine
					</h1>
					<p className="text-slate-400 text-sm mt-1">Maximize deductions, minimize outflow</p>
				</div>
				<button onClick={() => setIsModalOpen(true)}
					className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-all">
					<Settings className="w-4 h-4" /> Refine Inputs
				</button>
			</div>

			{/* Hero Savings Card */}
			<Card className="text-center py-8 border-l-4 border-l-emerald-500">
				<p className="text-xs text-slate-500 mb-2">Potential Tax Savings This Year</p>
				<p className="text-5xl font-bold text-emerald-400">{fmt(data.total_potential_savings)}</p>
				<p className="text-sm text-slate-400 mt-2">on annual income of {fmt(data.annual_income)}</p>
			</Card>

			{/* Top Row: Tax & Income */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Card>
					<p className="text-xs text-slate-500 mb-1">Annual Income</p>
					<p className="text-xl font-bold text-white">{fmt(data.annual_income)}</p>
				</Card>
				<Card>
					<p className="text-xs text-slate-500 mb-1">Estimated Tax (Old Regime)</p>
					<p className="text-xl font-bold text-red-400">{fmt(data.current_tax_estimate)}</p>
				</Card>
				<Card>
					<p className="text-xs text-slate-500 mb-1">{data.insight}</p>
					<p className="text-xl font-bold text-emerald-400">{fmt(data.total_potential_savings)}</p>
				</Card>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{/* Section 80C */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<PiggyBank className="w-4 h-4 text-indigo-400" /> Section 80C (Limit: {fmt(data.section_80c.limit)})
					</p>
					<div className="space-y-3">
						<div>
							<div className="flex justify-between text-xs mb-1">
								<span className="text-slate-400">EPF Contribution</span>
								<span className="text-slate-300">{fmt(data.section_80c.epf)}</span>
							</div>
							<div className="h-2 rounded-full bg-slate-800">
								<div className="h-full rounded-full bg-indigo-500" style={{ width: `${(data.section_80c.epf / data.section_80c.limit) * 100}%` }} />
							</div>
						</div>
						<div>
							<div className="flex justify-between text-xs mb-1">
								<span className="text-slate-400">ELSS Potential</span>
								<span className="text-emerald-400">{fmt(data.section_80c.elss_potential)}</span>
							</div>
							<div className="h-2 rounded-full bg-slate-800">
								<div className="h-full rounded-full bg-emerald-500" style={{ width: `${(data.section_80c.elss_potential / data.section_80c.limit) * 100}%` }} />
							</div>
						</div>
						<div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
							<p className="text-xs text-indigo-300">
								{data.section_80c.remaining > 0
									? `₹${data.section_80c.remaining.toLocaleString('en-IN')} remaining — invest in ELSS or PPF`
									: '✅ 80C fully utilized!'
								}
							</p>
						</div>
					</div>
				</Card>

				{/* Section 80D */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<Building className="w-4 h-4 text-pink-400" /> Section 80D (Health Insurance)
					</p>
					<div className="grid grid-cols-2 gap-3 mb-4">
						<div className="p-3 rounded-xl bg-slate-800/40 text-center">
							<p className="text-xs text-slate-500">Self & Family</p>
							<p className="text-lg font-bold text-white">{fmt(data.section_80d.self_family_limit)}</p>
							<p className="text-xs text-slate-500">limit</p>
						</div>
						<div className="p-3 rounded-xl bg-slate-800/40 text-center">
							<p className="text-xs text-slate-500">Parents</p>
							<p className="text-lg font-bold text-white">{fmt(data.section_80d.parents_limit)}</p>
							<p className="text-xs text-slate-500">limit</p>
						</div>
					</div>
					<div className="p-3 rounded-xl bg-pink-500/10 border border-pink-500/20">
						<p className="text-xs text-pink-300">Unclaimed potential: {fmt(data.section_80d.potential_savings)} — get parents' health cover</p>
					</div>
				</Card>

				{/* HRA */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<Building className="w-4 h-4 text-amber-400" /> HRA Optimization
					</p>
					<div className="flex items-center justify-between py-3 border-b border-slate-800/60">
						<span className="text-sm text-slate-400">Annual HRA</span>
						<span className="text-sm text-white font-medium">{fmt(data.hra.annual_hra)}</span>
					</div>
					<div className="flex items-center justify-between py-3">
						<span className="text-sm text-slate-400">Potential Tax Saving</span>
						<span className="text-sm text-emerald-400 font-medium">{fmt(data.hra.potential_saving)}</span>
					</div>
				</Card>

				{/* NPS */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
						<Landmark className="w-4 h-4 text-violet-400" /> NPS Benefits (80CCD 1B)
					</p>
					<div className="flex items-center justify-between py-3 border-b border-slate-800/60">
						<span className="text-sm text-slate-400">Additional Deduction</span>
						<span className="text-sm text-white font-medium">{fmt(data.nps.additional_deduction)}</span>
					</div>
					<div className="flex items-center justify-between py-3">
						<span className="text-sm text-slate-400">Tax Saving</span>
						<span className="text-sm text-emerald-400 font-medium">{fmt(data.nps.tax_saving)}</span>
					</div>
				</Card>
			</div>

			{/* Suggestions */}
			<Card>
				<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
					<Zap className="w-4 h-4 text-amber-400" /> Smart Suggestions
				</p>
				<div className="space-y-2">
					{data.suggestions.map((s: string, i: number) => (
						<div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/40">
							<CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
							<p className="text-sm text-slate-300">{s}</p>
						</div>
					))}
				</div>
			</Card>

			{profile && (
				<InputModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					title="Refine Tax Inputs"
					onSave={handleSaveInputs}
					initialData={{
						tax_regime: profile.tax_regime || 'New',
						monthly_income: profile.monthly_income || 0,
						current_80c_amount: profile.current_80c_amount || 0,
						hra_eligibility: profile.hra_eligibility || false,
						nps_contribution: profile.nps_contribution || 0,
						age: profile.age || 35,
					}}
					fields={[
						{
							key: 'tax_regime', label: 'Tax Regime', type: 'select',
							options: [
								{ value: 'New', label: 'New (Default)' },
								{ value: 'Old', label: 'Old' }
							]
						},
						{ key: 'monthly_income', label: 'Monthly Income', type: 'number', suffix: '₹' },
						{ key: 'current_80c_amount', label: '80C Investment (EPF, LIC, ELSS)', type: 'number', suffix: '₹' },
						{ key: 'hra_eligibility', label: 'Eligible for HRA?', type: 'boolean' },
						{ key: 'nps_contribution', label: 'Yearly NPS Contribution', type: 'number', suffix: '₹' },
						{ key: 'age', label: 'Your Age', type: 'number' },
					]}
				/>
			)}
		</div>
	);
}
