import * as sensorController from "@controllers/sensorController";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import AppError from "@models/errors/AppError";

jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/GatewayRepository");

describe("SensorController (mocked repo)", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllSensors", () => {
    it("TMS01 - restituisce array di DTO da getAllSensors", async () => {
      const fakeSensor: SensorDAO = {
        id: "1",
        macAddress: "S-01",
        name: "Sensor 1",
        description: "desc",
        variable: "temp",
        unit: "°C",
        measurements: [],
        gateway: {
          macAddress: "GW-01",
          network: { code: "NET-01" },
        } as any,
      };

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getAllSensors: jest.fn().mockResolvedValue([fakeSensor]),
      }));

      const result = await sensorController.getAllSensors("NET-01", "GW-01");

      expect(result).toHaveLength(1);
      expect(result[0].macAddress).toBe("S-01");
      expect(result[0]).not.toHaveProperty("gateway");
    });

    it("TMS02 - restituisce array vuoto se il repository restituisce []", async () => {
      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getAllSensors: jest.fn().mockResolvedValue([]),
      }));

      const result = await sensorController.getAllSensors("NET-01", "GW-01");

      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });

    it("TMS03 - lancia AppError se il repository fallisce", async () => {
      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getAllSensors: jest
          .fn()
          .mockRejectedValue(new Error("unexpected failure")),
      }));

      await expect(
        sensorController.getAllSensors("NET-01", "GW-01")
      ).rejects.toThrow("Error retrieving sensors");
    });
  });

  describe("updateSensor", () => {
    it("TMS04 - chiama updateSensor con i dati aggiornati", async () => {
      const mockUpdate = jest.fn();
      const mockGetAll = jest.fn().mockResolvedValue([
        { macAddress: "S-01" }, 
      ]);

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        updateSensor: mockUpdate,
        getAllSensors: mockGetAll,
      }));

      await sensorController.updateSensor("NET", "GW", "S-01", {
        macAddress: "S-01",
        name: "Updated",
        description: "D",
        variable: "V",
        unit: "U",
      });

      expect(mockUpdate).toHaveBeenCalledWith("S-01", {
        macAddress: "S-01",
        name: "Updated",
        description: "D",
        variable: "V",
        unit: "U",
      });
    });

    it("TMS05 - lancia 'Invalid request body' se il body è vuoto", async () => {
      await expect(
        sensorController.updateSensor("NET", "GW", "S", {} as any)
      ).rejects.toThrow("Invalid request body");
    });

    it("TMS06 - lancia 'Error updating sensor' se il repository fallisce", async () => {
      (SensorRepository as jest.Mock).mockImplementation(() => ({
        updateSensor: jest.fn().mockRejectedValue(new Error("fail")),
      }));

      await expect(
        sensorController.updateSensor("NET", "GW", "S", {
          name: "Updated",
        } as any)
      ).rejects.toThrow("Error updating sensor");
    });
  });

  describe("getSensor", () => {
    it("TMS07 - ritorna il sensore mappato", async () => {
      const fake: SensorDAO = {
        id: "1",
        macAddress: "S-01",
        name: "Sensor 1",
        description: "Desc",
        variable: "temp",
        unit: "°C",
        measurements: [],
        gateway: {
          macAddress: "GW-01",
          network: { code: "NET-01" },
        } as any,
      };

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getAllSensors: jest.fn().mockResolvedValue([fake]),
      }));

      const result = await sensorController.getSensor(
        "NET-01",
        "GW-01",
        "S-01"
      );

      expect(result.macAddress).toBe("S-01");
      expect(result).not.toHaveProperty("gateway");
    });
  });

  it("TMS08 - lancia AppError se NotFoundError è lanciato per uno specifico sensore", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest
        .fn()
        .mockRejectedValue(new NotFoundError("not found")),
    }));

    await expect(
      sensorController.getSensor("NET", "GW", "S-99")
    ).rejects.toThrow(AppError);
  });

  it("TMS09 - lancia AppError se messaggio contiene 'not found'", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getAllSensors: jest.fn().mockResolvedValue([]),
    }));

    await expect(
      sensorController.getSensor("NET", "GW", "S-X")
    ).rejects.toThrow(
      "Sensor 'S-X' not found in gateway 'GW' and network 'NET'"
    );
  });

  it("TMS10 - Lancia AppError se messaggio contiene 'gateway not found'", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getAllSensors: jest
        .fn()
        .mockRejectedValue(new Error("gateway not found")),
    }));

    await expect(
      sensorController.getSensor("NET", "GW", "S-X")
    ).rejects.toThrow("Gateway 'GW' not found in network 'NET'");
  });
});

describe("createSensor", () => {
  it("TMS11 - chiama createSensor con parametri corretti", async () => {
    const mockCreate = jest.fn();
    const mockGetGateway = jest.fn().mockResolvedValue({}); 

    (SensorRepository as jest.Mock).mockImplementation(() => ({
      createSensor: mockCreate,
    }));

    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMac: mockGetGateway,
    }));

    await sensorController.createSensor("NET", "GW", {
      macAddress: "S-01",
      name: "S",
      description: "D",
      variable: "V",
      unit: "U",
    });

    expect(mockCreate).toHaveBeenCalledWith("S-01", "GW", "S", "D", "V", "U");
  });

  it("TMS12 - lancia AppError se fallisce genericamente", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      createSensor: jest.fn().mockRejectedValue(new Error("fail")),
    }));

    await expect(
      sensorController.createSensor("NET", "GW", {
        macAddress: "X",
      } as any)
    ).rejects.toThrow("Error creating sensor");
  });

  it("TMS13 - lancia AppError 409 se già esiste", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      createSensor: jest
        .fn()
        .mockRejectedValue(new Error("Sensor with MAC already exists")),
    }));

    await expect(
      sensorController.createSensor("NET", "GW", {
        macAddress: "X",
      } as any)
    ).rejects.toThrow(AppError);
  });
});

it("TMS14 - lancia AppError 409 se il MAC è usato da un gateway o network", async () => {
  (SensorRepository as jest.Mock).mockImplementation(() => ({
    createSensor: jest.fn().mockRejectedValue({
      message: "MAC address 'S-01' is already in use",
      statusCode: 409,
    }),
  }));

  await expect(
    sensorController.createSensor("NET", "GW", {
      macAddress: "S-01",
    } as any)
  ).rejects.toThrow(AppError);
});

it("TMS15 - lancia AppError 409 se il nuovo MAC è già in uso", async () => {
  (SensorRepository as jest.Mock).mockImplementation(() => ({
    updateSensor: jest.fn().mockRejectedValue({
      message: "MAC address 'DUP' is already in use",
      statusCode: 409,
    }),
  }));

  await expect(
    sensorController.updateSensor("NET", "GW", "S-01", {
      macAddress: "DUP",
    })
  ).rejects.toThrow(AppError);
});

describe("deleteSensor", () => {
  it("TMS16 - chiama correttamente deleteSensor", async () => {
    const mockDelete = jest.fn();
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      deleteSensor: mockDelete,
    }));

    await sensorController.deleteSensor("NET", "GW", "S-01");
    expect(mockDelete).toHaveBeenCalledWith("S-01", "GW", "NET");
  });

  it("TMS17 - lancia AppError se fallisce", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      deleteSensor: jest.fn().mockRejectedValue(new Error("fail")),
    }));

    await expect(
      sensorController.deleteSensor("NET", "GW", "S")
    ).rejects.toThrow("Error deleting sensor");
  });

  it("TMS18 - ritorna array vuoto se il gateway esiste ma non ha sensori", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getAllSensors: jest.fn().mockResolvedValue([]),
    }));

    const result = await sensorController.getAllSensors("NET-01", "GW-01");

    expect(result).toEqual([]);
  });

  it("TMS21 - aggiorna il sensore se i dati sono validi", async () => {
    const mockUpdate = jest.fn();
    const mockGetAll = jest.fn().mockResolvedValue([
      {
        macAddress: "S-200",
      },
    ]);

    (SensorRepository as jest.Mock).mockImplementation(() => ({
      updateSensor: mockUpdate,
      getAllSensors: mockGetAll,
    }));

    await sensorController.updateSensor("NET-200", "GW-200", "S-200", {
      macAddress: "S-200",
      name: "Updated Name",
      description: "Updated Description",
      variable: "Updated Var",
      unit: "Updated Unit",
    });

    expect(mockUpdate).toHaveBeenCalledWith("S-200", {
      macAddress: "S-200",
      name: "Updated Name",
      description: "Updated Description",
      variable: "Updated Var",
      unit: "Updated Unit",
    });
  });

  it("TMS22 - elimina un sensore esistente con successo", async () => {
    const mockDelete = jest.fn();
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      deleteSensor: mockDelete,
    }));

    await sensorController.deleteSensor("NET-DEL", "GW-DEL", "S-DEL");
    expect(mockDelete).toHaveBeenCalledWith("S-DEL", "GW-DEL", "NET-DEL");
  });
});
