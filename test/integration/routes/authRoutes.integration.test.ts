import request from "supertest";
import { app } from "@app";
import * as authController from "@controllers/authController";
import { User as UserDTO } from "@dto/User";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";

jest.mock("@controllers/authController");

describe("AuthRoutes integrazione", () => {
  const credentials: UserDTO = {
    username: "alice",
    password: "secret123"
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/v1/auth", () => {
    it("TAU4 - restituisce token con credenziali valide", async () => {
      const fakeToken = { token: "jwt-token" };
      (authController.getToken as jest.Mock).mockResolvedValue(fakeToken);

      const res = await request(app)
        .post("/api/v1/auth")
        .send(credentials);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(fakeToken);
      expect(authController.getToken).toHaveBeenCalledWith(expect.objectContaining(credentials));
    });

    it("TAU5 - 401 se credenziali errate", async () => {
      (authController.getToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Invalid credentials");
      });

      const res = await request(app)
        .post("/api/v1/auth")
        .send({ username: "alice", password: "wrong" });

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Invalid credentials/);
    });

    it("TAU6 - 500 se il controller fallisce inaspettatamente", async () => {
      (authController.getToken as jest.Mock).mockRejectedValue(new Error("Unexpected"));

      const res = await request(app)
        .post("/api/v1/auth")
        .send(credentials);

      expect(res.status).toBe(500);
      expect(res.body.message).toMatch(/Unexpected/);
    });
  });
});
