import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { UserRepository } from "@repositories/UserRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { UserType } from "@models/UserType";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { SensorDAO } from "@dao/SensorDAO";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";

const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpass",
    type: UserType.Operator,
  },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer },
};

describe("SensorRoutes integration", () => {
  let token: string;

  beforeAll(async () => {
    await initializeTestDataSource();

    const repo = new UserRepository();
    await repo.createUser(
      TEST_USERS.admin.username,
      TEST_USERS.admin.password,
      TEST_USERS.admin.type
    );
    await repo.createUser(
      TEST_USERS.operator.username,
      TEST_USERS.operator.password,
      TEST_USERS.operator.type
    );
    await repo.createUser(
      TEST_USERS.viewer.username,
      TEST_USERS.viewer.password,
      TEST_USERS.viewer.type
    );
  });

  afterAll(async () => {
    await closeTestDataSource();
  });

  beforeEach(async () => {
    await TestDataSource.getRepository(SensorDAO).clear();
    await TestDataSource.getRepository(GatewayDAO).clear();
    await TestDataSource.getRepository(NetworkDAO).clear();
    token = "";
  });

  it("TS37 - GET singolo sensore 401", async () => {
    const res = await request(app).get(
      "/api/v1/networks/ANY/gateways/ANY/sensors/S1"
    );

    expect(res.status).toBe(401);
  });

  it("TS38 - GET sensore 404", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const net = await networkRepo.createNetwork("NET-01", "N1", "Desc");
    await gatewayRepo.createGateway("GW-01", "GW-01", "Desc", net.code);
    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .get(`/api/v1/networks/${net.code}/gateways/GW-01/sensors/MISSING`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it("TS39 - GET sensori 401", async () => {
    const res = await request(app).get(
      `/api/v1/networks/NET-NOAUTH/gateways/GW-NOAUTH/sensors`
    );

    expect(res.status).toBe(401);
  });

  it("TS40 - GET sensori 404", async () => {
    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .get(`/api/v1/networks/NOT-EXIST/gateways/NOT-EXIST/sensors`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it("TS41 - PATCH sensore 403", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-01", "N1", "Desc");
    await gatewayRepo.createGateway("GW-01", "GW-01", "Desc", net.code);
    await sensorRepo.createSensor("S1", "GW-01", "name", "desc", "temp", "C");

    token = generateToken(TEST_USERS.viewer);

    const payload = {
      macAddress: "S1",
      name: "New",
      description: "Updated",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .patch(`/api/v1/networks/${net.code}/gateways/GW-01/sensors/S1`)
      .set("Authorization", `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(403);
  });

  it("TS42 - PATCH sensore 409 gateway", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-GW-UPD", "N", "D");
    await gatewayRepo.createGateway("CONFLICT-MAC", "GW", "D", net.code);
    await gatewayRepo.createGateway("GW-X", "GW", "D", net.code);
    await sensorRepo.createSensor("S1", "GW-X", "Sensor", "D", "temp", "C");

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .patch(`/api/v1/networks/${net.code}/gateways/GW-X/sensors/S1`)
      .set("Authorization", `Bearer ${token}`)
      .send({ macAddress: "CONFLICT-MAC" });

    expect(res.status).toBe(409);
  });

  it("TS43 - PATCH sensore 409 network", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    await networkRepo.createNetwork("CONFLICT-NET", "N", "D"); 
    const net = await networkRepo.createNetwork("NET-UPD", "N", "D");
    await gatewayRepo.createGateway("GW-UPD", "GW", "D", net.code);
    await sensorRepo.createSensor("S-OLD", "GW-UPD", "S", "D", "temp", "C");

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .patch(`/api/v1/networks/${net.code}/gateways/GW-UPD/sensors/S-OLD`)
      .set("Authorization", `Bearer ${token}`)
      .send({ macAddress: "CONFLICT-NET" });

    expect(res.status).toBe(409);
  });

  it("TS44 - POST sensore 400", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const net = await networkRepo.createNetwork("NET-02", "N2", "Desc");
    await gatewayRepo.createGateway("GW-02", "GW-02", "Desc", net.code);
    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .post(`/api/v1/networks/${net.code}/gateways/GW-02/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
  });

  it("TS45 - POST sensore 404 gateway mancante", async () => {
    const networkRepo = new NetworkRepository();
    await networkRepo.createNetwork("NET-03", "N3", "Desc");
    token = generateToken(TEST_USERS.admin);

    const payload = {
      macAddress: "S1",
      name: "S1",
      description: "Desc",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .post(`/api/v1/networks/NET-03/gateways/MISSING/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(404);
  });

  it("TS46 - POST sensore 409 MAC duplicato", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-04", "N4", "Desc");
    await gatewayRepo.createGateway("GW-04", "GW-04", "Desc", net.code);
    await sensorRepo.createSensor("S1", "GW-04", "S1", "Desc", "temp", "C");

    token = generateToken(TEST_USERS.admin);

    const payload = {
      macAddress: "S1",
      name: "S1",
      description: "Desc",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .post(`/api/v1/networks/${net.code}/gateways/GW-04/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(409);
  });

  it("TS47 - PATCH sensore 204 aggiornato", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-01", "N1", "Desc");
    await gatewayRepo.createGateway("GW-01", "GW-01", "Desc", net.code);
    await sensorRepo.createSensor(
      "S1",
      "GW-01",
      "Sensor 1",
      "Desc",
      "temp",
      "C"
    );

    token = generateToken(TEST_USERS.admin);

    const payload = {
      macAddress: "S1",
      name: "Updated Name",
      description: "Updated Description",
      variable: "temp",
      unit: "C",
    };

    const res = await request(app)
      .patch(`/api/v1/networks/${net.code}/gateways/GW-01/sensors/S1`)
      .set("Authorization", `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(204);
  });

  it("TS48 - PATCH sensore 400 BadRequest (invalid body)", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-BAD", "NB", "Desc");
    await gatewayRepo.createGateway("GW-BAD", "GW", "Desc", net.code);
    await sensorRepo.createSensor(
      "S1",
      "GW-BAD",
      "Sensor",
      "Desc",
      "temp",
      "C"
    );

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .patch(`/api/v1/networks/${net.code}/gateways/GW-BAD/sensors/S1`)
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
  });

  it("TS49 - PATCH sensore 401 Unauthorized", async () => {
    const res = await request(app)
      .patch(`/api/v1/networks/ANY/gateways/ANY/sensors/S1`)
      .send({
        name: "ShouldFail",
      });

    expect(res.status).toBe(401);
  });

  it("TS50 - PATCH sensore 404 (sensore non esistente)", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const net = await networkRepo.createNetwork("NET-NO-SENS", "N", "Desc");
    await gatewayRepo.createGateway("GW-NO-SENS", "GW", "Desc", net.code);

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .patch(`/api/v1/networks/${net.code}/gateways/GW-NO-SENS/sensors/MISSING`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Updated",
      });

    expect(res.status).toBe(404);
  });

  it("TS51 - PATCH sensore 409 Conflict (duplicate MAC)", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-CONF", "N", "Desc");
    await gatewayRepo.createGateway("GW-CONF", "GW", "Desc", net.code);
    await sensorRepo.createSensor(
      "S1",
      "GW-CONF",
      "Sensor 1",
      "Desc",
      "temp",
      "C"
    );
    await sensorRepo.createSensor(
      "S2",
      "GW-CONF",
      "Sensor 2",
      "Desc",
      "temp",
      "C"
    );

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .patch(`/api/v1/networks/${net.code}/gateways/GW-CONF/sensors/S1`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: "S2",
      });

    expect(res.status).toBe(409);
  });

  it("TS52 - DELETE sensor 204", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-01", "N1", "Desc");
    await gatewayRepo.createGateway("GW-01", "GW-01", "Desc", net.code);
    await sensorRepo.createSensor(
      "S1",
      "GW-01",
      "Sensor 1",
      "Desc",
      "temp",
      "C"
    );

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .delete(`/api/v1/networks/${net.code}/gateways/GW-01/sensors/S1`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it("TS53 - DELETE sensore 401 (no token)", async () => {
    const res = await request(app).delete(
      "/api/v1/networks/ANY/gateways/ANY/sensors/S1"
    );

    expect(res.status).toBe(401);
  });

  it("TS54 - DELETE sensore 403 (viewer not allowed)", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-DEL", "N", "Desc");
    await gatewayRepo.createGateway("GW-DEL", "GW", "Desc", net.code);
    await sensorRepo.createSensor(
      "S1",
      "GW-DEL",
      "Sensor",
      "Desc",
      "temp",
      "C"
    );

    token = generateToken(TEST_USERS.viewer);

    const res = await request(app)
      .delete(`/api/v1/networks/${net.code}/gateways/GW-DEL/sensors/S1`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it("TS55 - DELETE sensore 404 (missing resource)", async () => {
    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .delete(`/api/v1/networks/NOT-FOUND/gateways/NOT-FOUND/sensors/NOT-FOUND`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it("TS56 - GET sensori list 200", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-01", "N1", "Desc");
    await gatewayRepo.createGateway("GW-01", "GW-01", "Desc", net.code);
    await sensorRepo.createSensor(
      "S1",
      "GW-01",
      "Sensor 1",
      "Desc",
      "temp",
      "C"
    );

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .get(`/api/v1/networks/${net.code}/gateways/GW-01/sensors`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({
      macAddress: "S1",
      name: "Sensor 1",
    });
  });

  it("TS57 - POST sensore 201 Created", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const net = await networkRepo.createNetwork("NET-01", "N1", "Desc");
    await gatewayRepo.createGateway("GW-01", "GW-01", "Desc", net.code);

    token = generateToken(TEST_USERS.admin);

    const payload = {
      macAddress: "S1",
      name: "NewSensor",
      description: "Descrizione",
      variable: "humidity",
      unit: "%",
    };

    const res = await request(app)
      .post(`/api/v1/networks/${net.code}/gateways/GW-01/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(201);
  });

  it("TS58 - POST sensore 401 (no token)", async () => {
    const res = await request(app)
      .post("/api/v1/networks/NET-401/gateways/GW-401/sensors")
      .send({
        macAddress: "S1",
        name: "UnauthorizedSensor",
        description: "Desc",
        variable: "temp",
        unit: "C",
      });

    expect(res.status).toBe(401);
  });

  it("TS59 - POST sensore 403 (viewer not allowed)", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const net = await networkRepo.createNetwork("NET-403", "N403", "Desc");
    await gatewayRepo.createGateway("GW-403", "GW403", "Desc", net.code);

    token = generateToken(TEST_USERS.viewer);

    const res = await request(app)
      .post(`/api/v1/networks/${net.code}/gateways/GW-403/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: "S1",
        name: "ForbiddenSensor",
        description: "Desc",
        variable: "temp",
        unit: "C",
      });

    expect(res.status).toBe(403);
  });

  it("TS60 - GET sensore 200", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    const net = await networkRepo.createNetwork("NET-01", "N1", "Desc");
    await gatewayRepo.createGateway("GW-01", "GW-01", "Desc", net.code);
    await sensorRepo.createSensor(
      "S1",
      "GW-01",
      "Sensor 1",
      "Desc",
      "temp",
      "C"
    );

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .get(`/api/v1/networks/${net.code}/gateways/GW-01/sensors/S1`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ macAddress: "S1", name: "Sensor 1" });
  });

  it("TS61 - POST sensore 409 (MAC già usato da un gateway)", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const net = await networkRepo.createNetwork("NET-GW", "N", "D");
    await gatewayRepo.createGateway("USED-MAC", "GW", "D", net.code);
    const gw = await gatewayRepo.createGateway("GW-GW", "GW", "D", net.code);

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .post(`/api/v1/networks/${net.code}/gateways/${gw.macAddress}/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: "USED-MAC",
        name: "Conflicting Sensor",
        description: "",
        variable: "temp",
        unit: "C",
      });

    expect(res.status).toBe(409);
  });

  it("TS62 - POST sensore 409 (MAC già usato da una network)", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const net = await networkRepo.createNetwork("USED-MAC", "N", "D");
    const gw = await gatewayRepo.createGateway("GW-NEW", "GW", "D", "USED-MAC");

    token = generateToken(TEST_USERS.admin);

    const res = await request(app)
      .post(`/api/v1/networks/USED-MAC/gateways/GW-NEW/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: "USED-MAC",
        name: "Sensor",
        description: "",
        variable: "temp",
        unit: "C",
      });

    expect(res.status).toBe(409);
  });
});
