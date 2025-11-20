import { Measurement as MeasurementDTO } from "@dto/Measurement"; 
import { Measurements as MeasurementsDTO } from "@dto/Measurements"; 
import { MeasurementRepository } from "@repositories/MeasurementRepository"; 
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapMeasurementDAOToDTO } from "@services/mapperService"; 
import { createMeasurementFromArray, createStatsFromArray, retrieveOutliers, createStats } from "@services/measurementService"; 
import { SensorRepository } from "@repositories/SensorRepository";
import {Stats as StatsDTO} from "@dto/Stats"; 
import { GatewayRepository } from "@repositories/GatewayRepository";
import { start } from "repl";

export async function createMeasurement(networkCode: string, gatewayMac: string, sensorMac: string,  measurements: MeasurementDTO[]): Promise<void> {
    const measurementRepository = new MeasurementRepository();

    const networkRepository = new NetworkRepository();
    const network = await networkRepository.getNetworkByCode(networkCode);

    const gatewayRepository = new GatewayRepository();
    const gateways = await gatewayRepository.getGatewayByMac(networkCode, gatewayMac);

    const sensorRepository = new SensorRepository(); 
    const sensor = await sensorRepository.getSensorByMacAddress(sensorMac); 

    for( const measurement of measurements) {
        const createdAt = new Date(measurement.createdAt); 
        await measurementRepository.createMeasurement(
            sensor, 
            createdAt.toISOString(),
            measurement.value
        ); 
    }
}

export async function getAllMeasurementsBySensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string): Promise<MeasurementsDTO> {
    const measurementRepository = new MeasurementRepository();

    const networkRepository = new NetworkRepository();
    const network = await networkRepository.getNetworkByCode(networkCode);

    const gatewayRepository = new GatewayRepository();
    const gateways = await gatewayRepository.getGatewayByMac(networkCode, gatewayMac);

    const sensorRepository = new SensorRepository(); 
    const sensor = await sensorRepository.getSensorByMacAddress(sensorMac); 
    
    const measurements = await measurementRepository.getAllMeasurementsBySensor(sensor.macAddress, startDate, endDate); 
    const measurementsArray = measurements.map(mapMeasurementDAOToDTO); 

    return createMeasurementFromArray(sensor.macAddress, measurementsArray, startDate, endDate); 
}

export async function getMeasurementByNetwork(networkCode: string, macArray?: string[], startDate?: string, endDate?: string): Promise<MeasurementsDTO[]> {
    const measurementRepository = new MeasurementRepository();

    const networkRepository = new NetworkRepository();
    const network = await networkRepository.getNetworkByCode(networkCode);

    const measurements = await measurementRepository.getMeasurementByNetwork(networkCode, macArray, startDate, endDate); 
   
    const measurementsBySensor: { [key: string]: MeasurementDTO[] } = {};

    const result: MeasurementsDTO[] = [];

    for(const gateway of network.gateways) {
        for (const sensor of gateway.sensors) {
            if(!measurementsBySensor[sensor.macAddress] && (macArray ? macArray.includes(sensor.macAddress) : true)) {
                measurementsBySensor[sensor.macAddress] = [];
            }
        }
    }

    for (const measurement of measurements) {
    const mac = measurement.sensor.macAddress;
    if (!measurementsBySensor[mac]) {
        measurementsBySensor[mac] = [];
    }
    measurementsBySensor[mac].push(mapMeasurementDAOToDTO(measurement));
}

    for (const sensorMac in measurementsBySensor) {
        const measurementsArray = measurementsBySensor[sensorMac];
        const measurementDTO = createMeasurementFromArray(sensorMac, measurementsArray, startDate, endDate);
        result.push(measurementDTO);
    }
     
    
    return result;
}

export async function getOutliersBySensor(gatewayMac: string, sensorMac: string, networkCode: string, startDate?: string, endDate?: string): Promise<MeasurementsDTO> {
    const measurementRepository = new MeasurementRepository(); 

    const networkRepository = new NetworkRepository();
    const network = await networkRepository.getNetworkByCode(networkCode);

    const gatewayRepository = new GatewayRepository();
    const gateways = await gatewayRepository.getGatewayByMac(networkCode, gatewayMac);

    const sensorRepository = new SensorRepository(); 
    const sensor = await sensorRepository.getSensorByMacAddress(sensorMac); 

    const measurements = await measurementRepository.getAllMeasurementsBySensor(sensor.macAddress, startDate, endDate); 
    const measurementsArray = measurements.map(mapMeasurementDAOToDTO); 

    const outliers = retrieveOutliers(measurementsArray, sensor.macAddress, startDate, endDate);

    return outliers;
}

export async function getOutliersByNetwork(networkCode: string, macArray?: string[], startDate?: string, endDate?: string): Promise<MeasurementsDTO[]> {
    const measurementRepository = new MeasurementRepository(); 
    const measurements = await measurementRepository.getMeasurementByNetwork(networkCode, macArray, startDate, endDate); 

    const networkRepository = new NetworkRepository();
    const network = await networkRepository.getNetworkByCode(networkCode);

    const measurementsBySensor: { [key: string]: MeasurementDTO[] } = {};

    const result: MeasurementsDTO[] = [];

    for(const gateway of network.gateways) {
        for (const sensor of gateway.sensors) {
            if(!measurementsBySensor[sensor.macAddress] && (macArray ? macArray.includes(sensor.macAddress) : true)) {
                measurementsBySensor[sensor.macAddress] = [];
            }
        }
    }

    for (const measurement of measurements) {
    const mac = measurement.sensor.macAddress;
    if (!measurementsBySensor[mac]) {
        measurementsBySensor[mac] = [];
    }
    measurementsBySensor[mac].push(mapMeasurementDAOToDTO(measurement));
}

    for (const sensorMac in measurementsBySensor) {
        const measurementsArray = measurementsBySensor[sensorMac];
        const measurementDTO = retrieveOutliers(measurementsArray, sensorMac, startDate, endDate);
        result.push(measurementDTO);
    }

    return result;
    
}

export async function getStatisticsBySensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?:string): Promise<StatsDTO>{
    const measurementRepository = new MeasurementRepository();

    const networkRepository = new NetworkRepository();
    const network = await networkRepository.getNetworkByCode(networkCode);

    const gatewayRepository = new GatewayRepository();
    const gateways = await gatewayRepository.getGatewayByMac(networkCode, gatewayMac);

    const sensorRepository = new SensorRepository(); 
    const sensor = await sensorRepository.getSensorByMacAddress(sensorMac); 

    const measurements = await measurementRepository.getAllMeasurementsBySensor(sensor.macAddress, startDate, endDate);
    const measurementsArray = measurements.map(mapMeasurementDAOToDTO);
    
    const stats = createStats(measurementsArray, startDate, endDate);

    return stats;
}

export async function getStatisticsByNetwork(networkCode: string, macArray?: string[], startDate?: string, endDate?:string): Promise<MeasurementsDTO[]>{
    const measurementRepository = new MeasurementRepository();
    
    const networkRepository = new NetworkRepository();
    const network = await networkRepository.getNetworkByCode(networkCode);

    const measurements = await measurementRepository.getMeasurementByNetwork(networkCode, macArray, startDate, endDate);
    const measurementsBySensor: { [key: string]: MeasurementDTO[] } = {};

    const result: MeasurementsDTO[] = [];

    for(const gateway of network.gateways) {
        for (const sensor of gateway.sensors) {
            if(!measurementsBySensor[sensor.macAddress] && (macArray ? macArray.includes(sensor.macAddress) : true)) {
                measurementsBySensor[sensor.macAddress] = [];
            }
        }
    }

    for (const measurement of measurements) {
        if (!measurementsBySensor[measurement.sensor.macAddress]) {
            measurementsBySensor[measurement.sensor.macAddress] = [];
        }
        measurementsBySensor[measurement.sensor.macAddress].push(mapMeasurementDAOToDTO(measurement));
    }

    for (const sensorMac in measurementsBySensor) {
        const measurementsArray = measurementsBySensor[sensorMac];
        const measurementDTO = createStatsFromArray(sensorMac, measurementsArray, startDate, endDate);
        result.push(measurementDTO);
    }

    return result;
}