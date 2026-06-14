import React from 'react';
import { Database, FolderOpen, Search, AlertCircle } from 'lucide-react';

const EmptyState = ({ 
  icon = 'folder', // 'folder', 'search', 'database', 'error'
  title = 'No Data Found',
  description = 'There are no records to display at the moment.',
  actionText = '',
  onAction = null
}) => {
  const renderIcon = () => {
    const iconClass = "w-10 h-10 text-slate-400";
    switch (icon) {
      case 'search':
        return <Search className={iconClass} />;
      case 'database':
        return <Database className={iconClass} />;
      case 'error':
        return <AlertCircle className={iconClass} />;
      case 'folder':
      default:
        return <FolderOpen className={iconClass} />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8 md:p-12 shadow-sm text-center flex flex-col items-center justify-center max-w-xl mx-auto">
      {/* Icon Capsule */}
      <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 shadow-inner">
        {renderIcon()}
      </div>
      
      {/* Text Info */}
      <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-slate-500 text-sm max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {/* Optional CTA */}
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="bg-medical-600 hover:bg-medical-700 text-white font-semibold text-sm px-5 py-2.5 rounded-lg shadow-sm hover:shadow transition duration-200"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
