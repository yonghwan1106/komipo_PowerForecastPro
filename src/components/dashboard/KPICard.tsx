import React from 'react';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  change?: number;
  changeType?: 'increase' | 'decrease';
  trend?: 'positive' | 'negative' | 'neutral';
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  unit = '',
  change,
  changeType,
  trend = 'neutral',
  icon: Icon,
  className = ''
}) => {
  const formatValue = (val: string | number): string => {
    if (typeof val === 'number') {
      if (val >= 1000000) {
        return (val / 1000000).toFixed(1);
      } else if (val >= 1000) {
        return (val / 1000).toFixed(1);
      }
      return val.toLocaleString();
    }
    return val;
  };

  const getUnitDisplay = (val: string | number): string => {
    if (typeof val === 'number' && unit === 'MW') {
      if (val >= 1000000) return 'GW';
      if (val >= 1000) return 'GW';
      return unit;
    }
    return unit;
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getChangeColor = () => {
    if (changeType === 'increase') {
      return trend === 'positive' ? 'text-green-600' : 'text-red-600';
    } else if (changeType === 'decrease') {
      return trend === 'positive' ? 'text-red-600' : 'text-green-600';
    }
    return 'text-gray-600';
  };

  const getBackgroundGradient = () => {
    switch (trend) {
      case 'positive': return 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200';
      case 'negative': return 'bg-gradient-to-br from-red-50 to-rose-50 border-red-200';
      default: return 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200';
    }
  };

  return (
    <div className={`${getBackgroundGradient()} rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-3">
            {Icon && (
              <div className="p-2 bg-white bg-opacity-60 rounded-lg">
                <Icon className="h-5 w-5 text-primary-600" />
              </div>
            )}
            <p className="text-sm font-semibold text-gray-700">{title}</p>
          </div>
          
          <div className="flex items-baseline space-x-2 mb-2">
            <h3 className={`text-3xl font-bold ${getTrendColor()}`}>
              {formatValue(value)}
            </h3>
            <span className="text-lg font-semibold text-gray-600">
              {getUnitDisplay(value)}
            </span>
          </div>
          
          {change !== undefined && (
            <div className={`flex items-center space-x-1 ${getChangeColor()}`}>
              <div className="flex items-center bg-white bg-opacity-50 rounded-full px-2 py-1">
                {changeType === 'increase' ? (
                  <ArrowUpIcon className="h-3 w-3" />
                ) : (
                  <ArrowDownIcon className="h-3 w-3" />
                )}
                <span className="text-xs font-semibold ml-1">
                  {Math.abs(change).toFixed(1)}%
                </span>
              </div>
              <span className="text-xs text-gray-600">전일 대비</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KPICard;