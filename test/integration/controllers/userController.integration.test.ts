import * as userController from "@controllers/userController";
import { initializeTestDataSource, closeTestDataSource, TestDataSource } from "@test/setup/test-datasource";
import { UserDAO } from "@models/dao/UserDAO";
import { UserRepository } from "@repositories/UserRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UserType } from "@models/UserType";

describe("UserController full-stack integration", () => {
  beforeAll(async () => {
    await initializeTestDataSource();
  });

  afterAll(async () => {
    await closeTestDataSource();
  });

  beforeEach(async () => {
    // Clean users table
    await TestDataSource.getRepository(UserDAO).clear();
  });

  describe("createUser", () => {
    it("TU9 - inserisce un utente valido e lo recupera", async () => {
      const dto = { username: "alice", password: "pwd123", type: UserType.Operator };
      await userController.createUser(dto);

      const stored = await TestDataSource.getRepository(UserDAO).findOneBy({ username: dto.username });
      expect(stored).toBeDefined();
      expect(stored!.username).toBe(dto.username);
      expect(stored!.type).toBe(dto.type);
      
      const retrieved = await userController.getUser(dto.username);
      expect(retrieved).toEqual({ username: dto.username, type: dto.type });
    });

    it("TU10 - genera ConflictError se username già esiste", async () => {
      const dto = { username: "bob", password: "pwd456", type: UserType.Viewer };
      await userController.createUser(dto);
      await expect(userController.createUser(dto)).rejects.toBeInstanceOf(ConflictError);
    });
  });

  describe("getUser", () => {
    it("TU11 - ritorna NotFoundError se utente inesistente", async () => {
      await expect(userController.getUser("ghost")).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TU12 - ritorna il DTO corretto nascondendo la password", async () => {
      const dto = { username: "charlie", password: "secret", type: UserType.Admin };
      await userController.createUser(dto);

      const result = await userController.getUser(dto.username);
      expect(result).toEqual({ username: dto.username, type: dto.type });
      expect((result as any).password).toBeUndefined();
    });
  });

  describe("getAllUsers", () => {
    it("TU13 - restituisce array vuoto se non ci sono utenti", async () => {
      const all = await userController.getAllUsers();
      expect(all).toEqual([]);
    });

    it("TU14 - restituisce tutti gli utenti presenti", async () => {
      const users = [
        { username: "u1", password: "p1", type: UserType.Viewer },
        { username: "u2", password: "p2", type: UserType.Operator },
        { username: "u3", password: "p3", type: UserType.Admin },
      ];
      for (const u of users) {
        await userController.createUser(u);
      }

      const all = await userController.getAllUsers();
      expect(all).toHaveLength(users.length);
      expect(all).toEqual([
        { username: "u1", type: UserType.Viewer },
        { username: "u2", type: UserType.Operator },
        { username: "u3", type: UserType.Admin },
      ]);
    });
  });

  describe("deleteUser", () => {
    it("TU15 - cancella correttamente un utente esistente", async () => {
      const dto = { username: "toDelete", password: "123", type: UserType.Viewer };
      await userController.createUser(dto);

      await userController.deleteUser(dto.username);
      await expect(userController.getUser(dto.username)).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TU16 - genera NotFoundError se utente inesistente", async () => {
      await expect(userController.deleteUser("unknown")).rejects.toBeInstanceOf(NotFoundError);
    });
  });
});
