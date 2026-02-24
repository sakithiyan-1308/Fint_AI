import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_URL });

// Attach JWT on every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('finwell_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Auto logout on 401
api.interceptors.response.use(
    (r) => r,
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem('finwell_token');
            localStorage.removeItem('finwell_user');
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
    login: (email: string, password: string) => {
        const form = new URLSearchParams();
        form.append('username', email);
        form.append('password', password);
        return api.post('/auth/login', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    },
    register: (email: string, password: string, full_name: string, role: string) =>
        api.post('/auth/register', { email, password, full_name, role }),
    me: () => api.get('/auth/me'),
    requestOTP: (pan_number: string) => api.post('/auth/otp/request', { pan_number }),
    verifyOTP: (pan_number: string, otp_code: string) => api.post('/auth/otp/verify', { pan_number, otp_code }),
};

// ── Customer ──────────────────────────────────────────────────────────────────
export const customerApi = {
    profile: () => api.get('/customer/profile'),
    accounts: () => api.get('/customer/accounts'),
    alerts: () => api.get('/customer/alerts'),
    recommendations: (lang = 'en') => api.get(`/customer/recommendations?lang=${lang}`),
    chat: (message: string, language: string) => api.post('/customer/chat', { message, language }),
    chatHistory: () => api.get('/customer/chat/history'),
    updateProfile: (data: Record<string, number>) => api.patch('/customer/profile', data),
};

// ── RM ────────────────────────────────────────────────────────────────────────
export const rmApi = {
    dashboard: () => api.get('/rm/dashboard'),
    clients: (search = '', risk = '') =>
        api.get(`/rm/clients?search=${encodeURIComponent(search)}&risk_filter=${risk}`),
    riskAlerts: (threshold = 40) => api.get(`/rm/risk-alerts?threshold=${threshold}`),
};

// ── Financial Tools ───────────────────────────────────────────────────────────
export const toolsApi = {
    emergencyFund: () => api.get('/tools/emergency-fund'),
    healthInsurance: () => api.get('/tools/health-insurance'),
    termInsurance: () => api.get('/tools/term-insurance'),
    debtOptimizer: () => api.get('/tools/debt-optimizer'),
    investmentPlanner: () => api.get('/tools/investment-planner'),
    taxOptimizer: () => api.get('/tools/tax-optimizer'),
    lifeGoals: () => api.get('/tools/life-goals'),
    behaviorInsights: () => api.get('/tools/behavior-insights'),
    financialJourney: () => api.get('/tools/financial-journey'),
    weeklyReport: () => api.get('/tools/weekly-report'),
    aiForecast: () => api.get('/tools/ai-forecast'),
};

export default api;
