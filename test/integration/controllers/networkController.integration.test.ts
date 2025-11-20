import * as networkController from "@controllers/networkController";
import { initializeTestDataSource, closeTestDataSource, TestDataSource } from "@test/setup/test-datasource";
import { NetworkRepository } from "@repositories/NetworkRepository";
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

//Prima dell'esecuzione di ogni test elimino tutte le informazioni sui Network
beforeEach(async () => {
  await TestDataSource.getRepository(NetworkDAO).clear();
});


describe("NetworkController full-stack integration", () => {
  const networkRepo = new NetworkRepository();

  describe("createNetwork", () => {

    it("TN15 - Crea un Network inserendo tutti i parametri (anche quelli opzionali) --> 201", async () => {

      const net = await networkController.createNetwork({
        code: "NET-01", name: "Network 01", description: "descrizioneNetwork"
      })
      const all = await networkController.getAllNetworks();
      const networkCreated = await networkController.getNetwork("NET-01");

      expect(all).toHaveLength(1);
      expect(all[0]).toMatchObject({
        code: "NET-01",
        name: "Network 01",
        description: "descrizioneNetwork",
      });

      expect(networkCreated).toMatchObject({
        code: "NET-01",
        name: "Network 01",
        description: "descrizioneNetwork",
      });

    });

    it("TN16 - Crea un Network non inserendo i parametri opzionali (nome e descrizione) --> 201", async () => {
      const net = await networkController.createNetwork({
        code: "NET-01", name: "", description: ""
      })
      const all = await networkController.getAllNetworks();
      const networkCreated = await networkController.getNetwork("NET-01");

      expect(all).toHaveLength(1);
      expect(all[0]).toMatchObject({
        code: "NET-01",
        name: "",
        description: "",
      });

      expect(networkCreated).toMatchObject({
        code: "NET-01",
        name: "",
        description: "",
      });

    });


    it("TN17 - Prova a creare due Network con lo stesso networkCode --> 409", async () => {

        //Creo il primo Network
        const net1 = await networkController.createNetwork({
        code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
        })

        await expect(
        networkController.createNetwork({
        code: "NET-01", name: "Network 02", description: "descrizioneNetwork02"
        })
        ).rejects.toBeInstanceOf(ConflictError);

        const all = await networkController.getAllNetworks();

        expect(all).toHaveLength(1);

        expect(all[0]).toMatchObject({
        code: "NET-01",
        name: "Network 01",
        description: "descrizioneNetwork01",
        })

    });
    


  });

    describe("getAllNetworks", () => {

        it("TN18 - restituisce tutti i network creati --> 200", async () => {

            //Creo il primo Network
            await networkController.createNetwork({
            code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
            })

            //Creo il secondo Network
            await networkController.createNetwork({
            code: "NET-02", name: "Network 02", description: "descrizioneNetwork02"
            })
            
            const all = await networkController.getAllNetworks();

            expect(all).toHaveLength(2);
            expect(all[0]).toMatchObject({
            code: "NET-01",
            name: "Network 01",
            description: "descrizioneNetwork01",
            });
            expect(all[1]).toMatchObject({
            code: "NET-02",
            name: "Network 02",
            description: "descrizioneNetwork02",
            });

        });

        it("TN19 - restituisce array vuoto se non ci sono Network --> 200", async () => {
            const all = await networkController.getAllNetworks();
            expect(all).toEqual([]);
            expect(all).toHaveLength(0);
        });


    });

    describe("getNetwork", () => {
        it("TN20 - restituisce correttamente un network --> 200", async () => {
            await networkController.createNetwork({
                code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
            });

            const net = await networkController.getNetwork("NET-01");
            expect(net).toMatchObject({
            code: "NET-01",
            name: "Network 01",
            description: "descrizioneNetwork01",
            });

        });

        it("TN21 - restituisce NotFoundError se non esiste un Network con quel networkCode --> 404", async () => {
            //Riga opzionale, l'errore dovrebbe comparire lo stesso
            await networkController.createNetwork({
                code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
            });

            await expect(
                networkController.getNetwork("NET-02")
            ).rejects.toBeInstanceOf(NotFoundError);
        });


    });

    describe("updateNetwork", () => {
        it("TN22 - aggiorna correttamente un network (modificando tutti i campi) --> 204", async () => {
            const net = await networkController.createNetwork({
                code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
            });

            const updatedNetwork = await networkController.updateNetwork(
                "NET-01", "NET-02", "Network 02", "descrizioneNetwork02" 
            )

            const all = await networkController.getAllNetworks();
            
            //Controllo che non abbia creato un altro network
            expect(all).toHaveLength(1);

            expect(updatedNetwork).toMatchObject({
            code: "NET-02",
            name: "Network 02",
            description: "descrizioneNetwork02",
            });



        });

        it("TN23 - aggiorna correttamente un Network (cambiando SOLO name e description) oldCode = newCode --> 204", async () => {
            const net = await networkController.createNetwork({
                code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
            });

            const updatedNetwork = await networkController.updateNetwork(
                "NET-01", "NET-01", "Network 02", "descrizioneNetwork02" 
            )

            const all = await networkController.getAllNetworks();
            
            //Controllo che non abbia creato un altro network
            expect(all).toHaveLength(1);

            expect(updatedNetwork).toMatchObject({
            code: "NET-01",
            name: "Network 02",
            description: "descrizioneNetwork02",
            });
        });

        it("TN24 - restituisce ConflictError se il nuovo networkCode è già usato --> 409", async () => {
            const net1 = await networkController.createNetwork({
                code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
            });
            const net2 = await networkController.createNetwork({
                code: "NET-02", name: "Network 02", description: "descrizioneNetwork02"
            });
    
            await expect(
                networkController.updateNetwork(
                "NET-02", "NET-01", "Network 02", "descrizioneNetwork02")
            ).rejects.toBeInstanceOf(ConflictError)
        });

        it("TN25 - restituisce NotFoundError se non esiste nessuna Network con code=oldcode --> 404", async () => {
    
            await expect(
                networkController.updateNetwork(
                "NET-02", "NET-01", "Network 02", "descrizioneNetwork02")
            ).rejects.toBeInstanceOf(NotFoundError)
        });




    });

    describe("deleteNetwork", () => {
        it("TN26 - rimuove correttamente un network --> 204 e 404", async () => {
            const net = await networkController.createNetwork({
                code: "NET-01", name: "Network 01", description: "descrizioneNetwork01"
            });

            await networkController.deleteNetwork("NET-01");

            const all = await networkController.getAllNetworks();

            await expect(all).toHaveLength(0);

            await expect(
                networkController.getNetwork("NET-01")
            ).rejects.toBeInstanceOf(NotFoundError);

        });

        it("TN27 - restituisce NotFoundError se il Network non esiste --> 404", async () => {

            const net = await networkController.createNetwork({
                code: "NET-02", name: "Network 01", description: "descrizioneNetwork01"
            });

            await expect(
            networkController.deleteNetwork("NET-01")
            ).rejects.toBeInstanceOf(NotFoundError);
        });

    });

});
