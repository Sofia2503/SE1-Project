// __tests__/authService.getToken.test.ts

import { getToken } from "@controllers/authController"; // o il path corretto al tuo service
import { UserRepository } from "@repositories/UserRepository";
import { generateToken } from "@services/authService";
import { createTokenDTO, createUserDTO } from "@services/mapperService";
import { UnauthorizedError } from "@errors/UnauthorizedError";
import { UserType } from "@models/UserType";

jest.mock("@repositories/UserRepository");
jest.mock("@services/authService");
jest.mock("@services/mapperService");

describe("getToken", () => {
  const fakeUserDto = { username: "alice", password: "secret" };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("TAUM1 - risolve con un TokenDTO se password corretta", async () => {
    // 1) il repo restituisce un DAO con la stessa password
    const userDao = { username: "alice", password: "secret", type: UserType.Admin };
    (UserRepository as jest.MockedClass<typeof UserRepository>)
      .prototype.getUserByUsername
      .mockResolvedValue(userDao);

    // 2) generateToken restituisce un payload finto
    const rawToken = { sub: "alice", iat: 123456 };
    (generateToken as jest.Mock).mockReturnValue(rawToken);

    // 3) createTokenDTO avvolge il payload nel DTO finale
    const tokenDto = { token: "JWT.FAKE.TOKEN" };
    (createTokenDTO as jest.Mock).mockReturnValue(tokenDto);

    const result = await getToken(fakeUserDto);

    expect(result).toBe(tokenDto);

    // Verifichiamo che createUserDTO sia stato chiamato con i campi giusti
    expect(createUserDTO).toHaveBeenCalledWith("alice", "admin", "secret");

    // E che generateToken e createTokenDTO abbiano ricevuto il corretto intermedio
    expect(generateToken).toHaveBeenCalledWith(
      (createUserDTO as jest.Mock).mock.results[0].value
    );
    expect(createTokenDTO).toHaveBeenCalledWith(rawToken);
  });

  it("TAUM2 - rigetta con UnauthorizedError se la password non combacia", async () => {
    const userDao = { username: "alice", password: "different", type: UserType.Viewer };
    (UserRepository as jest.MockedClass<typeof UserRepository>)
      .prototype.getUserByUsername
      .mockResolvedValue(userDao);

    await expect(getToken(fakeUserDto)).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getToken(fakeUserDto))
      .rejects
      .toThrow("Invalid password");
  });

  it("TAUM3 - propaga errori se getUserByUsername fallisce", async () => {
    const dbError = new Error("DB offline");
    (UserRepository as jest.MockedClass<typeof UserRepository>)
      .prototype.getUserByUsername
      .mockRejectedValue(dbError);

    await expect(getToken(fakeUserDto)).rejects.toBe(dbError);
  });

  it("TAUM4 - propaga errori imprevisti di mapping o token", async () => {
    const userDao = { username: "alice", password: "secret", type: UserType.Admin };
    (UserRepository as jest.MockedClass<typeof UserRepository>)
      .prototype.getUserByUsername
      .mockResolvedValue(userDao);
    (generateToken as jest.Mock).mockImplementation(() => { throw new Error("JWT fail"); });

    await expect(getToken(fakeUserDto))
      .rejects
      .toThrow("JWT fail");
  });
});
