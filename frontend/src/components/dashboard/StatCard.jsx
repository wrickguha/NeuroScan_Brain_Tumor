import React from 'react';

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  color = 'blue', // 'blue', 'teal', 'rose', 'indigo', 'emerald'
  trend = '' 
}) => {
  const colorSchemes = {
    blue: {
      bg: 'bg-blue-50 border-blue-100',
      iconBg: 'bg-blue-600 text-white',
      trendColor: 'text-blue-600'
    },
    teal: {
      bg: 'bg-teal-50 border-teal-100',
      iconBg: 'bg-teal-600 text-white',
      trendColor: 'text-teal-600'
    },
    rose: {
      bg: 'bg-rose-50 border-rose-100',
      iconBg: 'bg-rose-600 text-white',
      trendColor: 'text-rose-600'
    },
    indigo: {
      bg: 'bg-indigo-50 border-indigo-100',
      iconBg: 'bg-indigo-600 text-white',
      trendColor: 'text-indigo-600'
    },
    emerald: {
      bg: 'bg-emerald-50 border-emerald-100',
      iconBg: 'bg-emerald-600 text-white',
      trendColor: 'text-emerald-600'
    }
  };

  const scheme = colorSchemes[color] || colorSchemes.blue;

  return (
    <div className={`bg-white rounded-2xl border ${scheme.bg} border p-6 shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="text-slate-500 font-semibold text-xs tracking-wider uppercase block">
            {title}
          </span>
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1 block">
            {value}
          </span>
        </div>
        
        {/* Icon container */}
        <div className={`p-3 rounded-xl ${scheme.iconBg} flex items-center justify-center shadow-md shadow-slate-100`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-center space-x-2 mt-auto text-xs">
        {trend && (
          <span className={`font-bold ${scheme.trendColor}`}>
            {trend}
          </span>
        )}
        <span className="text-slate-500 font-medium">{description}</span>
      </div>
    </div>
  );
};

export default StatCard;
