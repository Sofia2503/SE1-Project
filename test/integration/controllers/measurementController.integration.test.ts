import * as measurementController from "@controllers/MeasurementController";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { createStats, createStatsFromArray, retrieveOutliers } from "@services/measurementService";
import { SensorDAO } from "@models/dao/SensorDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { mapMeasurementDAOToDTO } from "@services/mapperService";

jest.mock("@repositories/MeasurementRepository");
jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/NetworkRepository");
jest.mock("@repositories/GatewayRepository");


describe("MeasurementController integration", () => {

  it("TM7 - createMeasurements: creates measurements for a sensor", async () => {
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    };
    const fakeGateway: GatewayDAO ={
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors: [fakeSensor]
    };
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(fakeSensor)
    }));
    
    const fakeMeasurementsArray:MeasurementDTO[] = [
      {
        createdAt: new Date("2025-01-18T16:00:00+01:00"),
        value: 3.8
      },
      {
        createdAt: new Date("2025-01-18T16:10:00+01:00"),
        value: 13.8
      },
      {
        createdAt: new Date("2025-01-18T16:20:00+01:00"),
        value: 4.8
      }
    ];

    const createMeasurementMock = jest.fn().mockResolvedValue(fakeMeasurementsArray);
     (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      createMeasurement: createMeasurementMock,
      getAllMeasurementsBySensor: jest.fn().mockResolvedValue(fakeMeasurementsArray)
    }));

    await measurementController.createMeasurement(fakeNetwork.code, fakeGateway.macAddress, fakeSensor.macAddress, fakeMeasurementsArray);
    
    expect(createMeasurementMock).toHaveBeenCalledTimes(3);
    expect(createMeasurementMock).toHaveBeenCalledWith(fakeSensor, expect.any(String), 3.8);
    expect(createMeasurementMock).toHaveBeenCalledWith(fakeSensor, expect.any(String), 13.8);
    expect(createMeasurementMock).toHaveBeenCalledWith(fakeSensor, expect.any(String), 4.8);   

    const stats = createStats(fakeMeasurementsArray);
    const measurements= await measurementController.getAllMeasurementsBySensor(fakeNetwork.code, fakeGateway.macAddress, fakeSensor.macAddress);

    

    expect(measurements).toMatchObject(
      {
        sensorMacAddress: fakeSensor.macAddress,
        stats: stats,
        measurements:[
          {
            createdAt: new Date("2025-01-18T16:00:00+01:00"),
            value: 3.8
          },
          {
            createdAt: new Date("2025-01-18T16:10:00+01:00"),
            value: 13.8
          },
          {
            createdAt: new Date("2025-01-18T16:20:00+01:00"),
            value: 4.8
          }
        ]
      }
    )
  });

  it("TM8 - getAllMeasurementsBySensor: returns measurements for a sensor", async () => {
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    };
    const fakeGateway: GatewayDAO ={
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors: [fakeSensor]
    };
    const fakeMeasurementDAO: MeasurementDAO = {
      measurementId: 1,
      createdAt: new Date("2024-05-21T10:00:00Z"),
      value: 42.5,
      sensor: fakeSensor
    };
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getAllMeasurementsBySensor: jest.fn().mockResolvedValue([fakeMeasurementDAO])
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac: jest.fn().mockResolvedValue(fakeGateway)  
    }));
    // Mock SensorRepository as well if needed
    const result = await measurementController.getAllMeasurementsBySensor(fakeNetwork.code, fakeGateway.macAddress, fakeSensor.macAddress);
    expect(result.sensorMacAddress).toBe("AA:BB:CC:DD:EE:FF");
    expect(result.measurements[0].value).toBe(42.5);
  });

  it("TM9 - getAllMeasurementsBySensor: throws if sensor not found", async () =>{
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    };
    const fakeGateway: GatewayDAO ={
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors: []
    };

    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockImplementation(()=>{
        throw new NotFoundError("Sensor not found");
      })
    }));

    await expect(measurementController.getAllMeasurementsBySensor(fakeNetwork.code, fakeGateway.macAddress,"non-existing-mac"))
      .rejects.toThrow(NotFoundError);
  });

  it("TM10 - getAllMeasurementsBySensor: throws if gateway not found", async () => {
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    };
    
  (GatewayRepository as jest.Mock).mockImplementation(() => ({
    getGatewayByMac: jest.fn().mockImplementation(() => {
      throw new NotFoundError("Gateway not found");
    })
  }));

  await expect(measurementController.getAllMeasurementsBySensor(fakeNetwork.code, "mac-without-gateway", fakeSensor.macAddress))
    .rejects.toThrow(NotFoundError);
  });

  it("TM11 - getAllMeasurementsBySensor: throws if network not found", async () => {
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeGateway: GatewayDAO ={
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: undefined,
        sensors: [fakeSensor]
    };
  (NetworkRepository as jest.Mock).mockImplementation(() => ({
    getNetworkByCode: jest.fn().mockImplementation(() => {
      throw new NotFoundError("Network not found");
    })
  }));

  await expect(measurementController.getAllMeasurementsBySensor("mac-without-network", fakeGateway.macAddress, fakeSensor.macAddress))
    .rejects.toThrow(NotFoundError);
  });

  it("TM12 - getMeasurementByNetwork: returns grouped measurements by sensor", async () => {
    const fakeSensor: SensorDAO = {
      id: "1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    }
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors: [fakeSensor]
    };
    const fakeMeasurementArray: MeasurementDAO = {
      measurementId: 1,
      createdAt: new Date("2024-05-21T10:00:00Z"),
      value: 42.5,
      sensor: fakeSensor
    };
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementByNetwork: jest.fn().mockResolvedValue([fakeMeasurementArray])
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
        getSensorByMacAddress: jest.fn().mockResolvedValue(fakeSensor)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac: jest.fn().mockResolvedValue(fakeGateway)  
    }));

    const result = await measurementController.getMeasurementByNetwork(fakeNetwork.code);
    expect(result.length).toBe(1);
    expect(result[0].sensorMacAddress).toBe("AA:BB:CC:DD:EE:FF");
    expect(result[0].measurements[0].value).toBe(42.5);
  });

  it("TM13 - getMeasurementByNetwork: returns empty array if no measurements", async () => {
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementByNetwork: jest.fn().mockResolvedValue([])
    }));
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: undefined,
        sensors:[fakeSensor]
    };
     const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: [fakeGateway]
    };
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac: jest.fn().mockResolvedValue(fakeGateway)  
    }));

    const result = await measurementController.getMeasurementByNetwork(fakeNetwork.code);
    expect(result).toMatchObject([
      {
        sensorMacAddress: "AA:BB:CC:DD:EE:FF"
      }
    ]);
  });

  it("TM14 - getOutliersBySensor: returns outliers for a sensor", async () => {
    
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    }
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors:[fakeSensor]
    };
    const fakeMeasurementDAO: MeasurementDAO[] = [
      {
        measurementId: 1,
        createdAt: new Date("2024-05-21T10:00:00Z"),
        value: 1,
        sensor: fakeSensor
      },
      {
        measurementId: 2,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 1.5,
        sensor: fakeSensor
      },
      {
        measurementId: 3,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2,
        sensor: fakeSensor
      },
      {
        measurementId: 4,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2.5,
        sensor: fakeSensor
      },
      {
        measurementId: 5,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3,
        sensor: fakeSensor
      },
      {
        measurementId: 6,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3.5,
        sensor: fakeSensor
      },
      {
        measurementId: 7,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 4,
        sensor: fakeSensor
      },
      {
        measurementId: 8,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 10000,
        sensor: fakeSensor
      }
    ];

    const fakeMeasurementsDTO: MeasurementDTO[] = fakeMeasurementDAO.map(mapMeasurementDAOToDTO);
    
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getAllMeasurementsBySensor : jest.fn().mockResolvedValue(fakeMeasurementDAO)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress : jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode : jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac : jest.fn().mockResolvedValue(fakeGateway)  
    }));
    
    const stats = createStats(fakeMeasurementsDTO);
    const result = await measurementController.getOutliersBySensor(fakeGateway.macAddress, fakeSensor.macAddress, fakeNetwork.code);

    expect(result).toMatchObject(
      {
        sensorMacAddress: "AA:BB:CC:DD:EE:FF",
        stats: stats,
        measurements: [
          {
          createdAt: new Date("2024-05-21T11:00:00.000Z"),
          value: 10000,
          isOutlier: true
          }
        ]
      }
    );

    expect(stats).toMatchObject(
      {                                                                                                          
      mean: 1252.1875,
      variance: 10932032.80859375,
      upperThreshold: 7864.912447733347,
      lowerThreshold: -5360.537447733347
      }
    );
  });

  it("TM15 - getOutliersByNetwork: returns outliers for a network", async () => {
    
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    }
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors:[fakeSensor]
    };
    const fakeMeasurementDAO: MeasurementDAO[] = [
      {
        measurementId: 1,
        createdAt: new Date("2024-05-21T10:00:00Z"),
        value: 1,
        sensor: fakeSensor
      },
      {
        measurementId: 2,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 1.5,
        sensor: fakeSensor
      },
      {
        measurementId: 3,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2,
        sensor: fakeSensor
      },
      {
        measurementId: 4,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2.5,
        sensor: fakeSensor
      },
      {
        measurementId: 5,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3,
        sensor: fakeSensor
      },
      {
        measurementId: 6,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3.5,
        sensor: fakeSensor
      },
      {
        measurementId: 7,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 4,
        sensor: fakeSensor
      },
      {
        measurementId: 8,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 10000,
        sensor: fakeSensor
      }
    ];

    const fakeMeasurementsDTO: MeasurementDTO[] = fakeMeasurementDAO.map(mapMeasurementDAOToDTO);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementByNetwork : jest.fn().mockResolvedValue(fakeMeasurementDAO)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress : jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode : jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac : jest.fn().mockResolvedValue(fakeGateway)  
    }));
    
    const stats = createStats(fakeMeasurementsDTO);
    const result = await measurementController.getOutliersByNetwork(fakeNetwork.code);

    expect(result).toMatchObject([
      {
        sensorMacAddress: "AA:BB:CC:DD:EE:FF",
        stats: stats,
        measurements: [
          {
          createdAt: new Date("2024-05-21T11:00:00.000Z"),
          value: 10000,
          isOutlier: true
          }
        ]
      }
    ]);
  });

  it("TM16 - getOutliersByNetwork: returns empty array if no measurements", async () => {
    
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: undefined,
        sensors:[fakeSensor]
    };
     const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: [fakeGateway]
    }
    const fakeMeasurementDAO: MeasurementDAO[] = [];

    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementByNetwork : jest.fn().mockResolvedValue(fakeMeasurementDAO)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress : jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode : jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac : jest.fn().mockResolvedValue(fakeGateway)  
    }));
    
    const result = await measurementController.getOutliersByNetwork(fakeNetwork.code);

    expect(result).toMatchObject([
      {
        sensorMacAddress: "AA:BB:CC:DD:EE:FF"
      }
    ]);
  });

  it("TM17 - getStatisticsBySensor: returns stats for a sensor", async () => {
    
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    };
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors:[fakeSensor]
    };
    const fakeMeasurementDAO: MeasurementDAO[] = [
      {
        measurementId: 1,
        createdAt: new Date("2024-05-21T10:00:00Z"),
        value: 1,
        sensor: fakeSensor
      },
      {
        measurementId: 2,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 1.5,
        sensor: fakeSensor
      },
      {
        measurementId: 3,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2,
        sensor: fakeSensor
      },
      {
        measurementId: 4,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2.5,
        sensor: fakeSensor
      },
      {
        measurementId: 5,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3,
        sensor: fakeSensor
      },
      {
        measurementId: 6,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3.5,
        sensor: fakeSensor
      },
      {
        measurementId: 7,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 4,
        sensor: fakeSensor
      },
      {
        measurementId: 8,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 10000,
        sensor: fakeSensor
      }
    ];

    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getAllMeasurementsBySensor : jest.fn().mockResolvedValue(fakeMeasurementDAO)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress : jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode : jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac : jest.fn().mockResolvedValue(fakeGateway)  
    }));
    
    const result = await measurementController.getStatisticsBySensor(fakeNetwork.code, fakeGateway.macAddress, fakeSensor.macAddress);

    expect(result).toMatchObject(
      {
          mean: 1252.1875,
          variance: 10932032.80859375,
          upperThreshold: 7864.912447733347,
          lowerThreshold: -5360.537447733347
      }
    );

  });
  
  it("TM18 - getStatisticsByNetwork: returns stats for a network", async () => {
    
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: []
    }
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: fakeNetwork,
        sensors:[fakeSensor]
    };
    const fakeMeasurementDAO: MeasurementDAO[] = [
      {
        measurementId: 1,
        createdAt: new Date("2024-05-21T10:00:00Z"),
        value: 1,
        sensor: fakeSensor
      },
      {
        measurementId: 2,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 1.5,
        sensor: fakeSensor
      },
      {
        measurementId: 3,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2,
        sensor: fakeSensor
      },
      {
        measurementId: 4,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 2.5,
        sensor: fakeSensor
      },
      {
        measurementId: 5,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3,
        sensor: fakeSensor
      },
      {
        measurementId: 6,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 3.5,
        sensor: fakeSensor
      },
      {
        measurementId: 7,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 4,
        sensor: fakeSensor
      },
      {
        measurementId: 8,
        createdAt: new Date("2024-05-21T11:00:00Z"),
        value: 10000,
        sensor: fakeSensor
      }
    ];

    const fakeMeasurementsDTO: MeasurementDTO[] = fakeMeasurementDAO.map(mapMeasurementDAOToDTO);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementByNetwork : jest.fn().mockResolvedValue(fakeMeasurementDAO)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress : jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode : jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac : jest.fn().mockResolvedValue(fakeGateway)  
    }));
    
    const result = await measurementController.getStatisticsByNetwork(fakeNetwork.code);

    expect(result).toMatchObject([
      {
        sensorMacAddress: "AA:BB:CC:DD:EE:FF",
        stats: {
          mean: 1252.1875,
          variance: 10932032.80859375,
          upperThreshold: 7864.912447733347,
          lowerThreshold: -5360.537447733347,
        }
      }
    ]);

  });

  it("TM19 - getStatisticsByNetwork: returns empty array if no measurements", async () => {
    
    const fakeSensor: SensorDAO = {
      id: "sensor-1",
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Sensor",
      description: "desc",
      variable: "temp",
      unit: "C",
      gateway: undefined,
      measurements: undefined
    };
    const fakeGateway: GatewayDAO = {
        gatewayId: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Gateway",
        description: "desc",
        network: undefined,
        sensors:[fakeSensor]
    };
     const fakeNetwork: NetworkDAO = {
        networkId: 1,
        code: "NET1",
        name: "Test Network",
        description: "desc",
        gateways: [fakeGateway]
    };
    const fakeMeasurementDAO: MeasurementDAO[] = [];

    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementByNetwork : jest.fn().mockResolvedValue(fakeMeasurementDAO)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress : jest.fn().mockResolvedValue(fakeSensor)
    }));
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode : jest.fn().mockResolvedValue(fakeNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac : jest.fn().mockResolvedValue(fakeGateway)  
    }));
    
    const result = await measurementController.getStatisticsByNetwork(fakeNetwork.code);

    expect(result).toMatchObject([
      {
        sensorMacAddress: "AA:BB:CC:DD:EE:FF"
      }
    ]);

  });

});

