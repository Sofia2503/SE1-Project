import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as userController from "@controllers/userController";
import { UserType } from "@models/UserType";
import { User as UserDTO } from "@dto/User";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { ConflictError } from "@models/errors/ConflictError";

jest.mock("@services/authService");
jest.mock("@controllers/userController");

describe("UserRoutes integrazione", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/v1/users", () => {
    it("TUM17 - restituisce tutti gli utenti con successo", async () => {
      const mockUsers: UserDTO[] = [
        { username: "admin", type: UserType.Admin },
        { username: "viewer", type: UserType.Viewer }
      ];

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getAllUsers as jest.Mock).mockResolvedValue(mockUsers);

      const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUsers);
      expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin]);
      expect(userController.getAllUsers).toHaveBeenCalled();
    });

    it("TUM18 - restituisce 401 se manca l'autenticazione", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Authorization header required");
      });

      const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", "");

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Authorization header required/);
    });

    it("TUM19 - restituisce 403 se diritti insufficienti", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", token);

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("TUM20 - restituisce 500 se il controller fallisce", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getAllUsers as jest.Mock).mockRejectedValue(new Error("Controller error"));

      const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", token);

      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Controller error/);
    });
  });

  describe("POST /api/v1/users", () => {
    it("TUM21 - crea un utente con successo", async () => {
      const newUser: UserDTO = { username: "newuser", password: "validPass123", type: UserType.Operator };
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.createUser as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send(newUser);

      expect(response.status).toBe(201);
      expect(userController.createUser).toHaveBeenCalledWith(expect.objectContaining(newUser));
    });

    it("TUM22 - restituisce 401 se manca l'autenticazione", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Authorization header required");
      });

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", "")
        .send({ username: "test", password: "pass", type: UserType.Admin });

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Authorization header required/);
    });

    it("TUM23 - restituisce 403 se diritti insufficienti", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send({ username: "blocked", password: "ValidPass123", type: UserType.Viewer });

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("TUM24 - restituisce 409 in caso di conflitto", async () => {
      const conflictUser: UserDTO = { username: "exists", password: "pass123", type: UserType.Admin };
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.createUser as jest.Mock).mockRejectedValue(new ConflictError("Username already exists"));

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send(conflictUser);

      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(/Username already exists/);
    });

    it("TUM25 - restituisce 500 se il controller fallisce", async () => {
      const newUser: UserDTO = { username: "erruser", password: "SomePass123", type: UserType.Operator };
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.createUser as jest.Mock).mockRejectedValue(new Error("Creation failed"));

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send(newUser);

      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Creation failed/);
    });
  });

  describe("GET /api/v1/users/:username", () => {
    it("TUM26 - restituisce dati utente con successo", async () => {
      const mockUser: UserDTO = { username: "user123", type: UserType.Operator };
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getUser as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get("/api/v1/users/user123")
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUser);
      expect(userController.getUser).toHaveBeenCalledWith("user123");
    });

    it("TUM27 - restituisce 401 se manca l'autenticazione", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Authorization header required");
      });

      const response = await request(app)
        .get("/api/v1/users/user123")
        .set("Authorization", "");

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Authorization header required/);
    });

    it("TUM28 - restituisce 500 se il controller fallisce", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getUser as jest.Mock).mockRejectedValue(new Error("Failure"));

      const response = await request(app)
        .get("/api/v1/users/user123")
        .set("Authorization", token);

      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Failure/);
    });
  });

  describe("DELETE /api/v1/users/:username", () => {
    it("TUM29 - elimina utente con successo", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.deleteUser as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete("/api/v1/users/user123")
        .set("Authorization", token);

      expect(response.status).toBe(204);
      expect(userController.deleteUser).toHaveBeenCalledWith("user123");
    });

    it("TUM30 - restituisce 401 se manca l'autenticazione", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Authorization header required");
      });

      const response = await request(app)
        .delete("/api/v1/users/user123")
        .set("Authorization", "");

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Authorization header required/);
    });

    it("TUM31 - restituisce 403 se diritti insufficienti", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .delete("/api/v1/users/user123")
        .set("Authorization", token);

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("TUM32 - restituisce 500 se il controller fallisce", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.deleteUser as jest.Mock).mockRejectedValue(new Error("Delete error"));

      const response = await request(app)
        .delete("/api/v1/users/user123")
        .set("Authorization", token);

      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Delete error/);
    });
  });

  describe("Servizio di autenticazione", () => {
    
    const realAuth = jest.requireActual("@services/authService");
    const jwt = require('jsonwebtoken');
    const { UserRepository } = require('@repositories/UserRepository');

    afterEach(() => {
      jest.resetAllMocks();
    });

    it("TUM33 - lancia UnauthorizedError se manca header (undefined)", async () => {
      await expect(realAuth.processToken(undefined))
      .rejects
      .toThrow(new UnauthorizedError("Unauthorized: No token provided"));
    });

    it("TUM34 - lancia UnauthorizedError per formato header non valido", async () => {
      
      await expect(realAuth.processToken("BearerNoSpace"))
        .rejects
        .toThrow(new UnauthorizedError("Unauthorized: Invalid token format"));
    });

    it("TUM35 - lancia UnauthorizedError quando user non trovato", async () => {
      
      jest.spyOn(jwt, 'verify').mockReturnValue({ username: 'ghost', type: UserType.Admin });
      
      jest.spyOn(UserRepository.prototype, 'getUserByUsername').mockRejectedValue(new Error('DB miss'));

      const header = "Bearer valid.jwt.token";
      await expect(realAuth.processToken(header, []))
        .rejects
        .toThrow(new UnauthorizedError("Unauthorized: user ghost not found"));
    });
  });
});
