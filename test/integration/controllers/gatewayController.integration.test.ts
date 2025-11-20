import * as gatewayController from "@controllers/gatewayController";
import { initializeTestDataSource, closeTestDataSource, TestDataSource } from "@test/setup/test-datasource";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { mapGatewayDAOToDTO, createGatewayDTO } from "@services/mapperService";
import { SensorRepository } from "@repositories/SensorRepository";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository("NetworkDAO").clear();
  await TestDataSource.getRepository("SensorDAO").clear();
});

describe("GatewayController full-stack integration", () => {
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();

  describe("createGateway", () => {
    it("TG24 - inserisce un gateway in una rete valida e poi lo recupera", async () => { 
      const net = await networkRepo.createNetwork("NET-C1", "Net C1", "desc");
      await gatewayController.createGateway(
        { macAddress: "MAC-C1", name: "GW C1", description: "D1" },
        net.code
      );

      const all = await gatewayController.getAllGateways(net.code);
      
      expect(all).toHaveLength(1);
      expect(all[0]).toMatchObject({
        macAddress: "MAC-C1",
        name: "GW C1",
        description: "D1",
      });
    });

    it("TG25 - creazione gateway con name e description opzionali", async () => {
      const net = await networkRepo.createNetwork("NET-C1", "Net C1", "desc");
      await gatewayController.createGateway(
        { macAddress: "MAC-C1", name: undefined, description: undefined },
        net.code
      );

      const all = await gatewayController.getAllGateways(net.code);
      
      expect(all).toHaveLength(1);
      expect(all[0]).toMatchObject({ macAddress: "MAC-C1" });
    });

    it("TG26 - genera NotFoundError se la rete non esiste", async () => {
      await expect(
        gatewayController.createGateway(
          { macAddress: "MAC-X", name: "X", description: "X" },
          "NET-XXX"
        )
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TG27 - genera ConflictError se MAC già esiste", async () => {
      const net = await networkRepo.createNetwork("NET-C2", "Net C2", "d");
      await gatewayController.createGateway(
        { macAddress: "MAC-01", name: "A", description: "a" },
        net.code
      );

      await expect(
        gatewayController.createGateway(
          { macAddress: "MAC-01", name: "B", description: "b" },
          net.code
        )
      ).rejects.toBeInstanceOf(ConflictError);
    });

    it("TG28 - genera ConflictError se MAC già esiste per un sensore", async () => {
      const net = await networkRepo.createNetwork("NET-C2", "Net C2", "d");
      await gatewayController.createGateway(
        { macAddress: "MAC-01", name: "A", description: "a" },
        net.code
      );

      await sensorRepo.createSensor("00", "MAC-01", "S1", "S1D", "temp", "C");

      await expect(
        gatewayController.createGateway(
          { macAddress: "00", name: "B", description: "b" },
          net.code
        )
      ).rejects.toBeInstanceOf(ConflictError);
    });
  });

  describe("getAllGateways", () => {
    it("TG29 - restituisce array vuoto se non ci sono gateway", async () => {
      const net = await networkRepo.createNetwork("NET-G1", "Net G1", "d");
      const all = await gatewayController.getAllGateways(net.code);
      expect(all).toEqual([]);
    });

    it("TG30 - restituisce tutti i gateways per rete valida", async () => {
      const net = await networkRepo.createNetwork("NET-G1", "Net G1", "d");
      await gatewayController.createGateway(
        { macAddress: "MAC-C1", name: "GW C1", description: "D1" },
        net.code
      );
      await gatewayController.createGateway(
        { macAddress: "MAC-C2", name: "GW C2", description: "D2" },
        net.code
      );

      const all = await gatewayController.getAllGateways(net.code);
      expect(all).toHaveLength(2);
      expect(all[0]).toMatchObject({ macAddress: "MAC-C1", name: "GW C1", description: "D1" });
    });

    it("TG31 - genera NotFoundError per rete inesistente", async () => {
      await expect(
        gatewayController.getAllGateways("NET-NO")
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("getGatewayByMac", () => {
    it("TG32 - ritorna il DTO corretto se esiste", async () => {
      const net = await networkRepo.createNetwork("NET-G2", "Net G2", "d");
      await gatewayRepo.createGateway("MAC-10", "N", "D", net.code);

      const dto = await gatewayController.getGatewayByMac(net.code, "MAC-10");
      expect(dto).toMatchObject({ macAddress: "MAC-10", name: "N", description: "D" });
    });

    it("TG33 - genera NotFoundError se gateway non esiste", async () => {
      const net = await networkRepo.createNetwork("NET-G3", "Net G3", "d");
      await expect(
        gatewayController.getGatewayByMac(net.code, "NOPE")
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TG34 - genera NotFoundError se rete non esiste", async () => {
      await expect(
        gatewayController.getGatewayByMac("NET-XXX", "MAC-01")
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("updateGateway", () => {
    it("TG35 - aggiorna MAC, name e description", async () => {
      const net = await networkRepo.createNetwork("NET-U1", "Net U1", "d");
      await gatewayRepo.createGateway("OLD", "OldN", "OldD", net.code);

      const updated = await gatewayController.updateGateway(net.code, "OLD", {
        macAddress: "NEW",
        name: "NewN",
        description: "NewD",
      });

      expect(updated).toMatchObject({ macAddress: "NEW", name: "NewN", description: "NewD" });
    });

    it("TG36 - aggiorna solo name e description se MAC in ingresso == MAC in output", async () => {
      const net = await networkRepo.createNetwork("NET-U2", "Net U2", "d");
      await gatewayRepo.createGateway("AAA", "A", "a", net.code);

      const updated = await gatewayController.updateGateway(net.code, "AAA", {
        macAddress: "AAA",
        name: "B",
        description: "b",
      });

      expect(updated.macAddress).toBe("AAA");
      expect(updated.name).toBe("B");
      expect(updated.description).toBe("b");
    });

    it("TG37 - aggiorna solo nome e descrizione (MAC undefined)", async () => {
      const net = await networkRepo.createNetwork("NET-U2", "Net U2", "d");
      await gatewayRepo.createGateway("AAA", "A", "a", net.code);

      const updated = await gatewayController.updateGateway(net.code, "AAA", {
        macAddress: undefined,
        name: "B",
        description: "b",
      });
      expect(updated.macAddress).toBe("AAA");
      expect(updated.name).toBe("B");
      expect(updated.description).toBe("b");
    });

    it("TG38 - genera ConflictError se il nuovo MAC è già usato", async () => {
      const net = await networkRepo.createNetwork("NET-U3", "Net U3", "d");
      await gatewayRepo.createGateway("A1", "A", "a", net.code);
      await gatewayRepo.createGateway("A2", "B", "b", net.code);

      await expect(
        gatewayController.updateGateway(net.code, "A1", {
          macAddress: "A2",
          name: "X",
          description: "x",
        })
      ).rejects.toBeInstanceOf(ConflictError);
    });

    it("TG39 - genera ConflictError se il nuovo MAC è già usato da un sensore", async () => {
      const net = await networkRepo.createNetwork("NET-U3", "Net U3", "d");
      await gatewayRepo.createGateway("A1", "A", "a", net.code);
      await gatewayRepo.createGateway("A2", "B", "b", net.code);
      await sensorRepo.createSensor("00", "A2", "S1", "S1D", "temp", "C");

      await expect(
        gatewayController.updateGateway(net.code, "A1", {
          macAddress: "00",
          name: "X",
          description: "x",
        })
      ).rejects.toBeInstanceOf(ConflictError);
    });

    it("TG40 - genera NotFoundError se il gateway non esiste", async () => {
      const net = await networkRepo.createNetwork("NET-U4", "Net U4", "d");
      await expect(
        gatewayController.updateGateway(net.code, "NOEX", {
          macAddress: "X",
          name: "Y",
          description: "Z",
        })
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TG41 - genera NotFoundError se la rete non esiste", async () => {
      await expect(
        gatewayController.updateGateway("NET-XXX", "ANY", {
          macAddress: "X",
          name: "Y",
          description: "Z",
        })
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("deleteGateway", () => {
    it("TG42 - cancella correttamente e poi non lo ritrova", async () => {
      const net = await networkRepo.createNetwork("NET-D1", "Net D1", "d");
      await gatewayRepo.createGateway("DEL", "D", "d", net.code);

      await gatewayController.deleteGateway(net.code, "DEL");
      await expect(
        gatewayController.getGatewayByMac(net.code, "DEL")
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TG43 - genera NotFoundError se gateway non esiste", async () => {
      const net = await networkRepo.createNetwork("NET-D2", "Net D2", "d");
      await expect(
        gatewayController.deleteGateway(net.code, "XXX")
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TG44 - genera NotFoundError se rete non esiste", async () => {
      await expect(
        gatewayController.deleteGateway("NET-YYY", "ANY")
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("Integrazione mapper-service per Gateway", () => {
    it("TG45 - mapGatewayDAOToDTO elimina la proprietà network e mappa i sensori", () => {
      const fakeSensorDAO = {
        sensorId: 123,
        macAddress: "S-MAC",
        name: "Sensore 1",
        description: "Desc sensore",
        variable: "temperatura",
        unit: "°C",
      } as any;

      const fakeGatewayDAO: GatewayDAO = {
        gatewayId: 42,
        macAddress: "G-MAC",
        name: "Gateway X",
        description: "Descrizione gateway",
        sensors: [fakeSensorDAO],
        network: { code: "NET-XX", name: "Rete XX" } as any,
      } as any;

      const dto = mapGatewayDAOToDTO(fakeGatewayDAO);

      expect(dto).toEqual({
        macAddress: "G-MAC",
        name: "Gateway X",
        description: "Descrizione gateway",
        sensors: [
          {
            macAddress: "S-MAC",
            name: "Sensore 1",
            description: "Desc sensore",
            variable: "temperatura",
            unit: "°C",
          },
        ],
      });

      expect((dto as any).network).toBeUndefined();
    });

    it("TG46 - createGatewayDTO rimuove undefined e array vuoti", () => {
      const dto = createGatewayDTO("ONLY-MAC", undefined, undefined, []);
      expect(dto).toEqual({ macAddress: "ONLY-MAC" });
      expect((dto as any).sensors).toBeUndefined();
    });
  });
});
