export interface Region {
  code: string;
  name: string;
  currentUsage: number;
  capacity: number;
  utilizationRate: number;
  temperature: number;
  weather: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
  coordinates: [number, number];
}

export interface RealtimeData {
  timestamp: string;
  regions: Region[];
  totalUsage: number;
  peakCapacity: number;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weather: string;
}

export interface PowerPlant {
  id: string;
  name: string;
  type: 'coal' | 'gas' | 'nuclear' | 'hydro' | 'solar' | 'wind';
  capacity: number;
  minOutput: number;
  fuelCost: number;
  efficiency: number;
  co2Emission: number;
  status: 'active' | 'maintenance' | 'offline';
}

export interface PredictionData {
  timestamp: string;
  predictedUsage: number;
  actualUsage?: number;
  confidence: number;
  upperBound: number;
  lowerBound: number;
}

export interface OptimizationResult {
  totalCost: number;
  totalGeneration: number;
  plantOperations: {
    plantId: string;
    output: number;
    cost: number;
  }[];
  scenario: 'conservative' | 'standard' | 'aggressive';
}