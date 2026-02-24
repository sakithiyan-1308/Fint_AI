import React, { useState, useEffect } from 'react';
import { Map, CheckCircle, Circle, ChevronRight } from 'lucide-react';
import { toolsApi } from '../../services/apiService';

function Card({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
	return (
		<div className={`rounded-2xl border border-slate-700/50 p-5 ${className}`}
			style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(12px)', ...style }}>
			{children}
		</div>
	);
}

const stageColors: Record<string, { bg: string; border: string; text: string; glow: string }> = {
	stability: { bg: 'rgba(16,185,129,0.1)', border: '#10b98140', text: '#10b981', glow: '0 0 30px rgba(16,185,129,0.2)' },
	growth: { bg: 'rgba(99,102,241,0.1)', border: '#6366f140', text: '#6366f1', glow: '0 0 30px rgba(99,102,241,0.2)' },
	wealth: { bg: 'rgba(139,92,246,0.1)', border: '#8b5cf640', text: '#8b5cf6', glow: '0 0 30px rgba(139,92,246,0.2)' },
	freedom: { bg: 'rgba(245,158,11,0.1)', border: '#f59e0b40', text: '#f59e0b', glow: '0 0 30px rgba(245,158,11,0.2)' },
};

export default function FinancialJourneyPage() {
	const [data, setData] = useState<any>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		toolsApi.financialJourney().then(r => setData(r.data)).finally(() => setLoading(false));
	}, []);

	if (loading) return (
		<div className="flex items-center justify-center h-64">
			<div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
		</div>
	);
	if (!data) return <div className="text-red-400 text-center mt-10">Failed to load data.</div>;

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-white flex items-center gap-2">
					<Map className="w-6 h-6 text-violet-400" /> Financial Journey Timeline
				</h1>
				<p className="text-slate-400 text-sm mt-1">Your path from stability to financial freedom</p>
			</div>

			{/* Overall Progress */}
			<Card>
				<div className="flex items-center justify-between mb-3">
					<p className="text-sm font-semibold text-white">Overall Progress</p>
					<span className="text-sm text-indigo-400 font-bold">{data.progress_pct}%</span>
				</div>
				<div className="h-3 rounded-full bg-slate-800 overflow-hidden">
					<div className="h-full rounded-full transition-all duration-1000"
						style={{
							width: `${data.progress_pct}%`,
							background: 'linear-gradient(90deg, #10b981, #6366f1, #8b5cf6, #f59e0b)',
						}} />
				</div>
				<p className="text-xs text-slate-500 mt-2">{data.done_items} of {data.total_items} milestones completed</p>
			</Card>

			{/* Journey Timeline */}
			<div className="relative">
				{/* Connecting Line */}
				<div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500/30 via-violet-500/30 to-amber-500/30 hidden lg:block" />

				<div className="space-y-6">
					{data.stages.map((stage: any, idx: number) => {
						const colors = stageColors[stage.id] || stageColors.stability;
						const isCurrent = data.current_stage === stage.id;
						const allDone = stage.checklist.every((c: any) => c.done);
						const doneCt = stage.checklist.filter((c: any) => c.done).length;

						return (
							<div key={stage.id} className="relative">
								{/* Stage Card */}
								<Card className={isCurrent ? 'ring-1' : ''}
									style={isCurrent ? { boxShadow: colors.glow, borderColor: colors.border } : {}}>
									<div className="flex items-start gap-4">
										{/* Stage indicator */}
										<div className="flex flex-col items-center">
											<div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
												style={{ background: colors.bg, border: `2px solid ${colors.border}` }}>
												{stage.emoji}
											</div>
											{isCurrent && (
												<span className="text-[10px] font-bold mt-1.5 px-2 py-0.5 rounded-full"
													style={{ background: colors.bg, color: colors.text, border: `1px solid ${colors.border}` }}>
													YOU ARE HERE
												</span>
											)}
										</div>

										{/* Stage content */}
										<div className="flex-1">
											<div className="flex items-center justify-between mb-3">
												<div>
													<p className="text-lg font-bold text-white">Stage {idx + 1}: {stage.label}</p>
													<p className="text-xs text-slate-500">{doneCt}/{stage.checklist.length} completed</p>
												</div>
												{allDone && (
													<span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full border border-emerald-500/30">✓ Complete</span>
												)}
											</div>

											{/* Checklist */}
											<div className="space-y-2">
												{stage.checklist.map((item: any, i: number) => (
													<div key={i} className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${item.done ? 'bg-slate-800/20' : 'bg-slate-800/40'}`}>
														{item.done
															? <CheckCircle className="w-5 h-5 flex-shrink-0" style={{ color: colors.text }} />
															: <Circle className="w-5 h-5 text-slate-600 flex-shrink-0" />}
														<span className={`text-sm ${item.done ? 'text-slate-500 line-through' : 'text-slate-300'}`}>{item.item}</span>
													</div>
												))}
											</div>
										</div>
									</div>
								</Card>

								{/* Arrow between stages */}
								{idx < data.stages.length - 1 && (
									<div className="flex justify-center py-1">
										<ChevronRight className="w-5 h-5 text-slate-700 rotate-90" />
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
