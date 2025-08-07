import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
import KoreaMap from '../maps/KoreaMap';
import { Region } from '../../types';
import { 
  MapIcon, 
  SunIcon, 
  BoltIcon, 
  ChartBarIcon 
} from '@heroicons/react/24/outline';

const MapPage: React.FC = () => {
  const { realtimeData, selectedRegion } = useAppStore();
  const [selectedRegionData, setSelectedRegionData] = useState<Region | null>(null);

  const handleRegionClick = (region: Region) => {
    setSelectedRegionData(region);
  };

  const getWeatherIcon = (weather: string) => {
    switch (weather) {
      case 'sunny': return '☀️';
      case 'cloudy': return '☁️';
      case 'rainy': return '🌧️';
      case 'snowy': return '❄️';
      default: return '☀️';
    }
  };

  const getWeatherText = (weather: string) => {
    switch (weather) {
      case 'sunny': return '맑음';
      case 'cloudy': return '흐림';
      case 'rainy': return '비';
      case 'snowy': return '눈';
      default: return '맑음';
    }
  };

  const getUsageStatus = (utilizationRate: number) => {
    if (utilizationRate > 80) return { color: 'text-red-600', text: '높음', bgColor: 'bg-red-100' };
    if (utilizationRate > 60) return { color: 'text-yellow-600', text: '보통', bgColor: 'bg-yellow-100' };
    return { color: 'text-green-600', text: '낮음', bgColor: 'bg-green-100' };
  };

  if (!realtimeData) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-3">
              <MapIcon className="h-8 w-8 text-primary-500" />
              <span>지역별 전력 현황</span>
            </h1>
            <p className="text-gray-600 mt-1">실시간 지역별 전력 사용량 및 기상 정보</p>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-gray-600">전국 총 사용량</p>
            <p className="text-2xl font-bold text-primary-600">
              {realtimeData.totalUsage.toLocaleString()} MW
            </p>
            <p className="text-sm text-gray-500">
              이용률 {((realtimeData.totalUsage / realtimeData.peakCapacity) * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 지도 영역 */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">대한민국 전력 사용량 지도</h2>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>마지막 업데이트: {new Date().toLocaleTimeString('ko-KR')}</span>
              </div>
            </div>
            
            <div className="flex justify-center">
              <KoreaMap 
                width={700}
                height={500}
                onRegionClick={handleRegionClick}
              />
            </div>
          </div>
        </div>

        {/* 지역 정보 패널 */}
        <div className="space-y-6">
          {/* 선택된 지역 정보 */}
          {selectedRegionData ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {selectedRegionData.name} 상세 정보
              </h3>
              
              <div className="space-y-4">
                <div className="bg-primary-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-primary-800">전력 사용량</span>
                    <BoltIcon className="h-5 w-5 text-primary-500" />
                  </div>
                  <div className="text-2xl font-bold text-primary-900">
                    {selectedRegionData.currentUsage.toLocaleString()} MW
                  </div>
                  <div className="text-sm text-primary-700">
                    최대 {selectedRegionData.capacity.toLocaleString()} MW 중 {selectedRegionData.utilizationRate}% 사용
                  </div>
                  
                  {/* 사용률 바 */}
                  <div className="mt-3">
                    <div className="bg-primary-200 rounded-full h-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${Math.min(selectedRegionData.utilizationRate, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-800">기상 정보</span>
                    <SunIcon className="h-5 w-5 text-blue-500" />
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">
                      {getWeatherIcon(selectedRegionData.weather)}
                    </span>
                    <div>
                      <div className="text-lg font-bold text-blue-900">
                        {selectedRegionData.temperature}°C
                      </div>
                      <div className="text-sm text-blue-700">
                        {getWeatherText(selectedRegionData.weather)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-800">사용량 수준</span>
                    <ChartBarIcon className="h-5 w-5 text-gray-500" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      getUsageStatus(selectedRegionData.utilizationRate).bgColor
                    } ${getUsageStatus(selectedRegionData.utilizationRate).color}`}>
                      {getUsageStatus(selectedRegionData.utilizationRate).text}
                    </span>
                    <span className="text-sm text-gray-600">
                      ({selectedRegionData.utilizationRate}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">지역 정보</h3>
              <div className="text-center py-8 text-gray-500">
                지도에서 지역을 클릭하여<br />상세 정보를 확인하세요
              </div>
            </div>
          )}

          {/* 전국 통계 요약 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">전국 현황 요약</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">총 전력 사용량</span>
                <span className="font-semibold">{realtimeData.totalUsage.toLocaleString()} MW</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">총 설비 용량</span>
                <span className="font-semibold">{realtimeData.peakCapacity.toLocaleString()} MW</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">전국 평균 이용률</span>
                <span className="font-semibold">
                  {((realtimeData.totalUsage / realtimeData.peakCapacity) * 100).toFixed(1)}%
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">고사용량 지역</span>
                <span className="font-semibold text-red-600">
                  {realtimeData.regions.filter(r => r.utilizationRate > 80).length}개소
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">저사용량 지역</span>
                <span className="font-semibold text-green-600">
                  {realtimeData.regions.filter(r => r.utilizationRate < 60).length}개소
                </span>
              </div>
            </div>
          </div>

          {/* 상위 5개 지역 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">전력 사용량 상위 지역</h3>
            
            <div className="space-y-3">
              {[...realtimeData.regions]
                .sort((a, b) => b.currentUsage - a.currentUsage)
                .slice(0, 5)
                .map((region, index) => (
                <div key={region.code} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-6 h-6 bg-primary-100 text-primary-600 rounded-full text-sm font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{region.name}</p>
                      <p className="text-xs text-gray-500">
                        {region.temperature}°C • {getWeatherText(region.weather)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {region.currentUsage.toLocaleString()} MW
                    </p>
                    <p className="text-xs text-gray-500">
                      {region.utilizationRate}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;