import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { SensorRepository } from "@repositories/SensorRepository";

describe("GatewayRepository", () => {
  let networkRepo: NetworkRepository;
  let gatewayRepo: GatewayRepository;
  let sensorRepo: SensorRepository;

  beforeAll(async () => {
    await initializeTestDataSource();
    networkRepo = new NetworkRepository();
    gatewayRepo = new GatewayRepository();
    sensorRepo = new SensorRepository();
  });

  afterAll(async () => {
    await closeTestDataSource();
  });

  beforeEach(async () => {
    await TestDataSource.getRepository(GatewayDAO).clear();
    await TestDataSource.getRepository(NetworkDAO).clear();
    await TestDataSource.getRepository(SensorDAO).clear();
  });

  describe("Creazione gateway con successo e fallimenti", () => {
    it("TG1 - gateway inserito in rete valida", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Description network 1");
      const gateway = await gatewayRepo.createGateway("MAC-01", "Gateway 1", "Description gateway 1", network.code);

      expect(gateway).toMatchObject({ macAddress: "MAC-01", name: "Gateway 1", description: "Description gateway 1" });
      expect(gateway.network.code).toBe("NET-01");

      const found = await gatewayRepo.getGatewayByMac("NET-01", "MAC-01");
      expect(found.macAddress).toBe("MAC-01");
    });

    it("TG2 - gateway inserito in rete non esistente -> NotFoundError", async () => {
      await expect(
        gatewayRepo.createGateway("MAC-01", "Gateway 1", "Description gateway 1", "NET-02")
      ).rejects.toThrow(NotFoundError);
    });

    it("TG3 - creazione gateway con name e description opzionali", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Description network 1");
      await gatewayRepo.createGateway("MAC-01", undefined, undefined, network.code);
      const found = await gatewayRepo.getGatewayByMac("NET-01", "MAC-01");
      expect(found.macAddress).toBe("MAC-01");
    });

    it("TG4 - Mac già esistente -> ConflictError", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Description network 1");
      await gatewayRepo.createGateway("MAC-01", undefined, undefined, network.code);
      await expect(
        gatewayRepo.createGateway("MAC-01", undefined, undefined, network.code)
      ).rejects.toThrow(ConflictError);
    });

    it("TG5 - Mac già esistente per un sensore -> ConflictError", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Description network 1");
      await gatewayRepo.createGateway("MAC-01", undefined, undefined, network.code);
      await sensorRepo.createSensor("00:00", "MAC-01", "S1", "SD1", "temp", "C");
      await expect(
        gatewayRepo.createGateway("00:00", "GW-DUP", "test", network.code)
      ).rejects.toThrow(ConflictError);
    });
  });

  describe("GetAllGateways", () => {
    it("TG6 - restituisce tutti i gateway in una rete valida", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Description network 1");
      const expectedMacs: string[] = [];
      const count = 3;
      for (let i = 0; i < count; i++) {
        const mac = `MAC-0${i}`;
        expectedMacs.push(mac);
        await gatewayRepo.createGateway(mac, undefined, undefined, network.code);
      }
      const found = await gatewayRepo.getAllGateways(network.code);
      const macs = found.map(g => g.macAddress);
      expect(macs).toHaveLength(count);
      expect(macs).toEqual(expect.arrayContaining(expectedMacs));
    });

    it("TG7 - Rete non valida -> NotFoundError", async () => {
      await expect(gatewayRepo.getAllGateways("NET-02")).rejects.toThrow(NotFoundError);
    });

    it("TG8 - Rete valida ma nessun gateway -> array vuoto", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Desc");
      const found = await gatewayRepo.getAllGateways(network.code);
      expect(found).toEqual([]);
    });

    it("TG9 - I gateway includono rete e sensori", async () => {
      const network = await networkRepo.createNetwork("NET-03", "Net 3", "Desc");
      await gatewayRepo.createGateway("MAC-REL", "Name", "Desc", network.code);
      const found = await gatewayRepo.getAllGateways(network.code);
      expect(found[0].network.code).toBe("NET-03");
      expect(found[0].sensors).toEqual([]);
    });
  });

  describe("GetGatewayByMac", () => {
    it("TG10 - restituisce gateway data rete valida", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Description network 1");
      for (let i = 0; i < 3; i++) {
        await gatewayRepo.createGateway(`MAC-0${i}`, undefined, undefined, network.code);
      }
      const found = await gatewayRepo.getGatewayByMac(network.code, "MAC-01");
      expect(found.macAddress).toBe("MAC-01");
    });

    it("TG11 - Mac del Gateway non trovato -> NotFoundError", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Desc");
      for (let i = 0; i < 3; i++) {
        await gatewayRepo.createGateway(`MAC-0${i}`, undefined, undefined, network.code);
      }
      await expect(
        gatewayRepo.getGatewayByMac(network.code, "MAC-05")
      ).rejects.toThrow(NotFoundError);
    });

    it("TG12 - Rete non trovata -> NotFoundError", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Desc");
      for (let i = 0; i < 3; i++) {
        await gatewayRepo.createGateway(`MAC-0${i}`, undefined, undefined, network.code);
      }
      await expect(
        gatewayRepo.getGatewayByMac("NET-02", "MAC-05")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("UpdateGateway", () => {
    it("TG13 - aggiorna nome, descrizione e MAC del gateway", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await gatewayRepo.createGateway("MAC-01", "Old Name", "Old Desc", network.code);
      const updated = await gatewayRepo.updateGateway("MAC-01", "MAC-UPDATED", "New Name", "New Desc", network.code);
      expect(updated.macAddress).toBe("MAC-UPDATED");
      expect(updated.name).toBe("New Name");
      expect(updated.description).toBe("New Desc");
    });

    it("TG14 - aggiorna solo nome e descrizione (MAC invariato)", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await gatewayRepo.createGateway("MAC-01", "Old Name", "Old Desc", network.code);
      const updated = await gatewayRepo.updateGateway("MAC-01", "MAC-01", "New Name", "New Desc", network.code);
      expect(updated.macAddress).toBe("MAC-01");
      expect(updated.name).toBe("New Name");
      expect(updated.description).toBe("New Desc");
    });

    it("TG15 - aggiorna solo nome e descrizione (MAC undefined)", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await gatewayRepo.createGateway("MAC-01", "Old Name", "Old Desc", network.code);
      const updated = await gatewayRepo.updateGateway("MAC-01", undefined, "New Name", "New Desc", network.code);
      expect(updated.macAddress).toBe("MAC-01");
      expect(updated.name).toBe("New Name");
      expect(updated.description).toBe("New Desc");
    });

    it("TG16 - MAC nuovo già esistente -> ConflictError", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await gatewayRepo.createGateway("MAC-01", "G1", "D1", network.code);
      await gatewayRepo.createGateway("MAC-02", "G2", "D2", network.code);
      await expect(
        gatewayRepo.updateGateway("MAC-01", "MAC-02", "X", "Y", network.code)
      ).rejects.toThrow(ConflictError);
    });

    it("TG17 - MAC nuovo come undefined -> aggiorna solo nome e descrizione", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await gatewayRepo.createGateway("MAC-01", "Old Name", "Old Desc", network.code);
      const updated = await gatewayRepo.updateGateway("MAC-01", undefined, "New Name", "New Desc", network.code);
      expect(updated.macAddress).toBe("MAC-01");
      expect(updated.name).toBe("New Name");
      expect(updated.description).toBe("New Desc");
    });

    it("TG18 - gateway non trovato -> NotFoundError", async () => {
      await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await expect(
        gatewayRepo.updateGateway("NON_EXISTENT", "MAC-NEW", "X", "Y", "NET-01")
      ).rejects.toThrow(NotFoundError);
    });

    it("TG19 - rete non esistente -> NotFoundError", async () => {
      await expect(
        gatewayRepo.updateGateway("MAC-01", "MAC-02", "X", "Y", "NET-NOTFOUND")
      ).rejects.toThrow(NotFoundError);
    });

    it("TG20 - Mac nuovo già esistente per un sensore -> ConflictError", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Network 1", "Description network 1");
      await gatewayRepo.createGateway("MAC-01", undefined, undefined, network.code);
      await sensorRepo.createSensor("00:00", "MAC-01", "S1", "SD1", "temp", "C");
      await expect(
        gatewayRepo.updateGateway("MAC-01", "00:00", undefined, "test", network.code)
      ).rejects.toThrow(ConflictError);
    });
  });

  describe("DeleteGateway", () => {
    it("TG21 - cancella gateway esistente di rete esistente", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await gatewayRepo.createGateway("MAC-01", "Old Name", "Old Desc", network.code);
      await gatewayRepo.createGateway("MAC-02", "Old Name", "Old Desc", network.code);

      await gatewayRepo.deleteGateway(network.code, "MAC-01");
      await expect(
        gatewayRepo.getGatewayByMac(network.code, "MAC-01")
      ).rejects.toThrow(NotFoundError);

      const found = await gatewayRepo.getGatewayByMac(network.code, "MAC-02");
      expect(found.macAddress).toBe("MAC-02");
    });

    it("TG22 - gateway non esistente -> NotFoundError", async () => {
      const network = await networkRepo.createNetwork("NET-01", "Net 1", "desc");
      await gatewayRepo.createGateway("MAC-01", "Name", "Desc", network.code);
      await expect(
        gatewayRepo.deleteGateway(network.code, "NON_EXISTENT_MAC")
      ).rejects.toThrow(NotFoundError);
    });

    it("TG23 - rete non esistente -> NotFoundError", async () => {
      await expect(
        gatewayRepo.deleteGateway("NON_EXISTENT_NET", "MAC-01")
      ).rejects.toThrow(NotFoundError);
    });
  });
});
