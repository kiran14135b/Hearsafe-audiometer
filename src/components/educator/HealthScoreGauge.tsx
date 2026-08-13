interface HealthScoreGaugeProps {
    score: number | null;
    size?: 'sm' | 'md' | 'lg';
}

function getScoreColor(score: number) {
    if (score >= 80) return '#10b981'; // emerald
    if (score >= 60) return '#f59e0b'; // amber
    if (score >= 40) return '#f97316'; // orange
    return '#ef4444'; // red
}

function getScoreLabel(score: number) {
    if (score >= 80) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 40) return 'Poor';
    return 'Critical';
}

export function HealthScoreGauge({ score, size = 'md' }: HealthScoreGaugeProps) {
    const dimensions = { sm: 80, md: 120, lg: 160 };
    const svgSize = dimensions[size];
    const radius = svgSize * 0.38;
    const cx = svgSize / 2;
    const cy = svgSize * 0.58;
    const strokeWidth = svgSize * 0.08;
    const circumference = Math.PI * radius;
    const normalizedScore = score ?? 0;
    const filled = (normalizedScore / 100) * circumference;

    const color = score !== null ? getScoreColor(score) : '#d1d5db';
    const label = score !== null ? getScoreLabel(score) : '—';

    return (
        <div className="flex flex-col items-center">
            <svg width={svgSize} height={svgSize * 0.65} viewBox={`0 0 ${svgSize} ${svgSize * 0.65}`}>
                {/* Background arc */}
                <path
                    d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                />
                {/* Score arc */}
                <path
                    d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={`${filled} ${circumference}`}
                    style={{ transition: 'stroke-dasharray 0.8s ease' }}
                />
                {/* Score text */}
                <text x={cx} y={cy - radius * 0.15} textAnchor="middle" dominantBaseline="middle"
                    fontSize={svgSize * 0.2} fontWeight="bold" fill={color}>
                    {score !== null ? score : '—'}
                </text>
            </svg>
            <span className="text-xs font-medium mt-1" style={{ color }}>{label}</span>
        </div>
    );
}
