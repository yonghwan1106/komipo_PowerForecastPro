import React, { useEffect } from 'react';
import { 
  BoltIcon, 
  ChartBarIcon, 
  CpuChipIcon, 
  FireIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import KPICard from './KPICard';
import { useAppStore } from '../../stores/useAppStore';

const MainDashboard: React.FC = () => {
  const { 
    realtimeData, 
    predictions, 
    optimizationResult,
    initializeData,
    updateRealtimeData 
  } = useAppStore();

  useEffect(() => {
    initializeData();
    
    // 실시간 업데이트 설정 (데모용으로 10초마다)
    const interval = setInterval(() => {
      updateRealtimeData();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [initializeData, updateRealtimeData]);

  if (!realtimeData) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const utilizationRate = (realtimeData.totalUsage / realtimeData.peakCapacity) * 100;
  const nextHourPrediction = predictions[0]?.predictedUsage || 0;
  const predictionChange = nextHourPrediction > realtimeData.totalUsage ? 
    ((nextHourPrediction - realtimeData.totalUsage) / realtimeData.totalUsage) * 100 : 
    -((realtimeData.totalUsage - nextHourPrediction) / realtimeData.totalUsage) * 100;

  // 상위 5개 전력 사용량 지역
  const topRegions = [...realtimeData.regions]
    .sort((a, b) => b.currentUsage - a.currentUsage)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 상단 KPI 카드들 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="전국 총 전력사용량"
          value={realtimeData.totalUsage}
          unit="MW"
          change={2.3}
          changeType="increase"
          trend="neutral"
          icon={BoltIcon}
        />
        
        <KPICard
          title="전력망 이용률"
          value={utilizationRate.toFixed(1)}
          unit="%"
          change={-1.2}
          changeType="decrease"
          trend="positive"
          icon={ChartBarIcon}
        />
        
        <KPICard
          title="1시간 후 예측"
          value={nextHourPrediction}
          unit="MW"
          change={predictionChange}
          changeType={predictionChange > 0 ? "increase" : "decrease"}
          trend="neutral"
          icon={CpuChipIcon}
        />
        
        <KPICard
          title="예상 발전비용"
          value={optimizationResult?.totalCost.toLocaleString() || "0"}
          unit="만원/시간"
          change={-5.8}
          changeType="decrease"
          trend="positive"
          icon={FireIcon}
        />
      </div>

      {/* 메인 콘텐츠 영역 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 실시간 지역별 현황 */}
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <BoltIcon className="h-5 w-5 text-primary-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">실시간 지역별 전력 현황</h2>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500 bg-white bg-opacity-60 rounded-full px-3 py-1">
                <ClockIcon className="h-4 w-4" />
                <span>{new Date().toLocaleTimeString('ko-KR')}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              {topRegions.map((region, index) => (
                <div key={region.code} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 bg-primary-100 text-primary-600 rounded-full font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{region.name}</h3>
                      <p className="text-sm text-gray-500">
                        {region.temperature}°C • {region.weather === 'sunny' ? '맑음' : region.weather === 'cloudy' ? '흐림' : '비'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {region.currentUsage.toLocaleString()} MW
                    </p>
                    <p className="text-sm text-gray-500">
                      이용률 {region.utilizationRate}%
                    </p>
                  </div>
                  
                  {/* 사용률 바 */}
                  <div className="w-24 ml-4">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          region.utilizationRate > 80 ? 'bg-red-500' :
                          region.utilizationRate > 60 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(region.utilizationRate, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 예측 요약 */}
        <div className="space-y-6">
          {/* 단기 예측 */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-sm border border-green-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-2 bg-white bg-opacity-60 rounded-lg">
                <ChartBarIcon className="h-5 w-5 text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">단기 수요 예측</h2>
            </div>
            <div className="space-y-4">
              {predictions.slice(0, 6).map((prediction, index) => {
                const time = new Date(prediction.timestamp);
                return (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      {time.getHours()}:00
                    </span>
                    <div className="text-right">
                      <span className="font-medium text-gray-900">
                        {prediction.predictedUsage.toLocaleString()} MW
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({Math.round(prediction.confidence * 100)}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 발전 최적화 요약 */}
          {optimizationResult && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-2 bg-white bg-opacity-60 rounded-lg">
                  <CpuChipIcon className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">발전 최적화 현황</h2>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">총 발전량</span>
                  <span className="font-medium">{optimizationResult.totalGeneration.toLocaleString()} MW</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">예상 비용</span>
                  <span className="font-medium">{optimizationResult.totalCost.toLocaleString()} 만원</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">운영 발전소</span>
                  <span className="font-medium">{optimizationResult.plantOperations.length}개소</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">시나리오</span>
                  <span className="font-medium capitalize">
                    {optimizationResult.scenario === 'standard' ? '표준' :
                     optimizationResult.scenario === 'conservative' ? '보수적' : '공격적'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MainDashboard;