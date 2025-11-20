import { MeasurementRepository } from "@repositories/MeasurementRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { SensorDAO } from "@models/dao/SensorDAO";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { Network } from "inspector/promises";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";

    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    let sensor = new SensorDAO();
    let sensor2 = new SensorDAO();
    let gateway = new GatewayDAO();
    let network = new NetworkDAO();

    beforeAll(async () => {
    await initializeTestDataSource();
    
    });

    afterAll(async () => {
    await closeTestDataSource();
    });

    beforeEach(async () => {
        await TestDataSource.getRepository(MeasurementDAO).clear();
        await TestDataSource.getRepository(SensorDAO).clear();
        await TestDataSource.getRepository(GatewayDAO).clear();
        await TestDataSource.getRepository(NetworkDAO).clear();

        network = await networkRepo.createNetwork("network1", "Test Network");
        gateway = await gatewayRepo.createGateway(
            "gateway1",
            "Test Gateway",
            "Test Gateway Description",
            network.code
        );
        sensor = await sensorRepo.createSensor(
            "1",
            gateway.macAddress,
            "Test Sensor",
            "Test Sensor Description",
            "temperature",
            "Celsius"
        );
        sensor2 = await sensorRepo.createSensor(
            "2",
            gateway.macAddress,
            "Test Sensor 2",
            "Test Sensor 2 Description",
            "humidity",
            "Percentage"
        );
    }
    );

describe("MeasurementsRepository: SQLite in-memory",  () => {    
    const repo = new MeasurementRepository();

    it("TM1 - create measurement", async () => {
        
        const measurement = await repo.createMeasurement(
            sensor,
            "2023-10-01T12:00:00+01:00",
            25.5
        );

        expect(measurement).toMatchObject({
            createdAt: new Date("2023-10-01T12:00:00+01:00"),
            value: 25.5
        });

        const found = await repo.getAllMeasurementsBySensor("1");
        expect(found).toHaveLength(1);
        expect(found).toMatchObject([
            {
                createdAt: new Date("2023-10-01T12:00:00+01:00"),
                value: 25.5
            }
        ]);
    });

    it("TM2 - get measurements by sensor", async () => {

        const measurement=[
            await repo.createMeasurement(sensor, "2023-10-01T12:00:00+01:00", 25.5),
            await repo.createMeasurement(sensor, "2023-10-02T12:30:00+01:00", 26.0)
        ]
        const measurements = await repo.getAllMeasurementsBySensor(sensor.macAddress);

        expect(measurements).toHaveLength(2);
        expect([measurements[0].createdAt, measurements[0].value]).toEqual([measurements[0].createdAt, measurement[0].value]);
        expect([measurements[1].createdAt, measurements[1].value]).toEqual([measurements[1].createdAt, measurement[1].value]);
        
    }
    );

    it("TM3 - get measurements by sensor with date range", async () => {
        const measurement =[ 
            await repo.createMeasurement(sensor, "2023-10-01T12:00:00+01:00", 25.5),
            await repo.createMeasurement(sensor, "2023-10-02T12:30:00+01:00", 26.0),
            await repo.createMeasurement(sensor, "2023-10-03T14:00:00+01:00", 27.0)
        ]
        let measurements = await repo.getAllMeasurementsBySensor(sensor.macAddress, "2023-10-01T11:00:00+01:00", "2023-10-02T13:00:00+01:00");

        expect(measurements).toHaveLength(2);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[0].createdAt, measurement[0].value]);
        expect([measurements[1].createdAt, measurements[1].value]).toMatchObject([measurement[1].createdAt, measurement[1].value]);

        measurements = await repo.getAllMeasurementsBySensor(sensor.macAddress, undefined, "2023-10-02T13:00:00+01:00");
        expect(measurements).toHaveLength(2);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[0].createdAt, measurement[0].value]);
        expect([measurements[1].createdAt, measurements[1].value]).toMatchObject([measurement[1].createdAt, measurement[1].value]);

        measurements = await repo.getAllMeasurementsBySensor(sensor.macAddress, "2023-10-02T13:00:00+01:00", undefined);
        expect(measurements).toHaveLength(1);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[2].createdAt, measurement[2].value]);
    });

    it("TM4 - get measurements by network", async () => {
        const measurement1 = await repo.createMeasurement(sensor, "2023-10-01T12:00:00+01:00", 25.5);
        const measurement2 = await repo.createMeasurement(sensor, "2023-10-02T12:30:00+01:00", 26.0);

        const measurements = await repo.getMeasurementByNetwork(network.code);

        expect(measurements).toHaveLength(2);
        expect(measurements[0].sensor.macAddress).toBe(sensor.macAddress);
        expect(measurements[1].sensor.macAddress).toBe(sensor.macAddress);
    });

    it("TM5 - get measurements by network with date range and sensor MACs", async () => {
    
        const measurement = [
            await repo.createMeasurement(sensor, "2023-10-01T12:00:00+01:00", 25.5),
            await repo.createMeasurement(sensor, "2023-10-02T12:30:00+01:00", 26.0),
            await repo.createMeasurement(sensor2, "2023-10-03T14:00:00+01:00", 27.0)
        ]

        let measurements = await repo.getMeasurementByNetwork(network.code, [sensor.macAddress, sensor2.macAddress]);
        expect(measurements).toHaveLength(3);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[0].createdAt, measurement[0].value]);
        expect([measurements[1].createdAt, measurements[1].value]).toMatchObject([measurement[1].createdAt, measurement[1].value]);
        expect([measurements[2].createdAt, measurements[2].value]).toMatchObject([measurement[2].createdAt, measurement[2].value]);

        measurements = await repo.getMeasurementByNetwork(network.code, [sensor.macAddress, sensor2.macAddress], "2023-10-01T00:00:00+01:00", "2023-10-02T13:00:00+01:00");
        expect(measurements).toHaveLength(2);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[0].createdAt, measurement[0].value]);
        expect([measurements[1].createdAt, measurements[1].value]).toMatchObject([measurement[1].createdAt, measurement[1].value]);

        measurements = await repo.getMeasurementByNetwork(network.code, [sensor.macAddress, sensor2.macAddress], undefined, "2023-10-03T13:00:00+01:00");
        expect(measurements).toHaveLength(2);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[0].createdAt, measurement[0].value]); 
        expect([measurements[1].createdAt, measurements[1].value]).toMatchObject([measurement[1].createdAt, measurement[1].value]);

        measurements = await repo.getMeasurementByNetwork(network.code, [sensor.macAddress, sensor2.macAddress], "2023-10-02T13:00:00+01:00", undefined);
        expect(measurements).toHaveLength(1);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[2].createdAt, measurement[2].value]);

        measurements = await repo.getMeasurementByNetwork(network.code, []);
        expect(measurements).toHaveLength(3);
    });

    it("TM6 - get all measurements", async () => {
        const measurement = [
            await repo.createMeasurement(sensor, "2023-10-01T12:00:00+01:00", 25.5),
            await repo.createMeasurement(sensor2, "2023-10-02T12:30:00+01:00", 26.0)
        ]
        const measurements = await repo.getAllMeasurements();

        expect(measurements).toHaveLength(2);
        expect([measurements[0].createdAt, measurements[0].value]).toMatchObject([measurement[0].createdAt, measurement[0].value]);
        expect([measurements[1].createdAt, measurements[1].value]).toMatchObject([measurement[1].createdAt, measurement[1].value]);
    });

});

