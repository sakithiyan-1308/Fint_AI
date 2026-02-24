export const WellnessStatus = {
    HEALTHY: 'Healthy',
    MODERATE: 'Moderate Risk',
    HIGH_STRESS: 'High Stress',
} as const;
export type WellnessStatus = typeof WellnessStatus[keyof typeof WellnessStatus];

export const UserRole = {
    CUSTOMER: 'CUSTOMER',
    RM: 'RM',
} as const;
export type UserRole = typeof UserRole[keyof typeof UserRole];

export const AppView = {
    DASHBOARD: 'DASHBOARD',
    WELLNESS: 'WELLNESS',
    ACCOUNTS: 'ACCOUNTS',
    PLAN: 'PLAN',
    ASSESSMENT: 'ASSESSMENT',
    RM_DASHBOARD: 'RM_DASHBOARD',
    RM_CLIENTS: 'RM_CLIENTS',
    RM_RISK_ALERTS: 'RM_RISK_ALERTS',
    EMERGENCY_FUND: 'EMERGENCY_FUND',
    HEALTH_INSURANCE: 'HEALTH_INSURANCE',
    TERM_INSURANCE: 'TERM_INSURANCE',
    DEBT_OPTIMIZER: 'DEBT_OPTIMIZER',
    INVESTMENT_PLANNER: 'INVESTMENT_PLANNER',
    TAX_OPTIMIZER: 'TAX_OPTIMIZER',
    LIFE_GOALS: 'LIFE_GOALS',
    BEHAVIOR_INSIGHTS: 'BEHAVIOR_INSIGHTS',
    FINANCIAL_JOURNEY: 'FINANCIAL_JOURNEY',
    WEEKLY_REPORT: 'WEEKLY_REPORT',
} as const;
export type AppView = typeof AppView[keyof typeof AppView];


export interface AuthUser {
    email: string;
    full_name: string;
    role: 'customer' | 'rm';
    token: string;
    is_pan_verified?: boolean;
}

export interface CustomerProfile {
    user: { id: number; email: string; full_name: string };
    wellness_score: number;
    risk_tier: 'Low' | 'Medium' | 'High';
    credit_utilization: number;
    savings_ratio: number;
    delinquency_risk: number;
    monthly_income: number;
    monthly_savings: number;
    loan_emi: number;
    missed_payments: number;
    credit_limit: number;
    credit_used: number;
    shap_explanation?: {
        shap_values: Record<string, number>;
        top_factors: [string, number, string][];
        explanation_en: string;
        explanation_ta: string;
    };
}

export interface BankAccount {
    id: number;
    account_number: string;
    type: string;
    balance: number;
    bank: string;
}

export interface CreditCard {
    id: number;
    card_name: string;
    last4: string;
    available_limit: number;
    balance_due: number;
    due_date: string | null;
}

export interface Loan {
    id: number;
    type: string;
    institution: string;
    outstanding: number;
    emi: number;
}

export interface AccountsData {
    summary: {
        total_bank_balance: number;
        total_credit_available: number;
        total_monthly_emi: number;
        net_worth_indicator: number;
    };
    bank_accounts: BankAccount[];
    credit_cards: CreditCard[];
    loans: Loan[];
}

export interface Alert {
    type: 'danger' | 'warning' | 'opportunity' | 'info';
    icon: string;
    title: string;
    message: string;
    action: string;
}

export interface RMClient {
    id: string;
    name: string;
    email: string;
    score: number;
    status: string;
    missed_emi_probability: number;
    opportunity_type: string;
    priority: string;
    monthly_income: number;
    credit_utilization: number;
}

export interface ChatMessage {
    role: 'user' | 'assistant';
    text: string;
    timestamp: Date;
}

export interface FinancialMetric {
    label: string;
    value: string;
    change: string;
    trend: 'up' | 'down' | 'neutral';
}
