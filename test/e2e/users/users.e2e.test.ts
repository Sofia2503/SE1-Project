import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("User E2E Tests", () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("GET /api/v1/users", () => {
    it("TU17 - restituisce tutti gli utenti per admin", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      const usernames = res.body.map((u: any) => u.username).sort();
      expect(usernames).toEqual(["admin","operator","viewer"]);
    });

    it("TU18 - ritorna 401 se manca il token", async () => {
      const res = await request(app).get("/api/v1/users");
      expect(res.status).toBe(401);
    });

    it("TU19 - ritorna 403 per utente non admin", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe("POST /api/v1/users", () => {
    const newUser = { username: "newuser", password: "pass1234", type: TEST_USERS.viewer.type };

    it("TU20 - crea un nuovo utente se admin", async () => {
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newUser);
      expect(res.status).toBe(201);
      await request(app)
        .delete(`/api/v1/users/${newUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
    });

    it("TU21 - ritorna 401 se manca il token", async () => {
      const res = await request(app)
        .post("/api/v1/users")
        .send(newUser);
      expect(res.status).toBe(401);
    });

    it("TU22 - ritorna 403 per utente non admin", async () => {
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(newUser);
      expect(res.status).toBe(403);
    });

    it("TU23 - ritorna 409 in caso di conflitto", async () => {
      const user = TEST_USERS.operator;
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ username: user.username, password: user.password, type: user.type });
      expect(res.status).toBe(409);
    });
  });

  describe("GET /api/v1/users/:username", () => {
    it("TU24 - restituisce i dati utente per admin", async () => {
      const res = await request(app)
        .get(`/api/v1/users/${TEST_USERS.viewer.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ username: TEST_USERS.viewer.username, type: TEST_USERS.viewer.type });
    });

    it("TU25 - ritorna 401 se manca il token", async () => {
      const res = await request(app).get(`/api/v1/users/${TEST_USERS.viewer.username}`);
      expect(res.status).toBe(401);
    });

    it("TU26 - ritorna 403 per utente non admin", async () => {
      const res = await request(app)
        .get(`/api/v1/users/${TEST_USERS.viewer.username}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(res.status).toBe(403);
    });

    it("TU27 - ritorna 404 se utente non trovato", async () => {
      const res = await request(app)
        .get("/api/v1/users/nonexistent")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/v1/users/:username", () => {
    const tempUser = { username: "todelete", password: "pwd1111", type: TEST_USERS.viewer.type };

    beforeAll(async () => {
      await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(tempUser);
    });

    it("TU28 - elimina un utente se admin", async () => {
      const res = await request(app)
        .delete(`/api/v1/users/${tempUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(204);
    });

    it("TU29 - ritorna 401 se manca il token", async () => {
      const res = await request(app).delete(`/api/v1/users/${tempUser.username}`);
      expect(res.status).toBe(401);
    });

    it("TU30 - ritorna 403 per utente non admin", async () => {
      const res = await request(app)
        .delete(`/api/v1/users/${TEST_USERS.operator.username}`)
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(403);
    });

    it("TU31 - ritorna 404 se utente non trovato", async () => {
      const res = await request(app)
        .delete(`/api/v1/users/unknownuser`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });
  });
});
