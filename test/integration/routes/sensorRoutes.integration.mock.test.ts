import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as sensorController from "@controllers/sensorController";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import AppError from "@models/errors/AppError";

jest.mock("@services/authService");
jest.mock("@controllers/sensorController");

describe("SensorRoutes integration (mocked)", () => {
  const token = "Bearer faketoken";
  const invalidToken = "Bearer invalid";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("TMS23 - GET di tutti i sensori 200", async () => {
    const mockSensors: SensorDTO[] = [
      {
        macAddress: "SENS-01",
        name: "Sensor 1",
        description: "Test sensor",
        variable: "temperature",
        unit: "C",
      },
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockResolvedValue(
      mockSensors
    );

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockSensors);
  });

  it("TMS24 - GET sensori 404 NotFound (gateway/network not found)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Gateway or Network not found");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-UNKNOWN/gateways/GW-UNKNOWN/sensors")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/);
  });

  it("TMS25 - POST sensori 500 Internal Server Error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Unexpected failure");
    });

    const payload = {
      macAddress: "SENS-ERR",
      name: "Sensor Error",
      description: "Desc",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .send(payload)
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("TMS26 - GET sensori 500 Internal Server Error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Unexpected failure");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-ERR")
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("TMS27 - PATCH sensori 400 BadRequest (invalid body)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockImplementation(() => {
      throw new AppError("Invalid or empty body", 400);
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .send({}) 
      .set("Authorization", token);

    expect(res.status).toBe(400);
  });

  it("TMS28 - GET sensori 500 Internal Server Error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockImplementation(() => {
      throw new Error("Unexpected failure");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("TMS29 - POST sensor → 201", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

    const payload = {
      macAddress: "SENS-01",
      name: "Sensor 1",
      description: "Desc",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .send(payload)
      .set("Authorization", token);

    expect(res.status).toBe(201);
  });

  it("TMS30 - POST sensori 400 BadRequest (invalid body)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .send({})
      .set("Authorization", token);

    expect(res.status).toBe(400);
  });

  it("TMS31 - POST sensori 404 NotFound (gateway missing)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Gateway not found");
    });

    const payload = {
      macAddress: "SENS-01",
      name: "Sensor 1",
      description: "Desc",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways/GW-MISSING/sensors")
      .send(payload)
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Gateway not found/);
  });

  it("TMS32 - POST sensori 409 Conflict (duplicate MAC)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockImplementation(() => {
      throw new ConflictError("Sensor already exists");
    });

    const payload = {
      macAddress: "SENS-01",
      name: "Sensor 1",
      description: "Desc",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .send(payload)
      .set("Authorization", token);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/);
  });

  it("TMS33 - GET sensori 404 NotFound", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Sensor not found");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-X")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Sensor not found/);
  });

  it("TMS34 - PATCH sensori 404 NotFound", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Sensor not found");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-X")
      .send({ name: "New", description: "", variable: "", unit: "" })
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Sensor not found/);
  });

  it("TMS35 - DELETE sensori 404 NotFound", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Sensor not found");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-X")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Sensor not found/);
  });

  it("TMS36 - GET sensori 401 Unauthorized (token invalid)", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Invalid token");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .set("Authorization", invalidToken);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Invalid token/);
  });

  it("TMS37 - POST sensori 403 Insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden");
    });

    const payload = {
      macAddress: "SENS-01",
      name: "Sensor",
      description: "",
      variable: "",
      unit: "",
    };

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways/GW-01/sensors")
      .send(payload)
      .set("Authorization", token);

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Forbidden/);
    expect(sensorController.createSensor).not.toHaveBeenCalled();
  });

  it("TMS38 - GET sensori 200 body", async () => {
    const mockSensor: SensorDTO = {
      macAddress: "SENS-01",
      name: "Sensor 1",
      description: "External thermometer",
      variable: "temperature",
      unit: "C",
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockResolvedValue(mockSensor);

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockSensor);
  });

  it("TMS39 - GET sensori 401 Unauthorized (token format invalid)", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .set("Authorization", invalidToken);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Invalid token format/);
  });

  it("TMS40 - GET sensori 404 NotFound (sensor missing)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Entity not found");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-X")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Entity not found/);
  });

  const updatedSensor = {
    macAddress: "4F:72:D2:6B:3B:27",
    name: "Updated Name",
    description: "Updated Description",
    variable: "temp",
    unit: "C",
  };

  it("TMS41 - PATCH sensori 204 Updated", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .send(updatedSensor)
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("TMS42 - PATCH sensori 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .send(updatedSensor)
      .set("Authorization", invalidToken);

    expect(res.status).toBe(401);
  });

  it("TMS43 - PATCH sensori 403 Forbidden", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .send(updatedSensor)
      .set("Authorization", token);

    expect(res.status).toBe(403);
  });

  it("TMS44 - PATCH sensori 409 Conflict", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockImplementation(() => {
      throw new ConflictError("Entity with code already exists");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .send(updatedSensor)
      .set("Authorization", token);

    expect(res.status).toBe(409);
  });

  it("TMS45 - PATCH sensori 500 Internal Server Error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Internal server error");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .send(updatedSensor)
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("TMS46 - DELETE sensori 204 Deleted", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("TMS47 - DELETE sensori 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .set("Authorization", invalidToken);

    expect(res.status).toBe(401);
  });

  it("TMS48 - DELETE sensori 403 Forbidden", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-01")
      .set("Authorization", token);

    expect(res.status).toBe(403);
  });

  it("TMS49 - DELETE sensori 500 Internal Server Error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Internal server error");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/GW-01/sensors/SENS-ERR")
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });
});
