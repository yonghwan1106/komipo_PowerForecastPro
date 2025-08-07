import React from 'react';
import { useAppStore } from '../../stores/useAppStore';
import PredictionChart from '../charts/PredictionChart';
import { ClockIcon, ChartBarIcon, CpuChipIcon } from '@heroicons/react/24/outline';
import KPICard from './KPICard';

const PredictionPage: React.FC = () => {
  const { 
    predictions, 
    selectedTimeRange, 
    setSelectedTimeRange,
    generatePredictions,
    realtimeData 
  } = useAppStore();

  const timeRangeOptions = [
    { value: '1h', label: '1시간' },
    { value: '6h', label: '6시간' },
    { value: '24h', label: '24시간' },
    { value: '3d', label: '3일' }
  ];

  React.useEffect(() => {
    generatePredictions();
  }, [selectedTimeRange, generatePredictions]);

  const nextHourPrediction = predictions[0];
  const avgConfidence = predictions.length > 0 ? 
    predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length : 0;
  
  const peakPrediction = predictions.length > 0 ?
    Math.max(...predictions.map(p => p.predictedUsage)) : 0;

  const currentUsage = realtimeData?.totalUsage || 0;
  const usageChange = nextHourPrediction ? 
    ((nextHourPrediction.predictedUsage - currentUsage) / currentUsage) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* 상단 컨트롤 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">AI 수요 예측</h1>
            <p className="text-gray-600 mt-1">머신러닝 기반 전력 수요 예측 및 분석</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">예측 기간:</label>
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {timeRangeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <button
              onClick={generatePredictions}
              className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              예측 업데이트
            </button>
          </div>
        </div>
      </div>

      {/* KPI 카드들 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard
          title="다음 시간 예측"
          value={nextHourPrediction?.predictedUsage || 0}
          unit="MW"
          change={usageChange}
          changeType={usageChange > 0 ? "increase" : "decrease"}
          trend="neutral"
          icon={ClockIcon}
        />
        
        <KPICard
          title="예측 정확도"
          value={(avgConfidence * 100).toFixed(1)}
          unit="%"
          change={2.1}
          changeType="increase"
          trend="positive"
          icon={CpuChipIcon}
        />
        
        <KPICard
          title="최대 예측 수요"
          value={peakPrediction}
          unit="MW"
          change={-1.5}
          changeType="decrease"
          trend="positive"
          icon={ChartBarIcon}
        />
      </div>

      {/* 메인 예측 차트 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <PredictionChart height={450} />
      </div>

      {/* 예측 상세 정보 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 예측 결과 테이블 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">예측 결과 상세</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 font-medium text-gray-700">시간</th>
                  <th className="text-right py-2 font-medium text-gray-700">예측값 (MW)</th>
                  <th className="text-right py-2 font-medium text-gray-700">신뢰도</th>
                  <th className="text-right py-2 font-medium text-gray-700">오차범위</th>
                </tr>
              </thead>
              <tbody>
                {predictions.slice(0, 12).map((prediction, index) => {
                  const time = new Date(prediction.timestamp);
                  const errorRange = prediction.upperBound - prediction.lowerBound;
                  
                  return (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-2 text-gray-600">
                        {time.toLocaleTimeString('ko-KR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </td>
                      <td className="py-2 text-right font-medium text-gray-900">
                        {prediction.predictedUsage.toLocaleString()}
                      </td>
                      <td className="py-2 text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          prediction.confidence > 0.8 ? 'bg-green-100 text-green-800' :
                          prediction.confidence > 0.6 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {(prediction.confidence * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2 text-right text-gray-600">
                        ±{errorRange.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 예측 모델 정보 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">예측 모델 정보</h3>
          
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">사용 모델</h4>
              <p className="text-sm text-gray-600">
                시계열 회귀 모델 + 날씨 데이터 융합
              </p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">입력 변수</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• 과거 24시간 전력 사용량</li>
                <li>• 시간대별 패턴 (평일/주말)</li>
                <li>• 기온, 습도, 날씨 조건</li>
                <li>• 계절적 요인</li>
              </ul>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">모델 성능</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">평균 정확도 (MAPE):</span>
                  <span className="font-medium">4.2%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">R² 점수:</span>
                  <span className="font-medium">0.94</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">마지막 학습:</span>
                  <span className="font-medium">2시간 전</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionPage;