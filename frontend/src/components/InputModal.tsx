import React, { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';

interface Field {
	label: string;
	key: string;
	type: 'number' | 'text' | 'select' | 'boolean';
	options?: { value: string; label: string }[];
	placeholder?: string;
	suffix?: string;
}

interface InputModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	fields: Field[];
	initialData: Record<string, any>;
	onSave: (data: Record<string, any>) => Promise<void>;
}

export default function InputModal({ isOpen, onClose, title, fields, initialData, onSave }: InputModalProps) {
	const [formData, setFormData] = useState<Record<string, any>>(initialData);
	const [loading, setLoading] = useState(false);

	if (!isOpen) return null;

	const handleChange = (key: string, value: any) => {
		setFormData(prev => ({ ...prev, [key]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			await onSave(formData);
			onClose();
		} catch (err) {
			console.error('Failed to save data:', err);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
			<div className="w-full max-w-md bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
				<div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
					<h3 className="text-lg font-bold text-white">{title}</h3>
					<button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
						<X className="w-5 h-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="p-6 space-y-4">
					<div className="grid grid-cols-1 gap-4">
						{fields.map((field) => (
							<div key={field.key} className="space-y-1.5">
								<label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
									{field.label}
								</label>

								{field.type === 'select' ? (
									<select
										value={formData[field.key] || ''}
										onChange={(e) => handleChange(field.key, e.target.value)}
										className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition-colors"
									>
										{field.options?.map(opt => (
											<option key={opt.value} value={opt.value}>{opt.label}</option>
										))}
									</select>
								) : field.type === 'boolean' ? (
									<div className="flex items-center gap-3 py-2">
										<button
											type="button"
											onClick={() => handleChange(field.key, !formData[field.key])}
											className={`w-12 h-6 rounded-full transition-colors relative ${formData[field.key] ? 'bg-indigo-600' : 'bg-slate-700'}`}
										>
											<div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${formData[field.key] ? 'translate-x-6' : ''}`} />
										</button>
										<span className="text-sm text-slate-300">{formData[field.key] ? 'Yes' : 'No'}</span>
									</div>
								) : (
									<div className="relative">
										<input
											type={field.type === 'number' ? 'number' : 'text'}
											value={formData[field.key] ?? ''}
											onChange={(e) => handleChange(field.key, field.type === 'number' ? parseFloat(e.target.value) : e.target.value)}
											placeholder={field.placeholder}
											className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition-colors"
										/>
										{field.suffix && (
											<span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">
												{field.suffix}
											</span>
										)}
									</div>
								)}
							</div>
						))}
					</div>

					<div className="pt-4">
						<button
							type="submit"
							disabled={loading}
							className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
						>
							{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
							Save Changes
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
