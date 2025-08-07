import React from 'react';
import { 
  HomeIcon, 
  ChartBarIcon, 
  CogIcon, 
  DocumentChartBarIcon,
  MapIcon
} from '@heroicons/react/24/outline';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const menuItems = [
    { id: 'dashboard', name: '메인 대시보드', icon: HomeIcon },
    { id: 'prediction', name: '수요 예측', icon: ChartBarIcon },
    { id: 'optimization', name: '발전량 최적화', icon: CogIcon },
    { id: 'analytics', name: '성과 분석', icon: DocumentChartBarIcon },
    { id: 'map', name: '지역별 현황', icon: MapIcon }
  ];

  return (
    <div className="bg-gradient-to-b from-gray-50 to-gray-100 shadow-sm border-r border-gray-200 w-64 min-h-screen">
      <div className="p-4 border-b border-gray-200 bg-white bg-opacity-50">
        <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">대시보드 메뉴</h2>
      </div>
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-primary-50 to-blue-50 text-primary-700 border-l-4 border-primary-500 shadow-md'
                  : 'text-gray-700 hover:bg-white hover:bg-opacity-60 hover:shadow-sm'
              }`}
            >
              <div className={`p-1 rounded ${isActive ? 'bg-white bg-opacity-60' : ''}`}>
                <Icon className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-gray-500'}`} />
              </div>
              <span className="font-medium">{item.name}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;