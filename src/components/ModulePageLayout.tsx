import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

interface ModulePageLayoutProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryActions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'ghost';
  }>;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filterView?: ReactNode;
  children: ReactNode;
  isLoading?: boolean;
  emptyState?: {
    title: string;
    description: string;
    action?: {
      label: string;
      onClick: () => void;
    };
  };
}

const ModulePageLayout: React.FC<ModulePageLayoutProps> = ({
  title,
  subtitle,
  icon,
  primaryAction,
  secondaryActions,
  searchPlaceholder = 'Search...',
  searchValue = '',
  onSearchChange,
  filterView,
  children,
  isLoading,
  emptyState,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            {icon && <div className="text-4xl">{icon}</div>}
            <div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm md:text-base text-slate-600 mt-1">{subtitle}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {secondaryActions?.map((action, idx) => (
              <Button
                key={idx}
                onClick={action.onClick}
                variant={action.variant || 'outline'}
                className="text-sm"
              >
                {action.label}
              </Button>
            ))}
            {primaryAction && (
              <Button
                onClick={primaryAction.onClick}
                className="bg-gradient-to-r from-amber-700 to-red-800 hover:from-amber-800 hover:to-red-900 text-white font-medium"
              >
                {primaryAction.label}
              </Button>
            )}
          </div>
        </div>

        {/* Search & Filters Row */}
        {(onSearchChange || filterView) && (
          <div className="mb-6 flex flex-col md:flex-row gap-4 items-start md:items-end">
            {onSearchChange && (
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-10"
                />
              </div>
            )}
            {filterView && <div className="flex-1 md:flex-none">{filterView}</div>}
          </div>
        )}

        {/* Main Content */}
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardContent className="p-6">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-600">Loading...</p>
                </div>
              </div>
            ) : emptyState && !children ? (
              <div className="flex flex-col items-center justify-center h-64">
                <p className="text-xl font-medium text-slate-900 mb-2">
                  {emptyState.title}
                </p>
                <p className="text-slate-600 mb-4">{emptyState.description}</p>
                {emptyState.action && (
                  <Button onClick={emptyState.action.onClick} variant="outline">
                    {emptyState.action.label}
                  </Button>
                )}
              </div>
            ) : (
              children
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ModulePageLayout;
