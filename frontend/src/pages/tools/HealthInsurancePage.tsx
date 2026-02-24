import React, { useState, useEffect } from 'react';
import { Heart, Shield, Users, AlertTriangle, CheckCircle, Info, Settings } from 'lucide-react';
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

export default function HealthInsurancePage() {
	const [data, setData] = useState<any>(null);
	const [profile, setProfile] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const fetchData = async () => {
		try {
			const [toolsRes, profileRes] = await Promise.all([
				toolsApi.healthInsurance(),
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
			<div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const rec = data.recommendations;
	const riskColor = data.health_risk === 'Low' ? 'emerald' : data.health_risk === 'Medium' ? 'amber' : 'red';

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-white flex items-center gap-2">
						<Heart className="w-6 h-6 text-pink-400" /> Health Insurance Optimizer
					</h1>
					<p className="text-slate-400 text-sm mt-1">Smart coverage analysis based on your profile</p>
				</div>
				<button onClick={() => setIsModalOpen(true)}
					className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-all">
					<Settings className="w-4 h-4" /> Refine Inputs
				</button>
			</div>

			{/* Risk Profile Cards */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
				{[
					{ label: 'Age', value: `${data.age} years`, icon: Users, color: 'indigo' },
					{ label: 'Health Risk', value: data.health_risk, icon: Heart, color: riskColor },
					{ label: 'Medical Inflation', value: `${data.medical_inflation_pct}%/yr`, icon: AlertTriangle, color: 'amber' },
					{ label: 'Family Size', value: `${data.family_size} members`, icon: Users, color: 'violet' },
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

			{/* Coverage Gap Analysis */}
			<Card>
				<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
					<Shield className="w-4 h-4 text-pink-400" /> Coverage Gap Analysis
				</p>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
					<div className="p-4 rounded-xl bg-slate-800/40 text-center">
						<p className="text-xs text-slate-500 mb-1">Employer Cover</p>
						<p className="text-2xl font-bold text-white">{fmt(data.employer_cover)}</p>
						<p className="text-xs text-amber-400 mt-1">Ends if you change jobs</p>
					</div>
					<div className="p-4 rounded-xl bg-slate-800/40 text-center">
						<p className="text-xs text-slate-500 mb-1">Recommended Total</p>
						<p className="text-2xl font-bold text-emerald-400">{fmt(rec.total_recommended)}</p>
						<p className="text-xs text-slate-400 mt-1">Base + Top-up</p>
					</div>
					<div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
						<p className="text-xs text-red-400 mb-1">Coverage Gap</p>
						<p className="text-2xl font-bold text-red-400">{fmt(data.coverage_gap)}</p>
						<p className="text-xs text-slate-400 mt-1">You need to bridge this</p>
					</div>
				</div>
			</Card>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{/* Recommendations */}
				<Card>
					<p className="text-sm font-semibold text-white mb-4">Recommended Plan Structure</p>
					<div className="space-y-3">
						<div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
							<div>
								<p className="text-sm font-medium text-emerald-400">Base Health Plan</p>
								<p className="text-xs text-slate-400">Sum insured: {fmt(rec.base_coverage)}</p>
							</div>
							<p className="text-sm font-bold text-white">~{fmt(rec.base_premium_estimate)}/yr</p>
						</div>
						<div className="flex items-center justify-between p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
							<div>
								<p className="text-sm font-medium text-indigo-400">Super Top-Up</p>
								<p className="text-xs text-slate-400">Sum insured: {fmt(rec.topup_coverage)}</p>
							</div>
							<p className="text-sm font-bold text-white">~{fmt(rec.topup_premium_estimate)}/yr</p>
						</div>
						<div className="flex items-center justify-between p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
							<div>
								<p className="text-sm font-medium text-violet-400">Plan Type</p>
								<p className="text-xs text-slate-400">{rec.plan_type}</p>
							</div>
							<CheckCircle className="w-5 h-5 text-violet-400" />
						</div>
						{rec.critical_illness_addon && (
							<div className="flex items-center justify-between p-3 rounded-xl bg-pink-500/10 border border-pink-500/20">
								<div>
									<p className="text-sm font-medium text-pink-400">Critical Illness Add-on</p>
									<p className="text-xs text-slate-400">Recommended for age {data.age}+</p>
								</div>
								<AlertTriangle className="w-5 h-5 text-pink-400" />
							</div>
						)}
					</div>
				</Card>

				{/* Comparison & Explanation */}
				<div className="space-y-4">
					<Card>
						<p className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
							<Info className="w-4 h-4 text-blue-400" /> In Simple Words
						</p>
						<p className="text-sm text-slate-300 leading-relaxed">{data.explanation}</p>
					</Card>

					<Card>
						<p className="text-sm font-semibold text-white mb-3">Family Floater vs Individual</p>
						{data.comparison.map((c: any, i: number) => (
							<div key={i} className="mb-3 p-3 rounded-xl bg-slate-800/40">
								<p className="text-sm font-medium text-white">{c.type}</p>
								<div className="flex gap-4 mt-1">
									<div className="flex items-start gap-1">
										<CheckCircle className="w-3 h-3 text-emerald-400 mt-0.5 flex-shrink-0" />
										<p className="text-xs text-slate-400">{c.pros}</p>
									</div>
									<div className="flex items-start gap-1">
										<AlertTriangle className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
										<p className="text-xs text-slate-400">{c.cons}</p>
									</div>
								</div>
							</div>
						))}
					</Card>
				</div>
			</div>

			{profile && (
				<InputModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					title="Refine Health Insurance Inputs"
					onSave={handleSaveInputs}
					initialData={{
						age: profile.age || 35,
						family_data: profile.family_data || '[]',
						city_type: profile.city_type || 'Tier 1',
						existing_health_cover: profile.existing_health_cover || 0,
					}}
					fields={[
						{ key: 'age', label: 'Your Age', type: 'number' },
						{ key: 'family_data', label: 'Family Members & Ages (JSON format, e.g. [{"name":"Wife", "age":30}])', type: 'text' },
						{
							key: 'city_type', label: 'City Type', type: 'select',
							options: [
								{ value: 'Tier 1', label: 'Tier 1 (Metro)' },
								{ value: 'Tier 2', label: 'Tier 2' },
								{ value: 'Tier 3', label: 'Tier 3' }
							]
						},
						{ key: 'existing_health_cover', label: 'Existing Health Coverage Amount', type: 'number', suffix: '₹' },
					]}
				/>
			)}
		</div>
	);
}
