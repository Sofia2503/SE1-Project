import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats as StatsDTO } from "@dto/Stats";


export function createMeasurementFromArray(sensorMac: string, measurements: MeasurementDTO[], startDate?: string, endDate?: string): MeasurementsDTO {
  const stats = createStats(measurements, startDate, endDate);
  if(measurements.length === 0) {
      return ({      
        sensorMacAddress: sensorMac,
        stats: stats,
        measurements: []
      }) as MeasurementsDTO;
  }
    
    findOutliers(measurements, stats.upperThreshold, stats.lowerThreshold);
    
    return ({
      sensorMacAddress: sensorMac,
      stats: stats,
      measurements: measurements
    }) as MeasurementsDTO;

}

export function findMean(measurements: MeasurementDTO[]): number {
  let sum = 0;
  for (const measurement of measurements) {
    sum += measurement.value;
  }
  return sum / measurements.length;
}

export function findVariance(mean: number, measurements: MeasurementDTO[]): number {
  let variance = 0;
  for (const measurement of measurements) {
    variance += Math.pow(measurement.value - mean, 2);
  }
  return variance / measurements.length;
}

export function findUpperThreshold(mean: number, variance: number): number {
  return mean + 2 * Math.sqrt(variance);
}

export function findLowerThreshold(mean: number, variance: number): number {
  return mean - 2 * Math.sqrt(variance);
}

export function createStats(measurements: MeasurementDTO[], startDateStr?:string, endDateStr?: string): StatsDTO {
  if (measurements.length === 0) {
    const start = startDateStr ? new Date(startDateStr) : undefined;
    const end = endDateStr ? new Date(endDateStr) : undefined;
    return ({
      startDate: start,
      endDate: end,
      mean: 0,
      variance: 0,
      upperThreshold: 0,
      lowerThreshold: 0
    }) as StatsDTO;
  } else {

    const mean = findMean(measurements);
    const variance = findVariance(mean, measurements);

    const startDate: Date | undefined = startDateStr ? new Date(startDateStr) : undefined;
    const endDate: Date | undefined = endDateStr ? new Date(endDateStr) : undefined;

    const upperThreshold = findUpperThreshold(mean, variance);
    const lowerThreshold = findLowerThreshold(mean, variance);

    return ({
      startDate: startDate,
      endDate: endDate,
      mean: mean,
      variance: variance,
      upperThreshold: upperThreshold,
      lowerThreshold: lowerThreshold
    }) as StatsDTO
  }
}

export function createStatsFromArray(macAddress: string, measurements: MeasurementDTO[], startDate?: string, endDate?: string): MeasurementsDTO {

  if(measurements.length === 0) {
    return({
      sensorMacAddress: macAddress
    }) as MeasurementsDTO;
  }
  const stats = createStats(measurements, startDate, endDate);  
  
  return ({
    sensorMacAddress: macAddress,
    stats: stats
  }) as MeasurementsDTO;
}

export function findOutliers(measurements: MeasurementDTO[], upperThreshold: number, lowerThreshold: number): MeasurementDTO[] {
  const outliers: MeasurementDTO[] = [];
  for (const measurement of measurements) {
    if (measurement.value > upperThreshold || measurement.value < lowerThreshold) {
      measurement.isOutlier = true;
    }
  }
  return outliers;
}

export function retrieveOutliers(measurements: MeasurementDTO[], macAddress: string, startDate?: string, endDate?: string): MeasurementsDTO {
    
  if(measurements.length === 0) {
    return ({
      sensorMacAddress: macAddress
    }) as MeasurementsDTO;
  }
  const stats = createStats(measurements, startDate, endDate); 
  findOutliers(measurements, stats.upperThreshold, stats.lowerThreshold);
  measurements = measurements.filter((measurement) => measurement.isOutlier);

  return ({sensorMacAddress: macAddress, stats: stats, measurements: measurements}) as MeasurementsDTO; 
}