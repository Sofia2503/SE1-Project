import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import AppError from "@models/errors/AppError";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { SensorDAO } from "@models/dao/SensorDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(SensorDAO).clear();
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("SensorRepository", () => {
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();

  describe("createSensor", () => {
    it("TS01 - creazione sensore in un dato gateway valido", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network 1",
        "Description"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway 1",
        "Description",
        network.code
      );

      const sensor = await sensorRepo.createSensor(
        "SENSOR-01",
        gateway.macAddress,
        "Sensor 1",
        "Description",
        "temperature",
        "°C"
      );

      expect(sensor).toMatchObject({
        macAddress: "SENSOR-01",
        name: "Sensor 1",
        description: "Description",
        variable: "temperature",
        unit: "°C",
      });

      expect(sensor.gateway.macAddress).toBe("GW-01");
    });

    it("TS02 - ConflictError se i sensori hanno lo stesso MAC address", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network 1",
        "Description"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway 1",
        "Description",
        network.code
      );

      await sensorRepo.createSensor(
        "SENSOR-01",
        gateway.macAddress,
        "Sensor 1",
        "Description",
        "temperature",
        "°C"
      );

      await expect(
        sensorRepo.createSensor(
          "SENSOR-01",
          gateway.macAddress,
          "Sensor 2",
          "Description",
          "humidity",
          "%"
        )
      ).rejects.toThrow(ConflictError);
    });

    it("TS03 - should throw NotFoundError if gateway does not exist", async () => {
      await expect(
        sensorRepo.createSensor(
          "SENSOR-01",
          "NON-EXISTENT-GW",
          "Sensor 1",
          "Description",
          "temperature",
          "°C"
        )
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("getAllSensors", () => {
    it("TS04 - recupero di tutti i sensori per un dato gateway e network", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network 1",
        "Description"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway 1",
        "Description",
        network.code
      );

      const sensor1 = await sensorRepo.createSensor(
        "SENSOR-01",
        gateway.macAddress,
        "Sensor 1",
        "Description",
        "temperature",
        "°C"
      );

      const sensor2 = await sensorRepo.createSensor(
        "SENSOR-02",
        gateway.macAddress,
        "Sensor 2",
        "Description",
        "humidity",
        "%"
      );

      const sensors = await sensorRepo.getAllSensors(
        gateway.macAddress,
        network.code
      );

      expect(sensors).toHaveLength(2);
      const macAddresses = sensors.map((s) => s.macAddress);
      expect(macAddresses).toEqual(
        expect.arrayContaining(["SENSOR-01", "SENSOR-02"])
      );
    });

    it("TS05 - restituzione array vuoto se non vengono trovati sensori", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network 1",
        "Description"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway 1",
        "Description",
        network.code
      );

      const sensors = await sensorRepo.getAllSensors(
        gateway.macAddress,
        network.code
      );

      expect(sensors).toEqual([]);
    });
  });

  describe("getSensorByMacAddress", () => {
    it("TS06 - recupero sensore tramite MAC address", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network 1",
        "Description"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway 1",
        "Description",
        network.code
      );

      const sensor = await sensorRepo.createSensor(
        "SENSOR-01",
        gateway.macAddress,
        "Sensor 1",
        "Description",
        "temperature",
        "°C"
      );

      const foundSensor = await sensorRepo.getSensorByMacAddress("SENSOR-01");

      expect(foundSensor.macAddress).toBe("SENSOR-01");
    });

    it("TS07 - should throw NotFoundError if sensor does not exist", async () => {
      await expect(
        sensorRepo.getSensorByMacAddress("NON-EXISTENT-SENSOR")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("updateSensor", () => {
    it("TS08 - aggiornare i dati del sensore", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network 1",
        "Description"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway 1",
        "Description",
        network.code
      );

      await sensorRepo.createSensor(
        "SENSOR-01",
        gateway.macAddress,
        "Sensor 1",
        "Description",
        "temperature",
        "°C"
      );

      const updatedSensor = await sensorRepo.updateSensor("SENSOR-01", {
        name: "Updated Sensor",
        description: "Updated Description",
      });

      expect(updatedSensor.name).toBe("Updated Sensor");
      expect(updatedSensor.description).toBe("Updated Description");
    });

    it("TS09 - should throw NotFoundError if sensor does not exist", async () => {
      await expect(
        sensorRepo.updateSensor("NON-EXISTENT-SENSOR", {
          name: "Updated Sensor",
        })
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("deleteSensor", () => {
    it("TS10 - eliminazione sensore attraverso il suo MAC address", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network 1",
        "Description"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway 1",
        "Description",
        network.code
      );

      await sensorRepo.createSensor(
        "SENSOR-01",
        gateway.macAddress,
        "Sensor 1",
        "Description",
        "temperature",
        "°C"
      );

      await sensorRepo.deleteSensor(
        "SENSOR-01",
        gateway.macAddress,
        network.code
      );

      await expect(
        sensorRepo.getSensorByMacAddress("SENSOR-01")
      ).rejects.toThrow(NotFoundError);
    });

    it("TS10 - unexpected error dalla findOneOrFail", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net", "Desc");
      const gatewayRepo = TestDataSource.getRepository(GatewayDAO);

      await gatewayRepo.save({
        macAddress: "GW-01",
        name: "Gateway",
        description: "Desc",
        network,
      });

      const original = gatewayRepo.findOneOrFail;
      gatewayRepo.findOneOrFail = () => {
        throw new Error("Unexpected DB error");
      };

      await expect(
        sensorRepo.createSensor(
          "SENS-01",
          "GW-01",
          "name",
          "desc",
          "var",
          "unit"
        )
      ).rejects.toThrow("Unexpected DB error");

      gatewayRepo.findOneOrFail = original;
    });

    it("TS11 - AppError 409 se il nuovo macAddress è già in uso", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net", "Desc");
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "GW",
        "Desc",
        network.code
      );

      await sensorRepo.createSensor(
        "SENS-OLD",
        gateway.macAddress,
        "Old",
        "",
        "",
        ""
      );
      await sensorRepo.createSensor(
        "SENS-NEW",
        gateway.macAddress,
        "New",
        "",
        "",
        ""
      );

      await expect(
        sensorRepo.updateSensor("SENS-OLD", { macAddress: "SENS-NEW" })
      ).rejects.toThrow(AppError);
    });

    it("TS12 - ConflictError se MAC è già usato da un gateway", async () => {
      const network = await networkRepo.createNetwork("NET", "Network", "Desc");
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "GW",
        "Desc",
        network.code
      );

      await expect(
        sensorRepo.createSensor("GW-01", "GW-01", "S", "", "", "")
      ).rejects.toThrow(ConflictError);
    });

    it("TS13 - ConflictError se MAC è usato da una network", async () => {
      await networkRepo.createNetwork("NET-01", "Network", "Desc");

      await expect(
        sensorRepo.createSensor("NET-01", "GW-01", "S", "", "", "")
      ).rejects.toThrow(ConflictError);
    });

    it("TS14 - ConflictError quando si aggiorna il MAC è già usato da un gateway", async () => {
      const network = await networkRepo.createNetwork("NET", "Net", "Desc");
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "GW",
        "Desc",
        network.code
      );
      await sensorRepo.createSensor("S-01", "GW-01", "Sensor", "", "", "");

      await expect(
        sensorRepo.updateSensor("S-01", { macAddress: "GW-01" })
      ).rejects.toThrow(ConflictError);
    });

    it("TS15 - ConflictError quando si aggiorna il MAC ma è già usato da una network", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net", "Desc");
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "GW",
        "Desc",
        network.code
      );
      await sensorRepo.createSensor("S-01", "GW-01", "Sensor", "", "", "");

      await expect(
        sensorRepo.updateSensor("S-01", { macAddress: "NET-01" })
      ).rejects.toThrow(ConflictError);
    });

    it("TS16 - NotFoundError se non esiste il sensore", async () => {
      const network = await networkRepo.createNetwork(
        "NET-01",
        "Network",
        "Desc"
      );
      const gateway = await gatewayRepo.createGateway(
        "GW-01",
        "Gateway",
        "Desc",
        network.code
      );

      await expect(
        sensorRepo.deleteSensor(
          "NON-EXISTENT-SENSOR",
          gateway.macAddress,
          network.code
        )
      ).rejects.toThrow(NotFoundError);
    });
  });
});
