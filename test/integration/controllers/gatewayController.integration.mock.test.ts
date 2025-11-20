import * as gatewayController from "@controllers/gatewayController";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { GatewayDAO } from "@dao/GatewayDAO";

jest.mock("@repositories/GatewayRepository");

describe("GatewayController integration", () => {
  describe("getAllGateways", () => {
    it("TGM1 - Restituisce i gateway relativi ad una certe rete", async () => {
      const fakeDAOs: GatewayDAO[] = [
        { gatewayId: 1,macAddress: "MAC-01", name: "GW1", description: "desc1", sensors: [], network: { code: "NET-01" } as any },
        { gatewayId: 2,macAddress: "MAC-02", name: "GW2", description: "desc2", sensors: [], network: { code: "NET-01" } as any }
      ];

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getAllGateways: jest.fn().mockResolvedValue(fakeDAOs)
      }));

      const result = await gatewayController.getAllGateways("NET-01");

      expect(result).toHaveLength(2);
      expect(result[0].macAddress).toBe("MAC-01");
      expect(result[0]).not.toHaveProperty("network");
    });

    it("TGM2 - Gestisce correttamente l'assenza di gateway", async () => {
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getAllGateways: jest.fn().mockResolvedValue([])
      }));

      const result = await gatewayController.getAllGateways("NET-01");
      expect(result).toEqual([]);
    });

  });

  describe("getGatewayByMac", () => {
    it("TGM3 - Ritorna gateway mappato dato un certo MAC", async () => {
      const fakeDAO: GatewayDAO = {
        gatewayId: 1,
        macAddress: "MAC-01",
        name: "Test Gateway",
        description: "Test Desc",
        sensors: [],
        network: { code: "NET-01" } as any
      };

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMac: jest.fn().mockResolvedValue(fakeDAO)
      }));

      const result = await gatewayController.getGatewayByMac("NET-01", "MAC-01");

      expect(result.macAddress).toBe("MAC-01");
      expect(result.name).toBe("Test Gateway");
      expect(result).not.toHaveProperty("network");
    });
  });

  describe("createGateway", () => {
    it("TGM4 - Crea correttamente gateway richiamando il repository e si verifica DTO", async () => {
      const mockCreate = jest.fn();
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        createGateway: mockCreate
      }));

      const dto = {
        macAddress: "MAC-NEW",
        name: "GW",
        description: "desc"
      };

      await gatewayController.createGateway(dto, "NET-01");

      expect(mockCreate).toHaveBeenCalledWith("MAC-NEW", "GW", "desc", "NET-01");
    });
  });

  describe("deleteGateway", () => {
    it("TGM5 - Richiama correttamente delete", async () => {
      const mockDelete = jest.fn();
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        deleteGateway: mockDelete
      }));

      await gatewayController.deleteGateway("NET-01", "MAC-DEL");

      expect(mockDelete).toHaveBeenCalledWith("NET-01", "MAC-DEL");
    });
  });

  describe("updateGateway", () => {
    it("TGM6 - Richiama update correttamente e si verifica DTO", async () => {
      const fakeDAO: GatewayDAO = {
        gatewayId: 1,
        macAddress: "MAC-UPDATED",
        name: "Updated GW",
        description: "Updated Desc",
        sensors: [],
        network: { code: "NET-01" } as any
      };

      const mockUpdate = jest.fn().mockResolvedValue(fakeDAO);
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        updateGateway: mockUpdate
      }));

      const dto = {
        macAddress: "MAC-UPDATED",
        name: "Updated GW",
        description: "Updated Desc"
      };

      const result = await gatewayController.updateGateway("NET-01", "MAC-ORIG", dto);

      expect(mockUpdate).toHaveBeenCalledWith("MAC-ORIG", "MAC-UPDATED", "Updated GW", "Updated Desc", "NET-01");
      expect(result.macAddress).toBe("MAC-UPDATED");
    });
  });
});
