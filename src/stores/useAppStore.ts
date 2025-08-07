import { create } from 'zustand';
import { RealtimeData, PredictionData, PowerPlant, OptimizationResult } from '../types';
import { generateRealtimeData, generateHistoricalData, generatePredictionData, getPowerPlants } from '../utils/dataGenerator';
import { PredictionService } from '../services/predictionService';

interface AppState {
  // 실시간 데이터
  realtimeData: RealtimeData | null;
  historicalData: RealtimeData[];
  
  // 예측 데이터
  predictions: PredictionData[];
  
  // 발전소 데이터
  powerPlants: PowerPlant[];
  
  // 최적화 결과
  optimizationResult: OptimizationResult | null;
  
  // UI 상태
  isLoading: boolean;
  selectedRegion: string | null;
  selectedTimeRange: '1h' | '6h' | '24h' | '3d';
  selectedScenario: 'conservative' | 'standard' | 'aggressive';
  
  // 액션들
  initializeData: () => void;
  updateRealtimeData: () => void;
  generatePredictions: () => void;
  optimizeGeneration: () => void;
  setSelectedRegion: (region: string | null) => void;
  setSelectedTimeRange: (range: '1h' | '6h' | '24h' | '3d') => void;
  setSelectedScenario: (scenario: 'conservative' | 'standard' | 'aggressive') => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // 초기 상태
  realtimeData: null,
  historicalData: [],
  predictions: [],
  powerPlants: [],
  optimizationResult: null,
  isLoading: false,
  selectedRegion: null,
  selectedTimeRange: '24h',
  selectedScenario: 'standard',
  
  // 데이터 초기화
  initializeData: () => {
    set({ isLoading: true });
    
    const realtimeData = generateRealtimeData();
    const historicalData = generateHistoricalData(24);
    const predictions = generatePredictionData(24);
    const powerPlants = getPowerPlants();
    
    set({
      realtimeData,
      historicalData,
      predictions,
      powerPlants,
      isLoading: false
    });
    
    // 초기 최적화 실행
    get().optimizeGeneration();
  },
  
  // 실시간 데이터 업데이트
  updateRealtimeData: () => {
    const newData = generateRealtimeData();
    const { historicalData } = get();
    
    // 과거 데이터에 현재 데이터 추가 (최대 24시간 유지)
    const updatedHistorical = [...historicalData, newData].slice(-24);
    
    set({
      realtimeData: newData,
      historicalData: updatedHistorical
    });
  },
  
  // 예측 데이터 생성
  generatePredictions: () => {
    const { historicalData, selectedTimeRange } = get();
    
    if (historicalData.length === 0) return;
    
    const timeHours = {
      '1h': 1,
      '6h': 6,
      '24h': 24,
      '3d': 72
    };
    
    // 가상의 날씨 데이터 (실제로는 기상 API에서 가져올 데이터)
    const currentWeather = {
      temperature: 25,
      humidity: 60,
      windSpeed: 3,
      weather: 'sunny'
    };
    
    const predictions = PredictionService.predictDemand(
      historicalData,
      currentWeather,
      timeHours[selectedTimeRange]
    );
    
    set({ predictions });
  },
  
  // 발전량 최적화
  optimizeGeneration: () => {
    const { predictions, powerPlants, selectedScenario } = get();
    
    if (predictions.length === 0 || powerPlants.length === 0) return;
    
    // 다음 시간의 예측 수요 사용
    const nextHourPrediction = predictions[0]?.predictedUsage || 65000;
    
    const optimizationResult = PredictionService.optimizeGeneration(
      nextHourPrediction,
      powerPlants,
      selectedScenario
    );
    
    set({ optimizationResult });
  },
  
  // UI 상태 업데이트
  setSelectedRegion: (region) => set({ selectedRegion: region }),
  
  setSelectedTimeRange: (range) => {
    set({ selectedTimeRange: range });
    get().generatePredictions();
  },
  
  setSelectedScenario: (scenario) => {
    set({ selectedScenario: scenario });
    get().optimizeGeneration();
  }
}));

// 실시간 데이터 업데이트를 위한 인터벌 설정
let updateInterval: NodeJS.Timeout;

export const startRealtimeUpdates = () => {
  // 기존 인터벌 정리
  if (updateInterval) {
    clearInterval(updateInterval);
  }
  
  // 1분마다 실시간 데이터 업데이트
  updateInterval = setInterval(() => {
    useAppStore.getState().updateRealtimeData();
    useAppStore.getState().generatePredictions();
    useAppStore.getState().optimizeGeneration();
  }, 60000); // 60초
};

export const stopRealtimeUpdates = () => {
  if (updateInterval) {
    clearInterval(updateInterval);
  }
};