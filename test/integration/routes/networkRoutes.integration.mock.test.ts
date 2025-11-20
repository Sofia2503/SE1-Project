import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as networkController from "@controllers/networkController";
import { UserType } from "@models/UserType";
import { Network as NetworkDTO } from "@dto/Network";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/networkController");

describe("NetworkRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it(" TNM1 - GET /networks → 200 + body", async () => {
    const mockNetworks: NetworkDTO[] = [
      { code: "NET-01", name:  "Network01", description: "descrizioneNetwork01" },
      { code: "NET-02", name:  "Network02", description: "descrizioneNetwork02" }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockNetworks);
  });

  it("TNM2 GET all networks → 404 NotFound", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    //
    (networkController.getAllNetworks as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
   });

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Network not found/);
  });

  it("TNM3 GET /networks/:networkCode → 200", async () => {
    const mockNetwork: NetworkDTO = {
      code: "NET-01",
      name: "Network01",
      description: "descrizioneNetwork01"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);

    const res = await request(app)
      .get("/api/v1/networks/NET-01")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body.code).toBe("NET-01");
  });

  it("TNM4 POST /networks → 201", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);

    const network = {
      code: "NET-01",
      name: "Network01",
      description: "descrizioneNetwork01"
    };

    const res = await request(app)
      .post("/api/v1/networks")
      .send(network)
      .set("Authorization", token);

    expect(res.status).toBe(201);
    expect(networkController.createNetwork).toHaveBeenCalled();
  });

  it("TNM5 PATCH /networks/:networkCode → 204", async () => {
    const patched: NetworkDTO = {
      code: "NET-01",
      name: "new name",
      description: "new description"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.updateNetwork as jest.Mock).mockResolvedValue(patched);

    const res = await request(app)
      .patch("/api/v1/networks/NET-01")
      .send(patched)
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("TNM6 DELETE /networks/:networkCode → 204", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete("/api/v1/networks/NET-01")
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("TNM7 DELETE network → 404 NotFound", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.deleteNetwork as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-3000")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Network not found/);
  });

  it("TNM8 DELETE network → 404 NotFound", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.deleteNetwork as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-502")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Network not found/);
  });

  it("TNM9 GET network → NotFoundError → 404", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getNetwork as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Not found");
    });

    const res = await request(app)
      .get("/api/v1/networks/NET-030")
      .set("Authorization", token);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Not found/);
  });

  it("TNM10 PATCH network → ConflictError → 409", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
        throw new ConflictError("networkCode already exists");
      });
    
      const res = await request(app)
        .patch("/api/v1/networks/NET-01")
        .send({
          code: "NET-02",
          name: "name",
          description: "description"
        })
        .set("Authorization", token);
      
      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/networkCode already exists/);
  });

  it(" TNM11 PATCH network → 404 NotFound", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-1945")
      .send({ code: "NET-1946", name: "GW", description: "desc" })
      .set("Authorization", token);

    expect(res.status).toBe(404);
  });

  it("TNM12 POST network → ConflictError → 409", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.createNetwork as jest.Mock).mockImplementation(() => {
      throw new ConflictError("Already exists");
    });

    const res = await request(app)
      .post("/api/v1/networks/")
      .send({ code: "NET-01" })
      .set("Authorization", token);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/Already exists/);
  });

  // test for openapi validator

  it("TNM13 POST network → 400 BadRequest", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post("/api/v1/networks")
      .send({ code: "", name: "network01", description: "description01" })
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(400);
  });

  it("TNM14 PATCH /networks/:networkCode → 400 Bad Request", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch("/api/v1/networks/NET-01")
      .send({ code: "", name: "network01", description: "description01" })
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(400);
  });
});

describe("NetworkRoutes authorization", () => {
  const validToken = "Bearer valid-token";
  const invalidToken = "Bearer invalid-token";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("TNM15 GET networks → 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Invalid token");
    });

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", invalidToken);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Invalid token/);
  });

  it("TNM16 POST networks → 403 InsufficientRights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Insufficient rights");
    });

    const res = await request(app)
      .post("/api/v1/networks")
      .send({  code: "NET-01" })
      .set("Authorization", validToken);

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Insufficient rights/);
  });

  it("TNM17 PATCH network → 403 InsufficientRights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Insufficient rights");
    });

    const res = await request(app)
      .patch("/api/v1/networks/NET-01")
      .send({ code: "NET-01" })
      .set("Authorization", validToken);

    expect(res.status).toBe(403);
  });

  it("TNM18 DELETE network → 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError(" Valid Token missing");
    });

    const res = await request(app)
      .delete("/api/v1/networks/NET-01");

    expect(res.status).toBe(401);
  });
});
