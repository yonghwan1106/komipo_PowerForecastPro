import React from 'react';
import { BoltIcon, ClockIcon } from '@heroicons/react/24/outline';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-full mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-primary-500 p-2 rounded-lg">
              <BoltIcon className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">PowerForecast Pro</h1>
              <p className="text-sm text-gray-600">지능형 전력 수요 예측 및 공급 최적화 플랫폼</p>
              <p className="text-xs text-blue-600 font-medium mt-1">
                2025 KOMIPO 「혁신 50대 과제」 아이디어 공모전 출품작
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <ClockIcon className="h-4 w-4" />
              <span>마지막 업데이트: {new Date().toLocaleTimeString('ko-KR')}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-green-600">실시간 연결</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;