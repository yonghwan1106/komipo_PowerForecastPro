import { PredictionData, WeatherData, RealtimeData, OptimizationResult, PowerPlant } from '../types';
import { generatePredictionData, getPowerPlants, generateCurrentWeatherData } from '../utils/dataGenerator';

export class PredictionService {
  // 수요 예측 엔진
  static predictDemand = (
    historicalData: RealtimeData[],
    weatherData: WeatherData,
    timeHorizon: number = 24
  ): PredictionData[] => {
    // 기본 패턴: 시간대별 사용 패턴
    const hourlyPattern = [0.7, 0.65, 0.6, 0.58, 0.6, 0.7, 0.85, 0.95, 1.0, 0.95, 0.9, 0.92, 
                          0.95, 0.98, 1.0, 0.98, 0.95, 0.92, 0.88, 0.85, 0.82, 0.78, 0.75, 0.72];
    
    // 온도 영향 계산
    const calculateTemperatureImpact = (temperature: number): number => {
      if (temperature > 28) return 1 + (temperature - 28) * 0.05; // 냉방 수요 증가
      if (temperature < 5) return 1 + (5 - temperature) * 0.03; // 난방 수요 증가
      return 1.0;
    };
    
    // 요일 영향 계산
    const getDayImpact = (dayOfWeek: number): number => {
      return dayOfWeek >= 1 && dayOfWeek <= 5 ? 1.0 : 0.85; // 평일/주말
    };
    
    // 과거 데이터에서 기본 수요 계산
    const getAverageUsage = (data: RealtimeData[]): number => {
      if (!data.length) return 65000; // 기본값
      return data.reduce((sum, item) => sum + item.totalUsage, 0) / data.length;
    };
    
    const baseDemand = getAverageUsage(historicalData);
    const tempImpact = calculateTemperatureImpact(weatherData.temperature);
    
    const predictions: PredictionData[] = [];
    const now = new Date();
    
    for (let hour = 1; hour <= timeHorizon; hour++) {
      const futureTime = new Date(now.getTime() + hour * 60 * 60 * 1000);
      const futureHour = futureTime.getHours();
      const futureDayOfWeek = futureTime.getDay();
      
      const hourlyFactor = hourlyPattern[futureHour];
      const dayImpact = getDayImpact(futureDayOfWeek);
      
      // 기본 예측값 계산
      const predictedUsage = Math.round(baseDemand * hourlyFactor * tempImpact * dayImpact);
      
      // 예측 신뢰도 (시간이 멀수록 감소)
      const confidence = Math.max(0.6, 0.95 - (hour / timeHorizon) * 0.35);
      
      // 신뢰구간 계산
      const uncertainty = 0.05 + (hour / timeHorizon) * 0.1;
      const margin = predictedUsage * uncertainty;
      
      predictions.push({
        timestamp: futureTime.toISOString(),
        predictedUsage,
        confidence: Math.round(confidence * 100) / 100,
        upperBound: Math.round(predictedUsage + margin),
        lowerBound: Math.round(predictedUsage - margin)
      });
    }
    
    return predictions;
  };
  
  // 발전량 최적화 알고리즘
  static optimizeGeneration = (
    predictedDemand: number,
    powerPlants: PowerPlant[],
    scenario: 'conservative' | 'standard' | 'aggressive' = 'standard'
  ): OptimizationResult => {
    // 시나리오별 예비력 설정
    const reserveMargins = {
      conservative: 0.15, // 15% 예비력
      standard: 0.10,     // 10% 예비력
      aggressive: 0.05    // 5% 예비력
    };
    
    const reserveMargin = reserveMargins[scenario];
    const targetGeneration = predictedDemand * (1 + reserveMargin);
    
    // 활성화된 발전소만 필터링
    const activePlants = powerPlants.filter(plant => plant.status === 'active');
    
    // 발전소를 연료비 순으로 정렬 (경제성 순서)
    const sortedPlants = activePlants.sort((a, b) => a.fuelCost - b.fuelCost);
    
    const plantOperations: { plantId: string; output: number; cost: number; }[] = [];
    let totalGeneration = 0;
    let totalCost = 0;
    
    // Merit Order 방식으로 발전소 운영 계획 수립
    for (const plant of sortedPlants) {
      if (totalGeneration >= targetGeneration) break;
      
      const remainingDemand = targetGeneration - totalGeneration;
      const plantOutput = Math.min(
        remainingDemand,
        plant.capacity,
        Math.max(plant.minOutput, remainingDemand)
      );
      
      if (plantOutput >= plant.minOutput) {
        const operationCost = plantOutput * plant.fuelCost;
        
        plantOperations.push({
          plantId: plant.id,
          output: Math.round(plantOutput),
          cost: Math.round(operationCost)
        });
        
        totalGeneration += plantOutput;
        totalCost += operationCost;
      }
    }
    
    return {
      totalCost: Math.round(totalCost),
      totalGeneration: Math.round(totalGeneration),
      plantOperations,
      scenario
    };
  };
  
  // 예측 정확도 계산 (MAPE - Mean Absolute Percentage Error)
  static calculateMAPE = (predictions: PredictionData[]): number => {
    const validPredictions = predictions.filter(p => p.actualUsage !== undefined);
    
    if (validPredictions.length === 0) return 0;
    
    const totalError = validPredictions.reduce((sum, prediction) => {
      const actual = prediction.actualUsage!;
      const predicted = prediction.predictedUsage;
      const error = Math.abs((actual - predicted) / actual) * 100;
      return sum + error;
    }, 0);
    
    return Math.round((totalError / validPredictions.length) * 100) / 100;
  };
  
  // 비용 절감 효과 계산
  static calculateCostSavings = (
    optimizedResult: OptimizationResult,
    baselineResult: OptimizationResult
  ): { savings: number; percentage: number } => {
    const savings = baselineResult.totalCost - optimizedResult.totalCost;
    const percentage = (savings / baselineResult.totalCost) * 100;
    
    return {
      savings: Math.round(savings),
      percentage: Math.round(percentage * 100) / 100
    };
  };
}

// 실시간 예측 업데이트
export const getRealtimePrediction = (): PredictionData[] => {
  return generatePredictionData(24);
};

// 발전소 목록 조회
export const getActivePowerPlants = (): PowerPlant[] => {
  return getPowerPlants();
};