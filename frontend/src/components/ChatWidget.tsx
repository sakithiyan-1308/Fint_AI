import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Loader2, Globe, Bot } from 'lucide-react';
import type { ChatMessage } from '../types';
import { customerApi } from '../services/apiService';

const LANGUAGES = [
    { code: 'en', label: 'English', greeting: 'How can I help you with your finances today?' },
    { code: 'ta', label: 'தமிழ்', greeting: 'இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?' },
];

const QUICK_QUESTIONS = {
    en: ['How can I improve my score?', 'What is credit utilization?', 'Tax saving tips'],
    ta: ['என் மதிப்பை எப்படி மேம்படுத்துவது?', 'கடன் பயன்பாடு என்றால் என்ன?', 'வரி சேமிப்பு குறிப்புகள்'],
};

interface ChatWidgetProps {
    userFullName: string;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ userFullName }) => {
    const [open, setOpen] = useState(false);
    const [lang, setLang] = useState<'en' | 'ta'>('en');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    const langInfo = LANGUAGES.find(l => l.code === lang)!;

    useEffect(() => {
        if (open && messages.length === 0) {
            setMessages([{ role: 'assistant', text: `Hello ${userFullName.split(' ')[0]}! ${langInfo.greeting}`, timestamp: new Date() }]);
        }
    }, [open]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (text: string) => {
        if (!text.trim() || loading) return;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text, timestamp: new Date() }]);
        setLoading(true);
        try {
            const res = await customerApi.chat(text, lang);
            setMessages(prev => [...prev, { role: 'assistant', text: res.data.reply, timestamp: new Date() }]);
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', text: lang === 'ta' ? 'மன்னிக்கவும், தற்போது பிழை உள்ளது.' : 'Sorry, something went wrong. Please try again.', timestamp: new Date() }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Floating button */}
            {!open && (
                <button onClick={() => setOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg flex items-center justify-center transition-all hover:scale-110 z-50" style={{ boxShadow: '0 0 30px rgba(99,102,241,0.5)' }}>
                    <MessageSquare className="w-6 h-6" />
                </button>
            )}

            {/* Chat panel */}
            {open && (
                <div className="fixed bottom-6 right-6 w-96 h-[560px] rounded-2xl border border-slate-700/50 flex flex-col z-50 overflow-hidden" style={{ background: 'rgba(2,6,23,0.95)', backdropFilter: 'blur(20px)', boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}>
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-slate-800/60 bg-indigo-950/50">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white">Fint AI Advisor</p>
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    <p className="text-xs text-emerald-400">Intelligence Online</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {/* Language toggle */}
                            <button onClick={() => { setLang(l => l === 'en' ? 'ta' : 'en'); setMessages([]); }} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/60 text-xs text-slate-400 hover:text-white transition-colors">
                                <Globe className="w-3 h-3" /> {lang === 'en' ? 'EN' : 'தமிழ்'}
                            </button>
                            <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-lg bg-slate-800/60 text-slate-400 hover:text-white flex items-center justify-center transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-sm' : 'text-slate-200 rounded-bl-sm border border-slate-700/50'} `} style={m.role === 'assistant' ? { background: 'rgba(30,41,59,0.8)' } : {}}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm border border-slate-700/50 text-slate-400" style={{ background: 'rgba(30,41,59,0.8)' }}>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Quick questions */}
                    {messages.length <= 2 && (
                        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                            {QUICK_QUESTIONS[lang].map(q => (
                                <button key={q} onClick={() => sendMessage(q)} className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-400 transition-colors">
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="p-4 border-t border-slate-800/60">
                        <form onSubmit={e => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
                            <input value={input} onChange={e => setInput(e.target.value)} placeholder={lang === 'ta' ? 'உங்கள் கேள்வி...' : 'Ask about savings, loans, credit...'} className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors" />
                            <button type="submit" disabled={!input.trim() || loading} className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 flex items-center justify-center transition-colors">
                                <Send className="w-4 h-4 text-white" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatWidget;
