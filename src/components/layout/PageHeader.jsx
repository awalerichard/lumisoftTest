'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

const PageHeader = ({ 
  title, 
  description, 
  breadcrumbs = [], 
  actions = [], 
  stats = null 
}) => {
  const pathname = usePathname();

  // Auto-generate breadcrumbs if not provided
  const defaultBreadcrumbs = pathname === '/' ? [] : [
    { label: 'Home', href: '/' },
    ...pathname.split('/').filter(Boolean).map((segment, index, array) => ({
      label: segment.charAt(0).toUpperCase() + segment.slice(1),
      href: '/' + array.slice(0, index + 1).join('/'),
      isLast: index === array.length - 1
    }))
  ];

  const finalBreadcrumbs = breadcrumbs.length > 0 ? breadcrumbs : defaultBreadcrumbs;

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumbs */}
        {finalBreadcrumbs.length > 0 && (
          <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
            {finalBreadcrumbs.map((crumb, index) => (
              <div key={crumb.href} className="flex items-center">
                {index > 0 && <span className="mx-2 text-gray-300">/</span>}
                {crumb.isLast ? (
                  <span className="text-chiron-primary font-medium">{crumb.label}</span>
                ) : (
                  <Link 
                    href={crumb.href} 
                    className="hover:text-chiron-primary transition-colors"
                  >
                    {crumb.label}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Title and Description */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2 animate-fade-in">
              {title}
            </h1>
            {description && (
              <p className="text-lg text-gray-600 animate-fade-in">
                {description}
              </p>
            )}
          </div>

          {/* Actions */}
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {actions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.onClick}
                  className={`${action.className || 'chiron-btn-primary'} flex items-center space-x-2`}
                  disabled={action.disabled}
                >
                  {action.icon && <span className="text-lg">{action.icon}</span>}
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Stats Row */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 animate-slide-up">
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="bg-gray-50 rounded-xl p-4 text-center hover:bg-gray-100 transition-colors"
              >
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600">{stat.label}</div>
                {stat.change && (
                  <div className={`text-xs mt-1 ${
                    stat.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change > 0 ? '↗' : '↘'} {Math.abs(stat.change)}%
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Predefined header configurations for common pages
export const HeaderConfigs = {
  dashboard: {
    title: "Dashboard",
    description: "Monitor your restaurant's performance and AI assistant activity",
    actions: [
      { 
        label: "Export Report", 
        icon: "📊", 
        className: "chiron-btn-secondary",
        onClick: () => console.log("Export clicked") 
      },
      { 
        label: "New Booking", 
        icon: "➕", 
        className: "chiron-btn-primary",
        onClick: () => console.log("New booking clicked") 
      }
    ]
  },
  bookings: {
    title: "Bookings",
    description: "Manage all restaurant reservations and availability",
    actions: [
      { 
        label: "Add Manual Booking", 
        icon: "➕", 
        className: "chiron-btn-primary",
        onClick: () => console.log("Manual booking clicked") 
      }
    ]
  },
  messages: {
    title: "Messages",
    description: "View and manage customer conversations with Chiron AI",
    actions: [
      { 
        label: "Broadcast Message", 
        icon: "📢", 
        className: "chiron-btn-secondary",
        onClick: () => console.log("Broadcast clicked") 
      }
    ]
  }
};

export default PageHeader;