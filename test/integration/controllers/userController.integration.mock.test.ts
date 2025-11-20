import * as userController from "@controllers/userController";
import { UserRepository } from "@repositories/UserRepository";
import { UserType } from "@models/UserType";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UserDAO } from "@models/dao/UserDAO";

jest.mock("@repositories/UserRepository");

describe("UserController", () => {
  const fakeDAO = {
    username: "john",
    password: "pass123",
    type: UserType.Admin,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createUser", () => {
    it("TUM9 - Creazione utente andata a buon fine", async () => {
      const mockCreate = jest.fn();
      (UserRepository as jest.Mock).mockImplementation(() => ({
        createUser: mockCreate
      }));

      const dto = { username: "newuser", password: "1234", type: UserType.Admin };
      await userController.createUser(dto);

      expect(mockCreate).toHaveBeenCalledWith("newuser", "1234", UserType.Admin);
    });
  });

  describe("getUser", () => {
    it("TUM10 - Username utente non trovato -> NotFoundError", async () => {
      (UserRepository as jest.Mock).mockImplementation(() => ({
        getUserByUsername: jest.fn().mockRejectedValue(new NotFoundError("not found")),
      }));

      await expect(userController.getUser("ghost")).rejects.toBeInstanceOf(NotFoundError);
    });

    it("TUM11 - Username utente trovato", async () => {
      (UserRepository as jest.Mock).mockImplementation(() => ({
        getUserByUsername: jest.fn().mockResolvedValue(fakeDAO),
      }));

      const result = await userController.getUser("john");
      expect(result).toEqual({
        username: "john",
        type: UserType.Admin,
      });
      expect(result).not.toHaveProperty("password");
    });
  });

  describe("getAllUsers", () => {
    it("TUM12 - Restituisce tutti gli utenti creati", async () => {
      const daos = [
        { username: "john", password: "p", type: UserType.Admin },
        { username: "paolo", password: "p", type: UserType.Viewer },
        { username: "gianni", password: "p", type: UserType.Operator },
      ];
      (UserRepository as jest.Mock).mockImplementation(() => ({
        getAllUsers: jest.fn().mockResolvedValue(daos),
      }));

      const res = await userController.getAllUsers();
      expect(res).toHaveLength(3);
      expect(res).toEqual([
        { username: "john", type: UserType.Admin },
        { username: "paolo", type: UserType.Viewer },
        { username: "gianni", type: UserType.Operator },
      ]);
    });

    it("TUM13 - Restituisce array vuoto se non ci sono utenti", async () => {
      (UserRepository as jest.Mock).mockImplementation(() => ({
        getAllUsers: jest.fn().mockResolvedValue([]),
      }));

      const res = await userController.getAllUsers();
      expect(res).toHaveLength(0);
    });
  });

  describe("deleteUser", () => {
    it("TUM14 - Cancella utente correttamente", async () => {
      const mockDelete = jest.fn();
      (UserRepository as jest.Mock).mockImplementation(() => ({
        deleteUser: mockDelete
      }));

      await userController.deleteUser("targetuser");

      expect(mockDelete).toHaveBeenCalledWith("targetuser");
    });

    it("TUM15 - Cancellazione utente: not found", async () => {
      (UserRepository as jest.Mock).mockImplementation(() => ({
        deleteUser: jest.fn().mockRejectedValue(new NotFoundError("not found")),
      }));

      await expect(userController.deleteUser("ghost")).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  it("TUM16 - get User: mapperService integration", async () => {
    const fakeUserDAO: UserDAO = {
      username: "testuser",
      password: "secret",
      type: UserType.Operator
    };

    const expectedDTO = {
      username: fakeUserDAO.username,
      type: fakeUserDAO.type
    };

    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockResolvedValue(fakeUserDAO)
    }));

    const result = await userController.getUser("testuser");

    expect(result).toEqual({
      username: expectedDTO.username,
      type: expectedDTO.type
    });
    expect(result).not.toHaveProperty("password");
  });
});
