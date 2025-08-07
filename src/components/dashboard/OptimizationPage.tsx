import React from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { CogIcon, FireIcon, BoltIcon } from '@heroicons/react/24/outline';
import KPICard from './KPICard';

const OptimizationPage: React.FC = () => {
  const { 
    optimizationResult,
    selectedScenario,
    setSelectedScenario,
    optimizeGeneration,
    powerPlants,
    predictions
  } = useAppStore();

  const scenarios = [
    { 
      value: 'conservative', 
      label: '보수적', 
      description: '15% 예비력, 높은 안정성',
      color: 'bg-blue-500'
    },
    { 
      value: 'standard', 
      label: '표준', 
      description: '10% 예비력, 균형잡힌 운영',
      color: 'bg-green-500'
    },
    { 
      value: 'aggressive', 
      label: '공격적', 
      description: '5% 예비력, 비용 최적화',
      color: 'bg-orange-500'
    }
  ];

  const nextHourPrediction = predictions[0]?.predictedUsage || 0;
  const efficiency = optimizationResult ? 
    (optimizationResult.totalGeneration / optimizationResult.totalCost * 1000) : 0;

  return (
    <div className="space-y-6">
      {/* 상단 컨트롤 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">발전량 최적화</h1>
            <p className="text-gray-600 mt-1">경제성 기반 발전소 운영 계획 최적화</p>
          </div>
          
          <button
            onClick={optimizeGeneration}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            최적화 재실행
          </button>
        </div>
      </div>

      {/* 시나리오 선택 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">운영 시나리오</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {scenarios.map(scenario => (
            <button
              key={scenario.value}
              onClick={() => setSelectedScenario(scenario.value as any)}
              className={`p-4 rounded-lg border-2 text-left transition-colors ${
                selectedScenario === scenario.value
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full ${scenario.color}`}></div>
                <h3 className="font-medium text-gray-900">{scenario.label}</h3>
              </div>
              <p className="text-sm text-gray-600 mt-2">{scenario.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* KPI 카드들 */}
      {optimizationResult && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <KPICard
            title="총 발전량"
            value={optimizationResult.totalGeneration}
            unit="MW"
            trend="neutral"
            icon={BoltIcon}
          />
          
          <KPICard
            title="예상 비용"
            value={(optimizationResult.totalCost / 10000).toFixed(1)}
            unit="억원/시간"
            change={-5.8}
            changeType="decrease"
            trend="positive"
            icon={FireIcon}
          />
          
          <KPICard
            title="운영 발전소"
            value={optimizationResult.plantOperations.length}
            unit="개소"
            trend="neutral"
            icon={CogIcon}
          />
          
          <KPICard
            title="발전 효율성"
            value={efficiency.toFixed(1)}
            unit="MW/천만원"
            change={3.2}
            changeType="increase"
            trend="positive"
            icon={CogIcon}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 발전소 운영 계획 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">발전소 운영 계획</h3>
          
          {optimizationResult && optimizationResult.plantOperations.length > 0 ? (
            <div className="space-y-4">
              {optimizationResult.plantOperations.map(operation => {
                const plant = powerPlants.find(p => p.id === operation.plantId);
                if (!plant) return null;
                
                const utilizationRate = (operation.output / plant.capacity) * 100;
                
                return (
                  <div key={operation.plantId} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900">{plant.name}</h4>
                        <p className="text-sm text-gray-600">
                          {plant.type === 'coal' ? '석탄' :
                           plant.type === 'gas' ? 'LNG' :
                           plant.type === 'nuclear' ? '원자력' :
                           plant.type === 'hydro' ? '수력' :
                           plant.type === 'solar' ? '태양광' :
                           plant.type === 'wind' ? '풍력' : plant.type} 발전
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {operation.output.toLocaleString()} MW
                        </p>
                        <p className="text-sm text-gray-600">
                          {operation.cost.toLocaleString()} 만원
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>이용률: {utilizationRate.toFixed(1)}%</span>
                      <span>연료비: {plant.fuelCost} 원/MWh</span>
                    </div>
                    
                    {/* 이용률 바 */}
                    <div className="mt-2">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary-500 h-2 rounded-full"
                          style={{ width: `${Math.min(utilizationRate, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              최적화를 실행하여 발전소 운영 계획을 확인하세요.
            </div>
          )}
        </div>

        {/* 비용 분석 */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">비용 분석</h3>
            
            {optimizationResult ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">총 발전비용</span>
                  <span className="font-semibold">{optimizationResult.totalCost.toLocaleString()} 만원</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">평균 발전비용</span>
                  <span className="font-semibold">
                    {(optimizationResult.totalCost / optimizationResult.totalGeneration * 1000).toFixed(2)} 원/MWh
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">예상 월간 비용</span>
                  <span className="font-semibold text-primary-600">
                    {(optimizationResult.totalCost * 24 * 30 / 10000).toFixed(1)} 억원
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">CO₂ 배출량 추정</span>
                  <span className="font-semibold text-gray-700">
                    {optimizationResult.plantOperations.reduce((sum, op) => {
                      const plant = powerPlants.find(p => p.id === op.plantId);
                      return sum + (plant ? op.output * plant.co2Emission : 0);
                    }, 0).toFixed(0)} tCO₂/h
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                최적화 결과가 없습니다.
              </div>
            )}
          </div>

          {/* 예측 대비 분석 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">수요 예측 대비</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">예측 수요</span>
                <span className="font-semibold">{nextHourPrediction.toLocaleString()} MW</span>
              </div>
              
              {optimizationResult && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">계획 발전량</span>
                    <span className="font-semibold">{optimizationResult.totalGeneration.toLocaleString()} MW</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">예비력</span>
                    <span className="font-semibold text-green-600">
                      {(optimizationResult.totalGeneration - nextHourPrediction).toLocaleString()} MW
                      ({(((optimizationResult.totalGeneration - nextHourPrediction) / nextHourPrediction) * 100).toFixed(1)}%)
                    </span>
                  </div>
                  
                  <div className="pt-4">
                    <div className="bg-gray-100 rounded-lg p-4">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">운영 상태:</span> 
                        {(((optimizationResult.totalGeneration - nextHourPrediction) / nextHourPrediction) * 100) > 12 ? 
                          ' 🟢 안정적 (충분한 예비력)' :
                          (((optimizationResult.totalGeneration - nextHourPrediction) / nextHourPrediction) * 100) > 7 ? 
                          ' 🟡 보통 (적정 예비력)' : ' 🔴 주의 (낮은 예비력)'
                        }
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OptimizationPage;