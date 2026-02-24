import React, { useState, useEffect } from 'react';
import { FileText, TrendingUp, AlertTriangle, Lightbulb, ArrowRight, Shield } from 'lucide-react';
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

export default function WeeklyCFOReportPage() {
	const [data, setData] = useState<any>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		toolsApi.weeklyReport().then(r => setData(r.data)).finally(() => setLoading(false));
	}, []);

	if (loading) return (
		<div className="flex items-center justify-center h-64">
			<div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	const sections = [
		{
			title: 'What Improved',
			icon: TrendingUp,
			color: 'emerald',
			items: data.improvements,
			emptyMsg: 'Keep building — improvements will show up here.',
		},
		{
			title: 'Risks Detected',
			icon: AlertTriangle,
			color: 'red',
			items: data.risks,
			emptyMsg: 'No major risks detected. Great job!',
		},
		{
			title: 'Savings Opportunities',
			icon: Lightbulb,
			color: 'amber',
			items: data.opportunities,
			emptyMsg: 'No new opportunities this week.',
		},
		{
			title: 'Next Smart Move',
			icon: ArrowRight,
			color: 'indigo',
			items: data.next_moves,
			emptyMsg: 'You\'re on track — keep going!',
		},
	];

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-white flex items-center gap-2">
						<FileText className="w-6 h-6 text-blue-400" /> Weekly CFO Report
					</h1>
					<p className="text-slate-400 text-sm mt-1">Your financial health summary — {data.report_date}</p>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
				{[
					{ label: 'Wellness Score', value: data.summary.wellness_score.toString(), color: data.summary.wellness_score >= 60 ? 'emerald' : 'amber' },
					{ label: 'Total Balance', value: fmt(data.summary.total_balance), color: 'indigo' },
					{ label: 'Monthly EMI', value: fmt(data.summary.total_emi), color: 'amber' },
					{ label: 'Savings Rate', value: `${data.summary.savings_rate}%`, color: data.summary.savings_rate >= 15 ? 'emerald' : 'red' },
				].map(({ label, value, color }) => (
					<Card key={label}>
						<p className="text-xs text-slate-500 mb-1">{label}</p>
						<p className={`text-xl font-bold text-${color}-400`}>{value}</p>
					</Card>
				))}
			</div>

			{/* Report Sections */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				{sections.map(({ title, icon: Icon, color, items, emptyMsg }) => (
					<Card key={title}>
						<p className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
							<Icon className={`w-4 h-4 text-${color}-400`} />
							{title}
						</p>
						{items.length === 0 ? (
							<p className="text-slate-400 text-sm py-2">{emptyMsg}</p>
						) : (
							<div className="space-y-2">
								{items.map((item: string, i: number) => (
									<div key={i} className={`flex items-start gap-3 p-3 rounded-xl bg-${color}-500/5 border border-${color}-500/10`}>
										<div className={`w-1.5 h-1.5 rounded-full bg-${color}-400 mt-2 flex-shrink-0`} />
										<p className="text-sm text-slate-300">{item}</p>
									</div>
								))}
							</div>
						)}
					</Card>
				))}
			</div>

			{/* Trust & Transparency */}
			<Card className="border-l-4 border-l-emerald-500">
				<div className="flex items-start gap-3">
					<Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
					<div>
						<p className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
							Trust & Transparency
							{data.trust_transparency.commission_free && (
								<span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">Commission-Free</span>
							)}
						</p>
						<p className="text-sm text-slate-400">{data.trust_transparency.note}</p>
					</div>
				</div>
			</Card>
		</div>
	);
}
