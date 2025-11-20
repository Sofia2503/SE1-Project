// __tests__/authController.getToken.int.test.ts

import jwt from "jsonwebtoken";
import { getToken } from "@controllers/authController";
import { UserRepository } from "@repositories/UserRepository";
import { UserDAO } from "@dao/UserDAO";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { SECRET_KEY } from "@config";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";

describe("Integration – authController.getToken (TestDataSource)", () => {
  let userRepo: UserRepository;

  beforeAll(async () => {
    await initializeTestDataSource();          
    userRepo = new UserRepository();           
  });

  afterAll(async () => {
    await closeTestDataSource();               
  });

  beforeEach(async () => {
    await TestDataSource.getRepository(UserDAO).clear();
  });

  it("TAU1 – restituisce un TokenDTO valido se credenziali corrette", async () => {
    // seed: creiamo un utente Admin
    await userRepo.createUser("alice", "secret123", UserType.Admin);

    const result = await getToken({ username: "alice", password: "secret123" });

    expect(result).toHaveProperty("token");
    const payload = jwt.verify(result.token, SECRET_KEY) as any;
    expect(payload.username).toBe("alice");
    expect(payload.type).toBe(UserType.Admin);
    expect(typeof payload.iat).toBe("number");
    expect(typeof payload.exp).toBe("number");
  });

  it("TAU2 – solleva UnauthorizedError se password sbagliata", async () => {
    await userRepo.createUser("bob", "pwd456", UserType.Operator);

    await expect(
      getToken({ username: "bob", password: "wrongpwd" })
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("TAU3 – solleva errore se utente non esiste", async () => {
    await expect(
      getToken({ username: "nobody", password: "irrelevant" })
    ).rejects.toThrow(/not found/i);
  });
});
