import React from 'react';

interface WellnessGaugeProps {
    score: number;
    size?: number;
    showLabel?: boolean;
}

const WellnessGauge: React.FC<WellnessGaugeProps> = ({ score, size = 200, showLabel = true }) => {
    const clampedScore = Math.min(100, Math.max(0, score));
    const radius = 85;
    const cx = size / 2;
    const cy = size / 2;
    const circumference = Math.PI * radius;                   // half-circle arc
    const strokeDashoffset = circumference * (1 - clampedScore / 100);

    const getColor = (s: number) => {
        if (s >= 70) return '#10b981';  // emerald
        if (s >= 45) return '#f59e0b';  // amber
        return '#ef4444';               // red
    };

    const color = getColor(clampedScore);
    const tier = clampedScore >= 70 ? 'Healthy' : clampedScore >= 45 ? 'Moderate Risk' : 'High Stress';

    return (
        <div className="flex flex-col items-center gap-2">
            <svg width={size} height={size * 0.6} viewBox={`0 0 ${size} ${size * 0.6}`}>
                <defs>
                    <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                {/* Background arc */}
                <path
                    d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
                    fill="none" stroke="#1e293b" strokeWidth="14" strokeLinecap="round"
                />
                {/* Score arc */}
                <path
                    d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    filter="url(#glow)"
                    style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1), stroke 0.5s' }}
                />
                {/* Score text */}
                <text x={cx} y={cy - 10} textAnchor="middle" fill="white" fontSize="36" fontWeight="bold" fontFamily="inherit">
                    {Math.round(clampedScore)}
                </text>
                <text x={cx} y={cy + 14} textAnchor="middle" fill="#94a3b8" fontSize="12" fontFamily="inherit">
                    / 100
                </text>
                {/* Labels */}
                <text x={cx - radius - 4} y={cy + 22} textAnchor="middle" fill="#64748b" fontSize="10">0</text>
                <text x={cx + radius + 4} y={cy + 22} textAnchor="middle" fill="#64748b" fontSize="10">100</text>
            </svg>
            {showLabel && (
                <div className="text-center">
                    <p className="text-sm font-semibold" style={{ color }}>Financial Score</p>
                    <p className="text-xs text-slate-500">{tier}</p>
                </div>
            )}
        </div>
    );
};

export default WellnessGauge;
