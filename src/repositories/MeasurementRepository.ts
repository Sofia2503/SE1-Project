import { AppDataSource } from "@database"; 
import { Between, Repository, In } from "typeorm";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { SensorDAO } from "@models/dao/SensorDAO"; 

export class MeasurementRepository {
    private repo: Repository<MeasurementDAO>; 

    constructor() {
        this.repo = AppDataSource.getRepository(MeasurementDAO); 
    }

    async getAllMeasurements() : Promise<MeasurementDAO[]> {
        return this.repo.find();
    }

    async createMeasurement(sensorDAO: SensorDAO, createdAt: string, value: number) : Promise<MeasurementDAO> {
        const date = new Date(createdAt); 
       
        return this.repo.save({
            createdAt: date,
            value: value,
            sensor: sensorDAO
        }); 
    }

    async getAllMeasurementsBySensor(sensorMAc: string, startDate?: string, endDate?: string): Promise<MeasurementDAO[]> {
        const whereClause: any = {
            sensor: {macAddress: sensorMAc} 
        };

        if (startDate || endDate) {
            const start= startDate ? new Date(startDate) : new Date(0); 
            const end = endDate ? new Date(endDate) : new Date(); 
            whereClause.createdAt = Between(start, end); 
           
        }
        return this.repo.find({
            where: whereClause,
            relations: ["sensor"] 
        });
    }

    async getMeasurementByNetwork(networkCode: string, macArray?: string[], startDate?: string, endDate?: string) : Promise<MeasurementDAO[]> {
        const whereClause: any = {
            sensor: { gateway: { network: { code: networkCode }, }, }, 
        };
        
        if (macArray && macArray.length > 0) {
            whereClause.sensor.macAddress = In(macArray);
        }

        if (startDate || endDate) {
            const start= startDate ? new Date(startDate) : new Date(0); 
            const end = endDate ? new Date(endDate) : new Date(); 
            whereClause.createdAt = Between(start, end); 
        }
        
        return await this.repo.find({
            where: whereClause,
            relations: ["sensor"] 

        });

    }

}