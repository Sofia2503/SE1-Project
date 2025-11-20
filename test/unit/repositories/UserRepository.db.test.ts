import { UserRepository } from "@repositories/UserRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { UserType } from "@models/UserType";
import { UserDAO } from "@dao/UserDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(UserDAO).clear();
});

describe("UserRepository: SQLite in-memory", () => {
  const repo = new UserRepository();

  describe("Create User", () =>{
    it("TU1 - Creazione utente andata a buon fine", async () => {
      const user = await repo.createUser("john", "pass123", UserType.Admin);
      expect(user).toMatchObject({
        username: "john",
        password: "pass123",
        type: UserType.Admin
      });
    
      const found = await repo.getUserByUsername("john");
      expect(found.username).toBe("john");
    });
  
    it("TU2 - Creazione utente genera conflitto", async () => {
      await repo.createUser("john", "pass123", UserType.Admin);
      await expect(
        repo.createUser("john", "anotherpass", UserType.Viewer)
      ).rejects.toThrow(ConflictError);
    });
  });

  describe("Get User", () =>{
    it("TU3 - Username utente non trovato -> NotFoundError", async () => {
      await expect(repo.getUserByUsername("ghost")).rejects.toThrow(
        NotFoundError
      );
    });
    it("TU4 - Username utente trovato", async () => {
      await repo.createUser("john", "pass123", UserType.Admin);
      const rest = await repo.getUserByUsername("john");

      expect(rest.username).toBe("john");
    });
  });

  describe("Get All Users", () =>{ 
    it("TU5 - Restituisce tutti gli utenti creati", async () => {
      await repo.createUser("john", "pass123", UserType.Admin);
      await repo.createUser("paolo", "pass123", UserType.Viewer);
      await repo.createUser("gianni", "pass123", UserType.Operator);


      const res = await repo.getAllUsers();

      expect(res).toHaveLength(3);
      expect(res[0].username).toBe("john");
      expect(res[0].type).toBe(UserType.Admin);
      expect(res[1].username).toBe("paolo");
      expect(res[1].type).toBe(UserType.Viewer);
      expect(res[2].username).toBe("gianni");
      expect(res[2].type).toBe(UserType.Operator);
    });

    it("TU6 - Restituisce array vuoto se non ci sono utenti", async () => {
      const res = await repo.getAllUsers();

      expect(res).toHaveLength(0);
    });
  });

  describe("Delete user", () =>{ 
    it("TU7 - Cancella utente correttamente", async () => {
      await repo.createUser("john", "pass123", UserType.Admin);
      await repo.deleteUser("john");

      await expect(repo.getUserByUsername("john")).rejects.toThrow(
      NotFoundError);
    });

    it("TU8 - Cancellazione utente: not found", async () => {
      await expect(repo.deleteUser("ghost")).rejects.toThrow(NotFoundError);
    });
  });
  
});
