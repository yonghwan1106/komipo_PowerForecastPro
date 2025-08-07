import React, { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import MainDashboard from '../dashboard/MainDashboard';
import PredictionPage from '../dashboard/PredictionPage';
import OptimizationPage from '../dashboard/OptimizationPage';
import AnalyticsPage from '../dashboard/AnalyticsPage';
import MapPage from '../dashboard/MapPage';

const Layout: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <MainDashboard />;
      case 'prediction':
        return <PredictionPage />;
      case 'optimization':
        return <OptimizationPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'map':
        return <MapPage />;
      default:
        return <MainDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Layout;