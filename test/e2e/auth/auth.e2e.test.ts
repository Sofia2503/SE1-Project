// __tests__/e2e/auth.e2e.test.ts

import request from "supertest";
import { app } from "@app";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("Auth E2E Tests", () => {
  beforeAll(async () => {
    await beforeAllE2e();
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("POST /api/v1/auth", () => {
    it("TAU7 - restituisce token per credenziali valide (admin)", async () => {
      const res = await request(app)
        .post("/api/v1/auth")
        .send({
          username: TEST_USERS.admin.username,
          password: TEST_USERS.admin.password
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("token");
      expect(typeof res.body.token).toBe("string");
      expect(res.body.token.split(".")).toHaveLength(3);
    });

    it("TAU8 - restituisce 401 Unauthorized se manca la password", async () => {
      const res = await request(app)
        .post("/api/v1/auth")
        .send({ username: TEST_USERS.admin.username });
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("message");
      expect(res.body.message).toMatch(/invalid password/i);
    });

    it("TAU9 - restituisce 401 Unauthorized se password sbagliata", async () => {
      const res = await request(app)
        .post("/api/v1/auth")
        .send({
          username: TEST_USERS.admin.username,
          password: "wrong-password"
        });
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("message");
      expect(res.body.message).toMatch(/invalid password/i);
    });

    it("TAU10 - restituisce 404 Not Found se utente inesistente", async () => {
      const res = await request(app)
        .post("/api/v1/auth")
        .send({
          username: "doesnotexist",
          password: "whatever"
        });
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("message");
      expect(res.body.message).toMatch(/not found/i);
    });
  });
});
