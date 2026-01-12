
export interface WeatherData {
  temp: number;
  condition: string;
  windSpeed: string;
  humidity: number;
  uvIndex: number;
  visibility: number;
  sunrise: string;
  sunset: string;
  remainingLight: string;
}

export interface Alert {
  id: string;
  type: 'CRITICAL' | 'ADVISORY';
  title: string;
  description: string;
  icon: string;
}

export interface AIInsight {
  text: string;
  timestamp: number;
}
