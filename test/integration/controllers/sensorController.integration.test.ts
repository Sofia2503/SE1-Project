import * as sensorController from "@controllers/sensorController";
import { SensorRepository } from "@repositories/SensorRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { AppError } from "@models/errors/AppError";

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

describe("SensorController integration (real DB)", () => {
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();

  describe("createSensor", () => {
    it("TS17 - crea un sensore in gateway esistente", async () => {
      const net = await networkRepo.createNetwork("NET-01", "Net", "desc");
      const gw = await gatewayRepo.createGateway(
        "GW-01",
        "GW",
        "desc",
        net.code
      );

      await sensorController.createSensor(net.code, gw.macAddress, {
        macAddress: "SENS-01",
        name: "S1",
        description: "Sensore test",
        variable: "temp",
        unit: "°C",
      });

      const all = await sensorController.getAllSensors(net.code, gw.macAddress);
      expect(all).toHaveLength(1);
      expect(all[0].macAddress).toBe("SENS-01");
    });

    it("TS18 - fallisce se gateway non esiste", async () => {
      await expect(
        sensorController.createSensor("NET-X", "GW-X", {
          macAddress: "FAIL",
          name: "N",
          description: "",
          variable: "",
          unit: "",
        })
      ).rejects.toThrow();
    });
  });

  describe("getSensor", () => {
    it("TS19 - restituisce un sensore esistente", async () => {
      const net = await networkRepo.createNetwork("NET-02", "N", "D");
      const gw = await gatewayRepo.createGateway("GW-02", "N", "D", net.code);
      await sensorController.createSensor(net.code, gw.macAddress, {
        macAddress: "SENS-02",
        name: "S",
        description: "D",
        variable: "V",
        unit: "U",
      });

      const found = await sensorController.getSensor(
        net.code,
        gw.macAddress,
        "SENS-02"
      );
      expect(found.macAddress).toBe("SENS-02");
    });

    it("TS20 - fallisce se il sensore non esiste", async () => {
      const net = await networkRepo.createNetwork("NET-03", "N", "D");
      const gw = await gatewayRepo.createGateway("GW-03", "N", "D", net.code);
      await expect(
        sensorController.getSensor(net.code, gw.macAddress, "NON-EXIST")
      ).rejects.toThrow();
    });
  });

  describe("updateSensor", () => {
    it("TS21 - aggiorna un sensore esistente", async () => {
      const net = await networkRepo.createNetwork("NET-04", "N", "D");
      const gw = await gatewayRepo.createGateway("GW-04", "N", "D", net.code);
      await sensorController.createSensor(net.code, gw.macAddress, {
        macAddress: "SENS-04",
        name: "Old",
        description: "Old Desc",
        variable: "OldVar",
        unit: "OldU",
      });

      await sensorController.updateSensor(net.code, gw.macAddress, "SENS-04", {
        macAddress: "SENS-04",
        name: "New",
        description: "New Desc",
        variable: "NewVar",
        unit: "NewU",
      });

      const updated = await sensorController.getSensor(
        net.code,
        gw.macAddress,
        "SENS-04"
      );
      expect(updated.name).toBe("New");
    });

    it("TS22 - fallisce se il sensore non esiste", async () => {
      await expect(
        sensorController.updateSensor("NET-X", "GW-X", "SENS-X", {
          macAddress: "X",
          name: "X",
          description: "X",
          variable: "X",
          unit: "X",
        })
      ).rejects.toThrow();
    });
  });

  describe("deleteSensor", () => {
    it("TS23 - cancella un sensore esistente", async () => {
      const net = await networkRepo.createNetwork("NET-05", "N", "D");
      const gw = await gatewayRepo.createGateway("GW-05", "N", "D", net.code);
      await sensorController.createSensor(net.code, gw.macAddress, {
        macAddress: "DEL-SENS",
        name: "ToDelete",
        description: "",
        variable: "",
        unit: "",
      });

      await sensorController.deleteSensor(net.code, gw.macAddress, "DEL-SENS");

      await expect(
        sensorController.getSensor(net.code, gw.macAddress, "DEL-SENS")
      ).rejects.toThrow();
    });

    it("TS24 - fallisce se il sensore non esiste", async () => {
      await expect(
        sensorController.deleteSensor("NET-X", "GW-X", "NOT-EXIST")
      ).rejects.toThrow();
    });
  });

  it("TS25 - fallisce se si crea un sensore con MAC già esistente", async () => {
    const net = await networkRepo.createNetwork("NET-10", "N", "D");
    const gw = await gatewayRepo.createGateway("GW-10", "N", "D", net.code);

    await sensorController.createSensor(net.code, gw.macAddress, {
      macAddress: "DUPLICATE-MAC",
      name: "S1",
      description: "",
      variable: "",
      unit: "",
    });

    await expect(
      sensorController.createSensor(net.code, gw.macAddress, {
        macAddress: "DUPLICATE-MAC",
        name: "S2",
        description: "",
        variable: "",
        unit: "",
      })
    ).rejects.toThrow();
  });

  it("TS26 - gestisce errore generico del repository (deleteSensor)", async () => {
    const net = await networkRepo.createNetwork("NET-Y", "Net", "Desc");
    const gw = await gatewayRepo.createGateway("GW-Y", "GW", "Desc", net.code);

    await sensorController.createSensor(net.code, gw.macAddress, {
      macAddress: "ERR-SENSOR",
      name: "To Fail",
      description: "",
      variable: "",
      unit: "",
    });

    const spy = jest.spyOn(SensorRepository.prototype, "deleteSensor");
    spy.mockImplementation(() => {
      throw new Error("DB exploded");
    });

    await expect(
      sensorController.deleteSensor(net.code, gw.macAddress, "ERR-SENSOR")
    ).rejects.toThrow();

    spy.mockRestore();
  });

  it("TS27 - fallisce se si cerca un sensore inesistente", async () => {
    const net = await networkRepo.createNetwork("NET-X", "Net", "Desc");
    const gw = await gatewayRepo.createGateway("GW-X", "GW", "Desc", net.code);

    await expect(
      sensorController.getSensor(net.code, gw.macAddress, "NON-EXISTENT-MAC")
    ).rejects.toThrow();
  });

  it("TS28 - ritorna [] se non ci sono sensori nel gateway", async () => {
    const net = await networkRepo.createNetwork("NET-EMPTY", "N", "D");
    const gw = await gatewayRepo.createGateway("GW-EMPTY", "G", "D", net.code);

    const result = await sensorController.getAllSensors(
      net.code,
      gw.macAddress
    );
    expect(result).toEqual([]);
  });

  it("TS29 - gestisce errore generico in getAllSensors", async () => {
    const spy = jest
      .spyOn(SensorRepository.prototype, "getAllSensors")
      .mockImplementation(() => {
        throw new Error("DB crash");
      });

    await expect(sensorController.getAllSensors("NET", "GW")).rejects.toThrow(
      "Error retrieving sensors"
    );

    spy.mockRestore();
  });

  it("TS30 - restituisce errore se gateway non esiste", async () => {
    await expect(
      sensorController.getSensor("NET", "GW", "SENS")
    ).rejects.toThrow("Gateway 'GW' not found in network 'NET'");
  });

  it("TS31 - restituisce errore se gateway non trovato", async () => {
    await expect(
      sensorController.getSensor("NET", "GW", "MISSING")
    ).rejects.toThrow("Gateway 'GW' not found in network 'NET'");
  });

  it("TS32 - errore se network non trovato (durante creazione)", async () => {
    await expect(
      sensorController.createSensor("NET", "GW", {
        macAddress: "SENSOR-X",
        name: "Fail",
        description: "",
        variable: "",
        unit: "",
      })
    ).rejects.toThrow("Network with code 'NET' not found");
  });

  it("TS33 - fallisce se si crea un sensore con MAC usato da un gateway", async () => {
    const net = await networkRepo.createNetwork("NET-GW", "N", "D");
    const gw = await gatewayRepo.createGateway("GW-USED", "G", "D", net.code);

    await expect(
      sensorController.createSensor(net.code, gw.macAddress, {
        macAddress: "GW-USED",
        name: "Sensor",
        description: "",
        variable: "",
        unit: "",
      })
    ).rejects.toThrow("already in use");
  });

  it("TS34 - fallisce se si crea un sensore con MAC usato da una network", async () => {
    await networkRepo.createNetwork("NET-USED", "Net", "Desc");
    const gw = await gatewayRepo.createGateway("GW-NET", "G", "D", "NET-USED");

    await expect(
      sensorController.createSensor("NET-USED", gw.macAddress, {
        macAddress: "NET-USED",
        name: "Sensor",
        description: "",
        variable: "",
        unit: "",
      })
    ).rejects.toThrow("already in use");
  });

  it("TS35 - fallisce se si aggiorna un sensore con MAC usato da un gateway", async () => {
    const net = await networkRepo.createNetwork("NET-UPD-GW", "N", "D");
    const gw = await gatewayRepo.createGateway("GW-EXIST", "G", "D", net.code);
    await sensorController.createSensor(net.code, gw.macAddress, {
      macAddress: "SENS-ORIG",
      name: "Original",
      description: "",
      variable: "",
      unit: "",
    });

    await expect(
      sensorController.updateSensor(net.code, gw.macAddress, "SENS-ORIG", {
        macAddress: "GW-EXIST",
      })
    ).rejects.toThrow("already in use");
  });

  it("TS36 - gestisce errore generico in deleteSensor (catch)", async () => {
    const spy = jest
      .spyOn(SensorRepository.prototype, "deleteSensor")
      .mockImplementation(() => {
        throw new Error("delete failed");
      });

    await expect(
      sensorController.deleteSensor("NET", "GW", "DELETEX")
    ).rejects.toThrow("Error deleting sensor");

    spy.mockRestore();
  });
});
