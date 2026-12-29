export type ParkingStatus = 'available' | 'occupied' | 'uncertain' | 'stale' | 'offline';

export type ZoneId = 'A' | 'B' | 'C';

export interface ParkingSpace {
  id: string;
  zone: ZoneId;
  status: ParkingStatus;
  recommended?: boolean;
  alternative?: boolean;
}

export type ScenarioPreset = 'normal' | 'errors' | 'outage';

export type DataSource = 'reliability-aware' | 'baseline';

export type DriverRole = 'student' | 'faculty';

export type SimSpeed = 1 | 2 | 4;

export interface SimulationState {
  running: boolean;
  tick: number;
  speed: SimSpeed;
  seed: number;
  errorRate: number;
  globalOutage: boolean;
  zoneOutages: Record<ZoneId, boolean>;
  preset: ScenarioPreset;
  dataSource: DataSource;
  driverRole: DriverRole;
  advancedOpen: boolean;
  advancedSettings: {
    windowTicks: number;
    staleTtlSeconds: number;
    hysteresisPercent: number;
    arrivalRate: number;
  };
}

export interface MetricComparisonItem {
  id: string;
  name: string;
  iconName: string;
  baselineVal: string;
  raVal: string;
  baselinePercent?: number;
  raPercent?: number;
  raColorCls?: string;
}
