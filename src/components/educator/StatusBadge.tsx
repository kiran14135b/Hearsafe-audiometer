import clsx from 'clsx';

type Status = 'Normal' | 'Mild' | 'Moderate' | 'Severe' | 'Profound' | null | undefined;

interface StatusBadgeProps {
    status: Status;
    size?: 'xs' | 'sm';
}

const STATUS_STYLES: Record<string, string> = {
    Normal: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Mild: 'bg-yellow-50 text-yellow-800 ring-yellow-600/20',
    Moderate: 'bg-orange-50 text-orange-800 ring-orange-600/20',
    Severe: 'bg-red-50 text-red-700 ring-red-600/20',
    Profound: 'bg-purple-50 text-purple-700 ring-purple-600/20',
    Pending: 'bg-gray-50 text-gray-600 ring-gray-400/20',
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
    const label = status ?? 'Pending';
    const style = STATUS_STYLES[label] ?? STATUS_STYLES.Pending;
    return (
        <span className={clsx(
            'inline-flex items-center rounded-md font-medium ring-1 ring-inset',
            size === 'xs' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-xs',
            style
        )}>
            {label}
        </span>
    );
}
