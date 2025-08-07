import { Region, RealtimeData, PowerPlant, PredictionData, WeatherData } from '../types';

// 대한민국 17개 시도 기본 데이터
const REGIONS_BASE_DATA: Omit<Region, 'currentUsage' | 'utilizationRate' | 'temperature' | 'weather'>[] = [
  { code: 'SEOUL', name: '서울특별시', capacity: 12000, coordinates: [126.9784, 37.5666] },
  { code: 'BUSAN', name: '부산광역시', capacity: 6500, coordinates: [129.0756, 35.1796] },
  { code: 'DAEGU', name: '대구광역시', capacity: 4200, coordinates: [128.6014, 35.8714] },
  { code: 'INCHEON', name: '인천광역시', capacity: 5200, coordinates: [126.7052, 37.4563] },
  { code: 'GWANGJU', name: '광주광역시', capacity: 2800, coordinates: [126.8526, 35.1595] },
  { code: 'DAEJEON', name: '대전광역시', capacity: 3000, coordinates: [127.3845, 36.3504] },
  { code: 'ULSAN', name: '울산광역시', capacity: 2200, coordinates: [129.3114, 35.5384] },
  { code: 'SEJONG', name: '세종특별자치시', capacity: 800, coordinates: [127.2890, 36.4800] },
  { code: 'GYEONGGI', name: '경기도', capacity: 18000, coordinates: [127.5183, 37.4138] },
  { code: 'GANGWON', name: '강원특별자치도', capacity: 2000, coordinates: [128.2132, 37.8228] },
  { code: 'CHUNGBUK', name: '충청북도', capacity: 2500, coordinates: [127.9297, 36.6354] },
  { code: 'CHUNGNAM', name: '충청남도', capacity: 4800, coordinates: [126.8000, 36.5000] },
  { code: 'JEONBUK', name: '전라북도', capacity: 3200, coordinates: [127.1530, 35.7175] },
  { code: 'JEONNAM', name: '전라남도', capacity: 3800, coordinates: [126.9910, 34.8679] },
  { code: 'GYEONGBUK', name: '경상북도', capacity: 5600, coordinates: [128.8889, 36.4919] },
  { code: 'GYEONGNAM', name: '경상남도', capacity: 6200, coordinates: [128.2132, 35.4606] },
  { code: 'JEJU', name: '제주특별자치도', capacity: 1200, coordinates: [126.5312, 33.4996] }
];

// 발전소 기본 데이터
const POWER_PLANTS_BASE: PowerPlant[] = [
  {
    id: 'PLANT_001',
    name: '보령화력 1-8호기',
    type: 'coal',
    capacity: 6000,
    minOutput: 2000,
    fuelCost: 45,
    efficiency: 0.42,
    co2Emission: 0.85,
    status: 'active'
  },
  {
    id: 'PLANT_002',
    name: '태안화력 1-10호기',
    type: 'coal',
    capacity: 6100,
    minOutput: 2200,
    fuelCost: 43,
    efficiency: 0.43,
    co2Emission: 0.82,
    status: 'active'
  },
  {
    id: 'PLANT_003',
    name: '당진화력 1-10호기',
    type: 'coal',
    capacity: 6040,
    minOutput: 2000,
    fuelCost: 44,
    efficiency: 0.41,
    co2Emission: 0.87,
    status: 'active'
  },
  {
    id: 'PLANT_004',
    name: '평택LNG 1-4호기',
    type: 'gas',
    capacity: 3200,
    minOutput: 800,
    fuelCost: 65,
    efficiency: 0.58,
    co2Emission: 0.35,
    status: 'active'
  },
  {
    id: 'PLANT_005',
    name: '인천LNG 1-6호기',
    type: 'gas',
    capacity: 3000,
    minOutput: 750,
    fuelCost: 67,
    efficiency: 0.57,
    co2Emission: 0.37,
    status: 'active'
  },
  {
    id: 'PLANT_006',
    name: '고리원자력 1-4호기',
    type: 'nuclear',
    capacity: 3800,
    minOutput: 3000,
    fuelCost: 8,
    efficiency: 0.35,
    co2Emission: 0.02,
    status: 'active'
  },
  {
    id: 'PLANT_007',
    name: '한빛원자력 1-6호기',
    type: 'nuclear',
    capacity: 6000,
    minOutput: 4800,
    fuelCost: 7,
    efficiency: 0.36,
    co2Emission: 0.02,
    status: 'active'
  },
  {
    id: 'PLANT_008',
    name: '충주양수발전소',
    type: 'hydro',
    capacity: 400,
    minOutput: 0,
    fuelCost: 0,
    efficiency: 0.85,
    co2Emission: 0,
    status: 'active'
  }
];

// 계절별, 시간대별 전력 사용량 패턴
const getHourlyPattern = (hour: number): number => {
  const patterns = [0.7, 0.65, 0.6, 0.58, 0.6, 0.7, 0.85, 0.95, 1.0, 0.95, 0.9, 0.92, 
                   0.95, 0.98, 1.0, 0.98, 0.95, 0.92, 0.88, 0.85, 0.82, 0.78, 0.75, 0.72];
  return patterns[hour] || 0.8;
};

const getDayOfWeekPattern = (dayOfWeek: number): number => {
  return dayOfWeek >= 1 && dayOfWeek <= 5 ? 1.0 : 0.85;
};

const getSeasonalPattern = (): number => {
  const month = new Date().getMonth();
  if (month >= 5 && month <= 8) return 1.2; // 여름 (냉방수요)
  if (month >= 11 || month <= 2) return 1.1; // 겨울 (난방수요)
  return 1.0; // 봄, 가을
};

const getTemperatureImpact = (temperature: number): number => {
  if (temperature > 28) return 1 + (temperature - 28) * 0.05; // 고온 시 냉방 증가
  if (temperature < 5) return 1 + (5 - temperature) * 0.03; // 저온 시 난방 증가
  return 1.0;
};

export const generateCurrentWeatherData = (regionCode: string): WeatherData => {
  const baseTemp = 20 + Math.sin(Date.now() / 1000000) * 15; // -5°C ~ 35°C 범위
  const variation = (Math.random() - 0.5) * 10;
  
  return {
    temperature: Math.round((baseTemp + variation) * 10) / 10,
    humidity: 40 + Math.random() * 40,
    windSpeed: Math.random() * 20,
    weather: ['sunny', 'cloudy', 'rainy'][Math.floor(Math.random() * 3)]
  };
};

export const generateRealtimeData = (): RealtimeData => {
  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = now.getDay();
  
  const hourlyFactor = getHourlyPattern(hour);
  const dayFactor = getDayOfWeekPattern(dayOfWeek);
  const seasonalFactor = getSeasonalPattern();
  
  const regions: Region[] = REGIONS_BASE_DATA.map(region => {
    const weather = generateCurrentWeatherData(region.code);
    const tempImpact = getTemperatureImpact(weather.temperature);
    
    // 기본 사용량에 각종 팩터 적용
    const baseUsage = region.capacity * 0.6; // 기본 60% 사용률
    const randomVariation = 0.9 + Math.random() * 0.2; // ±10% 랜덤 변동
    
    const currentUsage = Math.round(
      baseUsage * hourlyFactor * dayFactor * seasonalFactor * tempImpact * randomVariation
    );
    
    return {
      ...region,
      currentUsage: Math.min(currentUsage, region.capacity),
      utilizationRate: Math.round((currentUsage / region.capacity) * 100 * 10) / 10,
      temperature: weather.temperature,
      weather: weather.weather as any
    };
  });
  
  const totalUsage = regions.reduce((sum, region) => sum + region.currentUsage, 0);
  const peakCapacity = regions.reduce((sum, region) => sum + region.capacity, 0);
  
  return {
    timestamp: now.toISOString(),
    regions,
    totalUsage,
    peakCapacity
  };
};

export const generateHistoricalData = (hoursBack: number = 24): RealtimeData[] => {
  const data: RealtimeData[] = [];
  const now = new Date();
  
  for (let i = hoursBack; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hour = timestamp.getHours();
    const dayOfWeek = timestamp.getDay();
    
    const hourlyFactor = getHourlyPattern(hour);
    const dayFactor = getDayOfWeekPattern(dayOfWeek);
    const seasonalFactor = getSeasonalPattern();
    
    const regions: Region[] = REGIONS_BASE_DATA.map(region => {
      const weather = generateCurrentWeatherData(region.code);
      const tempImpact = getTemperatureImpact(weather.temperature);
      
      const baseUsage = region.capacity * 0.6;
      const randomVariation = 0.9 + Math.random() * 0.2;
      
      const currentUsage = Math.round(
        baseUsage * hourlyFactor * dayFactor * seasonalFactor * tempImpact * randomVariation
      );
      
      return {
        ...region,
        currentUsage: Math.min(currentUsage, region.capacity),
        utilizationRate: Math.round((currentUsage / region.capacity) * 100 * 10) / 10,
        temperature: weather.temperature,
        weather: weather.weather as any
      };
    });
    
    const totalUsage = regions.reduce((sum, region) => sum + region.currentUsage, 0);
    const peakCapacity = regions.reduce((sum, region) => sum + region.capacity, 0);
    
    data.push({
      timestamp: timestamp.toISOString(),
      regions,
      totalUsage,
      peakCapacity
    });
  }
  
  return data;
};

export const generatePredictionData = (hoursAhead: number = 24): PredictionData[] => {
  const predictions: PredictionData[] = [];
  const now = new Date();
  
  for (let i = 1; i <= hoursAhead; i++) {
    const futureTime = new Date(now.getTime() + i * 60 * 60 * 1000);
    const hour = futureTime.getHours();
    const dayOfWeek = futureTime.getDay();
    
    const hourlyFactor = getHourlyPattern(hour);
    const dayFactor = getDayOfWeekPattern(dayOfWeek);
    const seasonalFactor = getSeasonalPattern();
    
    // 예측 기준값
    const basePrediction = 65000 * hourlyFactor * dayFactor * seasonalFactor;
    
    // 예측 불확실성 (시간이 멀수록 증가)
    const uncertainty = 0.05 + (i / hoursAhead) * 0.1; // 5% ~ 15%
    const confidence = Math.max(0.6, 0.95 - (i / hoursAhead) * 0.35); // 95% ~ 60%
    
    const predictedUsage = Math.round(basePrediction * (0.95 + Math.random() * 0.1));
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

export const getPowerPlants = (): PowerPlant[] => {
  return POWER_PLANTS_BASE.map(plant => ({
    ...plant,
    status: Math.random() > 0.1 ? 'active' : 'maintenance' as any
  }));
};

// 실시간 업데이트를 위한 데이터 생성
export const generateRealtimeUpdate = (): RealtimeData => {
  return generateRealtimeData();
};