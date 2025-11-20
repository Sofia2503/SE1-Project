import { NetworkRepository } from "@repositories/NetworkRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { UserType } from "@models/UserType";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { BadRequest } from "express-openapi-validator/dist/openapi.validator";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("NetworkRepository", () => {
    const networkRepo = new NetworkRepository();

    describe("create network", () => {
        it("TN1 - Network creato con successo --> 201", async () => {
            const network = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );

            expect(network).toMatchObject({
                code: "NET-01",
                name: "Network01",
                description: "Description01",
            });

            const find = await networkRepo.getNetworkByCode("NET-01");

            expect(find.code).toBe("NET-01");
        });

        it("TN2 - creazione Network con name e description opzionali --> 201", async () => {
            const network = await networkRepo.createNetwork(
                "NET-01",
                "",
                ""
            );

            const found = await networkRepo.getNetworkByCode("NET-01");
            expect(found.code).toBe("NET-01");
        });

        it("TN3 - NetworkCode gia' esistente -> ConflictError 409", async () => {
            const network = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );

            await expect(networkRepo.createNetwork(
                "NET-01",
                "Network02",
                "Description02"
            )).rejects.toThrow(ConflictError);
        });
    });

    describe("getAllNetworks", () => {
        it("TN4 - Restituisce tutti i networks --> 200", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );
            const network2 = await networkRepo.createNetwork(
                "NET-02",
                "Network02",
                "Description02"
            );

        
            const found = await networkRepo.getAllNetworks();
        
            expect(found).toHaveLength(2);
            expect(found[0]).toMatchObject({
                code: "NET-01",
                name: "Network01",
                description: "Description01"
            });
             expect(found[1]).toMatchObject({
                code: "NET-02",
                name: "Network02",
                description: "Description02"
            });
        });


        it("TN5 - Restituisce un array di network vuoto --> 200", async () => {

            // dovrei ottenere un array vuoto
            const found = await networkRepo.getAllNetworks();
            expect(found).toEqual([]);
        });

    });

    describe("getNetworkByCode", () => {
      it("TN6 - Restituisce network correttamente --> 200", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );

            const found = await networkRepo.getNetworkByCode("NET-01")
            expect(found.code).toBe("NET-01");
      });

      it("TN7 - NetworkCode del network non trovato -> NotFoundError 404", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );


            // Inserisco NetworkCode non presente, mi aspetto NotFoundError
            await expect(networkRepo.getNetworkByCode("NET-02")).rejects.toThrow(NotFoundError);
      });

    });

    describe("updateNetwork", () => {
        it("TN8 - Aggiorna nome, descrizione e code del network --> 204", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );
          const updated = await networkRepo.updateNetwork(
            "NET-01",
            "NET-02",
            "New Name",
            "New Desc",
            
          );

          // ogni campo viene aggiornato
          expect(updated.code).toBe("NET-02");
          expect(updated.name).toBe("New Name");
          expect(updated.description).toBe("New Desc");
        });
        
        
        it("TN9 - Aggiorna solo nome e descrizione del network (networkCode invariato) --> 204", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );

            const updated = await networkRepo.updateNetwork(
              "NET-01",
              "NET-01",
              "New Name",
              "New Desc"
            );
            // il networkCode non cambia
            expect(updated.code).toBe("NET-01");
            expect(updated.name).toBe("New Name");
            expect(updated.description).toBe("New Desc");
        });

        it("TN10 - nuovo NetworkCode già esistente --> ConflictError 409", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );
            const network2 = await networkRepo.createNetwork(
                "NET-02",
                "Network02",
                "Description02"
            );
            await expect(
              networkRepo.updateNetwork("NET-01", "NET-02", "name", "desc")
            ).rejects.toThrow(ConflictError);
        });

        it("TN11 - networkCode nuovo come undefined -> Aggiorna solo nome e descrizione --> 204", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );  

            const updated = await networkRepo.updateNetwork(
              "NET-01",
              undefined,
              "New Name",
              "New Desc",
            );
            // NetworkCode uguale al precedente
            expect(updated.code).toBe("NET-01");
            expect(updated.name).toBe("New Name");
            expect(updated.description).toBe("New Desc");
        });

        it("TN12 - Network non trovato → NotFoundError 404", async () => {

            await expect(
              networkRepo.updateNetwork("NET-01", "NET-02", "name", "description")
            ).rejects.toThrow(NotFoundError);
        });

    });

    describe("deleteNetwork", () => {
        it("TN13 - Cancella network --> 204", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );   

            const network2 = await networkRepo.createNetwork(
                "NET-02",
                "Network02",
                "Description02"
            );

            // cancello il network
            await networkRepo.deleteNetwork("NET-01"); 

            await expect(networkRepo.getNetworkByCode("NET-01")).rejects.toThrow(NotFoundError);


            const found = await networkRepo.getNetworkByCode("NET-02");
            expect(found.code).toBe("NET-02");
        });
        
        it("TN14 - Network non esistente → NotFoundError 404", async () => {
            const network1 = await networkRepo.createNetwork(
                "NET-01",
                "Network01",
                "Description01"
            );

            await expect(
              networkRepo.deleteNetwork("NET-02")
            ).rejects.toThrow(NotFoundError);
        });
        
    });
});

