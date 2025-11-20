import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import { UserType } from "@models/UserType";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/gatewayController");

describe("GatewayRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("TGM7 - GET /networks/:networkCode/gateways → 200 + body", async () => {
    const mockGateways: GatewayDTO[] = [
      { macAddress: "MAC-01", name: "GW1", description: "desc" },
      { macAddress: "MAC-02", name: "GW2", description: "desc" }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockResolvedValue(mockGateways);

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockGateways);
  });

  it("TGM8 -GET all gateways → 404 NotFound (rete inesistente)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    // simuliamo che il controller getAllGateways sollevi NotFoundError
    (gatewayController.getAllGateways as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
   });

    const res = await request(app)
      .get("/api/v1/networks/NET-404/gateways")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Network not found/);
  });

  it("TGM9 -GET /networks/:networkCode/gateways/:gatewayMac → 200", async () => {
    const mockGateway: GatewayDTO = {
      macAddress: "MAC-01",
      name: "GW1",
      description: "desc"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGatewayByMac as jest.Mock).mockResolvedValue(mockGateway);

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/MAC-01")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe("MAC-01");
  });

  it("TGM10 -POST /networks/:networkCode/gateways → 201", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

    const gateway = {
      macAddress: "MAC-01",
      name: "New GW",
      description: "desc"
    };

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways")
      .send(gateway)
      .set("Authorization", token);

    expect(res.status).toBe(201);
    expect(gatewayController.createGateway).toHaveBeenCalled();
  });

  it("TGM11 -PATCH /networks/:networkCode/gateways/:gatewayMac → 204", async () => {
    const updated: GatewayDTO = {
      macAddress: "MAC-01",
      name: "Updated GW",
      description: "Updated Desc"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockResolvedValue(updated);

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/MAC-01")
      .send(updated)
      .set("Authorization", token);

    expect(res.status).toBe(204); // patch 204
    // non faccio controllo su body del result perche non restituisce body patch update
  });

  it("TGM12 -DELETE /networks/:networkCode/gateways/:gatewayMac → 204", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/MAC-01")
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("TGM13 -DELETE gateway → 404 NotFound (MAC non esistente)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Gateway not found");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/MAC-404")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Gateway not found/);
  });

  it("TGM14 -DELETE gateway → 404 NotFound (rete inesistente)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-404/gateways/MAC-01")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Network not found/);
  });

  it("TGM15 -GET gateway → NotFoundError → 404", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGatewayByMac as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Not found");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways/MAC-99")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Not found/);
  });

  it("TGM16 -PATCH gateway → ConflictError → 409", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (gatewayController.updateGateway as jest.Mock).mockImplementation(() => {
        throw new ConflictError("MAC address already exists");
      });
    
      const res = await request(app)
        .patch("/api/v1/networks/NET-01/gateways/MAC-01")
        .send({
          macAddress: "MAC-02", // quello nuovo, già esistente
          name: "Conflicting Name",
          description: "desc"
        })
        .set("Authorization", token);
      
      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/MAC address already exists/);
  });

  it("TGM17 -PATCH gateway → 404 NotFound (gateway non trovato)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Gateway not found");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/MAC-MISSING")
      .send({ macAddress: "MAC-NEW", name: "GW", description: "desc" })
      .set("Authorization", token);

    expect(res.status).toBe(404);
  });

  it("TGM18 -PATCH gateway → 404 NotFound (rete inesistente)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-404/gateways/MAC-01")
      .send({ macAddress: "MAC-01", name: "GW", description: "desc" })
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Network not found/);
  });

  it("TGM19 -POST gateway → ConflictError → 409", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockImplementation(() => {
      throw new ConflictError("Already exists");
    });

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways")
      .send({ macAddress: "MAC-01" })
      .set("Authorization", token);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/Already exists/);
  });

  it("TGM20 -POST gateway → 404 NotFound (rete inesistente)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    const res = await request(app)
      .post("/api/v1/networks/NET-404/gateways")
      .send({ macAddress: "MAC-01", name: "GW", description: "desc" })
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Network not found/);
  });

  // relativi ad express-opeapi-validation (invalid input data)

  it("TGM21 -POST gateway → 400 BadRequest (macAddress vuoto)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways")
      .send({ macAddress: "", name: "GW" })
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(400);
  });

  it("TGM22 -PATCH /networks/:networkCode/gateways/:gatewayMac → 400 Bad Request (macAddress vuoto)", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/MAC-01")
      .send({ macAddress: "", name: "GW" }) // macAddress vuoto
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(400);
  });
});

describe("GatewayRoutes authorization", () => {
  const validToken = "Bearer valid-token";
  const invalidToken = "Bearer invalid-token";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("TGM23 -GET gateways → 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Invalid token");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-01/gateways")
      .set("Authorization", invalidToken);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Invalid token/);
  });

  it("TGM24 -POST gateways → 403 InsufficientRights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Insufficient rights");
    });

    const res = await request(app)
      .post("/api/v1/networks/NET-01/gateways")
      .send({ macAddress: "MAC-01" })
      .set("Authorization", validToken);

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Insufficient rights/);
  });

  it("TGM25 -PATCH gateway → 403 InsufficientRights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Insufficient rights");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01/gateways/MAC-01")
      .send({ macAddress: "MAC-01" })
      .set("Authorization", validToken);

    expect(res.status).toBe(403);
  });

  it("TGM26 -DELETE gateway → 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Token missing");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-01/gateways/MAC-01");

    expect(res.status).toBe(401);
  });
});
