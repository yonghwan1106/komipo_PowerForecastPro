import React, { useMemo } from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { PredictionService } from '../../services/predictionService';
import RealtimeChart from '../charts/RealtimeChart';
import UsageComparisonChart from '../charts/UsageComparisonChart';
import { 
  ChartBarIcon, 
  ArrowTrendingUpIcon, 
  CurrencyDollarIcon, 
  CheckCircleIcon 
} from '@heroicons/react/24/outline';
import KPICard from './KPICard';

const AnalyticsPage: React.FC = () => {
  const { 
    historicalData,
    predictions,
    optimizationResult,
    powerPlants
  } = useAppStore();

  // 예측 정확도 계산 (가상의 실제 데이터와 비교)
  const predictionsWithActual = useMemo(() => {
    return predictions.map(pred => ({
      ...pred,
      actualUsage: pred.predictedUsage + (Math.random() - 0.5) * pred.predictedUsage * 0.1 // 가상의 실제값
    }));
  }, [predictions]);

  const mapeScore = useMemo(() => {
    return PredictionService.calculateMAPE(predictionsWithActual);
  }, [predictionsWithActual]);

  // 월간 절감 효과 계산 (가상)
  const monthlySavings = useMemo(() => {
    if (!optimizationResult) return 0;
    const dailySavings = optimizationResult.totalCost * 0.12; // 12% 절감 가정
    return dailySavings * 24 * 30; // 월간 계산
  }, [optimizationResult]);

  // 발전소 타입별 통계
  const plantTypeStats = useMemo(() => {
    const stats: Record<string, { count: number; capacity: number; active: number }> = {};
    
    powerPlants.forEach(plant => {
      const type = plant.type;
      if (!stats[type]) {
        stats[type] = { count: 0, capacity: 0, active: 0 };
      }
      stats[type].count++;
      stats[type].capacity += plant.capacity;
      if (plant.status === 'active') stats[type].active++;
    });
    
    return Object.entries(stats).map(([type, data]) => ({
      type,
      ...data,
      utilizationRate: data.active / data.count * 100
    }));
  }, [powerPlants]);

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900">성과 분석</h1>
        <p className="text-gray-600 mt-1">예측 정확도 및 운영 효율성 분석</p>
      </div>

      {/* KPI 카드들 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard
          title="예측 정확도 (MAPE)"
          value={mapeScore.toFixed(1)}
          unit="%"
          change={-0.3}
          changeType="decrease"
          trend="positive"
          icon={ChartBarIcon}
        />
        
        <KPICard
          title="월간 비용 절감"
          value={(monthlySavings / 100000000).toFixed(1)}
          unit="억원"
          change={8.5}
          changeType="increase"
          trend="positive"
          icon={CurrencyDollarIcon}
        />
        
        <KPICard
          title="시스템 가동률"
          value="99.2"
          unit="%"
          change={0.1}
          changeType="increase"
          trend="positive"
          icon={CheckCircleIcon}
        />
        
        <KPICard
          title="예측 모델 성능"
          value="94.7"
          unit="점"
          change={1.2}
          changeType="increase"
          trend="positive"
          icon={ArrowTrendingUpIcon}
        />
      </div>

      {/* 차트 섹션 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 실시간 추이 차트 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">실시간 수요 추이</h3>
          <RealtimeChart height={350} showPrediction={true} />
        </div>

        {/* 지역별 사용량 비교 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">지역별 전력 사용량</h3>
          <UsageComparisonChart height={350} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 예측 정확도 분석 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">예측 정확도 분석</h3>
          
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-800">MAPE (평균절대오차율)</span>
                <span className="text-lg font-bold text-green-600">{mapeScore.toFixed(2)}%</span>
              </div>
              <div className="w-full bg-green-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ width: `${Math.max(0, 100 - mapeScore * 10)}%` }}
                />
              </div>
              <p className="text-xs text-green-700 mt-1">목표: 5% 이하</p>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">최근 7일 성능</h4>
              {[
                { date: '어제', accuracy: 96.2 },
                { date: '2일전', accuracy: 94.8 },
                { date: '3일전', accuracy: 95.5 },
                { date: '4일전', accuracy: 93.1 },
                { date: '5일전', accuracy: 97.3 },
                { date: '6일전', accuracy: 95.8 },
                { date: '7일전', accuracy: 94.4 },
              ].map((item, index) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{item.date}</span>
                  <span className="font-medium">{item.accuracy}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 발전소 현황 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">발전소 현황</h3>
          
          <div className="space-y-3">
            {plantTypeStats.map(stat => (
              <div key={stat.type} className="bg-gray-50 p-3 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900">
                    {stat.type === 'coal' ? '석탄' :
                     stat.type === 'gas' ? 'LNG' :
                     stat.type === 'nuclear' ? '원자력' :
                     stat.type === 'hydro' ? '수력' :
                     stat.type === 'solar' ? '태양광' :
                     stat.type === 'wind' ? '풍력' : stat.type}
                  </span>
                  <span className="text-sm text-gray-600">
                    {stat.active}/{stat.count}개소
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  총 용량: {stat.capacity.toLocaleString()} MW
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      stat.utilizationRate > 80 ? 'bg-green-500' :
                      stat.utilizationRate > 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${stat.utilizationRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 비용 절감 효과 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">비용 절감 효과</h3>
          
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {(monthlySavings / 100000000).toFixed(1)}억원
                </p>
                <p className="text-sm text-blue-800">월간 절감액</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">절감 요인</h4>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">최적 발전량 계획</span>
                  <span className="text-sm font-medium">8.2%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">예측 기반 운영</span>
                  <span className="text-sm font-medium">4.1%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">예비력 최적화</span>
                  <span className="text-sm font-medium">2.3%</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-600">
                * 기존 운영 방식 대비 총 14.6% 비용 절감 효과 달성
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 상세 리포트 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">상세 분석 리포트</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <h4 className="font-medium text-gray-900 mb-2">데이터 품질</h4>
            <div className="text-2xl font-bold text-green-600">A+</div>
            <p className="text-sm text-gray-600">실시간 데이터 무결성 99.8%</p>
          </div>
          
          <div className="text-center">
            <h4 className="font-medium text-gray-900 mb-2">모델 신뢰도</h4>
            <div className="text-2xl font-bold text-blue-600">94.7점</div>
            <p className="text-sm text-gray-600">교차검증 기준</p>
          </div>
          
          <div className="text-center">
            <h4 className="font-medium text-gray-900 mb-2">응답 시간</h4>
            <div className="text-2xl font-bold text-purple-600">0.8초</div>
            <p className="text-sm text-gray-600">평균 예측 소요시간</p>
          </div>
          
          <div className="text-center">
            <h4 className="font-medium text-gray-900 mb-2">시스템 안정성</h4>
            <div className="text-2xl font-bold text-green-600">99.2%</div>
            <p className="text-sm text-gray-600">월간 가동률</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;