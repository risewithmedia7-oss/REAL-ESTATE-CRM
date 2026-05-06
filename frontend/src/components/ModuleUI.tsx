import React from 'react';
import { CheckCircle, Clock, AlertCircle, XCircle, TrendingUp } from 'lucide-react';

const statusConfig = {
  // Booking statuses
  pending: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-900', icon: Clock, label: 'Pending' },
  confirmed: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-900', icon: CheckCircle, label: 'Confirmed' },
  completed: { bg: 'bg-green-50 border-green-200', text: 'text-green-900', icon: CheckCircle, label: 'Completed' },
  cancelled: { bg: 'bg-red-50 border-red-200', text: 'text-red-900', icon: XCircle, label: 'Cancelled' },
  
  // Contact/Lead engagement
  cold: { bg: 'bg-slate-50 border-slate-200', text: 'text-slate-700', label: 'Cold' },
  warm: { bg: 'bg-orange-50 border-orange-200', text: 'text-orange-900', label: 'Warm' },
  hot: { bg: 'bg-red-50 border-red-200', text: 'text-red-900', label: 'Hot' },
  
  // Deal stages
  new: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-900', label: 'New' },
  contacted: { bg: 'bg-purple-50 border-purple-200', text: 'text-purple-900', label: 'Contacted' },
  visit: { bg: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-900', label: 'Visit' },
  negotiation: { bg: 'bg-orange-50 border-orange-200', text: 'text-orange-900', label: 'Negotiation' },
  closed: { bg: 'bg-green-50 border-green-200', text: 'text-green-900', label: 'Closed' },
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const config = statusConfig[status.toLowerCase() as keyof typeof statusConfig] || statusConfig.pending;
  const Icon = 'icon' in config ? config.icon : null;

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${config.bg} ${config.text} text-xs font-semibold ${className}`}>
      {Icon && <Icon size={14} />}
      <span>{config.label}</span>
    </div>
  );
};

interface InfoCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
  onClick?: () => void;
}

export const InfoCard: React.FC<InfoCardProps> = ({
  title,
  value,
  icon,
  trend,
  subtitle,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`p-6 rounded-[24px] border border-slate-200 bg-gradient-to-br from-white to-slate-50 shadow-sm hover:shadow-md transition-all ${
        onClick ? 'cursor-pointer hover:border-slate-300' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
            {title}
          </p>
          <p className="text-3xl font-bold text-slate-900 mb-1">{value}</p>
          {subtitle && (
            <p className="text-xs text-slate-600">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${
          trend === 'up' ? 'bg-green-100 text-green-700' :
          trend === 'down' ? 'bg-red-100 text-red-700' :
          'bg-slate-100 text-slate-600'
        }`}>
          {trend === 'up' && <TrendingUp size={20} />}
          {trend === 'down' && <AlertCircle size={20} />}
          {!trend && icon}
        </div>
      </div>
    </div>
  );
};

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 text-center max-w-sm mb-6">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-gradient-to-r from-amber-700 to-red-800 hover:from-amber-800 hover:to-red-900 text-white font-medium rounded-lg transition-all"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

interface LoadingSkeletonProps {
  count?: number;
  height?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  count = 3,
  height = 'h-12',
}) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${height} bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded-lg animate-pulse`} />
      ))}
    </div>
  );
};

export default { StatusBadge, InfoCard, EmptyState, LoadingSkeleton };
