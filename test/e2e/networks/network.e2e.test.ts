import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as networkController from "@controllers/networkController";
import { UserType } from "@models/UserType";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { initializeTestDataSource, closeTestDataSource, TestDataSource } from "@test/setup/test-datasource";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { generateToken } from "@services/authService";
import { UserRepository } from "@repositories/UserRepository";

const TEST_USERS = {
  admin: { username: "admin", password: "adminpassword", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpassword",
    type: UserType.Operator
  },
  viewer: { username: "viewer", password: "viewerpassword", type: UserType.Viewer }
};

describe("NetworkRoutes integration", () => {
    let token:string;

    beforeAll(async () => {
        await initializeTestDataSource();

        // creo un utente per ogni tipologia
        const repo = new UserRepository();
        await repo.createUser(
            TEST_USERS.admin.username,
            TEST_USERS.admin.password,
            TEST_USERS.admin.type
        );
        await repo.createUser(
            TEST_USERS.operator.username,
            TEST_USERS.operator.password,
            TEST_USERS.operator.type
        );
        await repo.createUser(
            TEST_USERS.viewer.username,
            TEST_USERS.viewer.password,
            TEST_USERS.viewer.type
        );
        // genero il token per admin
        // token = generateToken(TEST_USERS.admin);
    });
    afterAll(async () => {
        await closeTestDataSource();
    });
    beforeEach(async () => {
        //Resetto ad ogni test il dataSource
        await TestDataSource.getRepository(NetworkDAO).clear();

        token = ""; // Resetto il token ogni volta, voglio testare l'autorizzazione dei singoli utenti ad ogni test
    });

    describe("getAllNetworks", () => {
        const networkRepo = new NetworkRepository();

        it("TN28 - GET /networks → 200 + body (Admin user)", async () => {
            token = generateToken(TEST_USERS.admin);
            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const net02 = await networkRepo.createNetwork("NET-02", "Network02", "descrizioneNetwork02");        
            const res = await request(app)
              .get("/api/v1/networks")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(2);
            expect(res.body).toEqual([
                expect.objectContaining({ code: "NET-01", name: "Network01", description: "descrizioneNetwork01" }),
                expect.objectContaining({ code: "NET-02", name: "Network02", description: "descrizioneNetwork02" })
            ]);
        });
        
        it("TN29 - GET /networks → 200 + body (Operator user)", async () => {
            token = generateToken(TEST_USERS.operator);
            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const net02 = await networkRepo.createNetwork("NET-02", "Network02", "descrizioneNetwork02");        
            const res = await request(app)
              .get("/api/v1/networks")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(2);
            expect(res.body).toEqual([
                expect.objectContaining({ code: "NET-01", name: "Network01", description: "descrizioneNetwork01" }),
                expect.objectContaining({ code: "NET-02", name: "Network02", description: "descrizioneNetwork02" })
            ]);
        });

        it("TN30 - GET /networks → 200 + body (Viewer user)", async () => {
            token = generateToken(TEST_USERS.viewer);
            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const net02 = await networkRepo.createNetwork("NET-02", "Network02", "descrizioneNetwork02");        
            const res = await request(app)
              .get("/api/v1/networks")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(2);
            expect(res.body).toEqual([
                expect.objectContaining({ code: "NET-01", name: "Network01", description: "descrizioneNetwork01" }),
                expect.objectContaining({ code: "NET-02", name: "Network02", description: "descrizioneNetwork02" })
            ]);
        });



        it("TN31 - GET /networks/ → 401 Unauthorized (Token non valido)", async () => {
            //Provo a passargli un token non valido
            token = "";
            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const res = await request(app)
              .get("/api/v1/networks")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(401);
        });

        it("TN32 - GET /networks/ → 401 Unauthorized (Token non generato)", async () => {
            //Non passo nessun token
            //token = generateToken(TEST_USERS.viewer);
            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const res = await request(app)
              .get("/api/v1/networks");
        
            expect(res.status).toBe(401);
        });

        it("TN33 - GET /networks → 200 array vuoto (nessun network)", async () => {
            token = generateToken(TEST_USERS.admin);

            const res = await request(app)
              .get("/api/v1/networks")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(0);
            expect(res.body).toEqual([]); 
        });

    });

    describe("getNetworByCode", () => {
        const networkRepo = new NetworkRepository();

        it("TN34 - GET /networks/:networkCode → 200 + body (Admin user)", async () => {
            token = generateToken(TEST_USERS.admin);

            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const net02 = await networkRepo.createNetwork("NET-02", "Network02", "descrizioneNetwork02");

        
            const res = await request(app)
                .get("/api/v1/networks/NET-01")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body.code).toBe("NET-01");

            const res2 = await request(app)
                .get("/api/v1/networks/NET-02")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res2.status).toBe(200);
            expect(res2.body.code).toBe("NET-02");
        });

        it("TN35 - GET /networks/:networkCode → 200 + body (Operator user)", async () => {
            token = generateToken(TEST_USERS.operator);

            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const net02 = await networkRepo.createNetwork("NET-02", "Network02", "descrizioneNetwork02");

        
            const res = await request(app)
                .get("/api/v1/networks/NET-01")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body.code).toBe("NET-01");

            const res2 = await request(app)
                .get("/api/v1/networks/NET-02")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res2.status).toBe(200);
            expect(res2.body.code).toBe("NET-02");
        });

        it("TN36 - GET /networks/:networkCode → 200 + body (viewer user)", async () => {
            token = generateToken(TEST_USERS.viewer);

            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");
            const net02 = await networkRepo.createNetwork("NET-02", "Network02", "descrizioneNetwork02");

        
            const res = await request(app)
                .get("/api/v1/networks/NET-01")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body.code).toBe("NET-01");

            const res2 = await request(app)
                .get("/api/v1/networks/NET-02")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res2.status).toBe(200);
            expect(res2.body.code).toBe("NET-02");
        });

        it("TN37 - GET /networks/:networkCode/ → 401 (Token non valido)", async () => {
            token = "";

            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");

        
            const res = await request(app)
                .get("/api/v1/networks/NET-01/")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(401);
        });

        it("TN38 - GET /networks/:networkCode/ → 401 (Token non generato)", async () => {
            
            //Non genero nessun token
            //token = generateToken(TEST_USERS.admin);
            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");

        
            const res = await request(app)
                .get("/api/v1/networks/NET-01/");
        
            expect(res.status).toBe(401);
        });

        it("TN39 - GET /networks/:networkCode/ → 404 (Network Not Found)", async () => {
            token = generateToken(TEST_USERS.admin);

            const net01 = await networkRepo.createNetwork("NET-01", "Network01", "descrizioneNetwork01");

        
            const res = await request(app)
                .get("/api/v1/networks/NET-02/")
                .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(404);
        });

    });

    describe("Create Network", () => {
        const networkRepo = new NetworkRepository();

        it("TN40 - POST /networks → 201 Created (admin user)", async () => {

          const token = generateToken(TEST_USERS.admin);
        
          const payload = {
            code:  "NET-01",
            name:        "Network01",
            description: "description01"
          };
      
          const res = await request(app)
            .post(`/api/v1/networks`)
            .set("Authorization", `Bearer ${token}`)
            .send(payload);
      
          expect(res.status).toBe(201);
        });

        it("TN41 - POST /networks → 201 Created (operator user)", async () => {

          const token = generateToken(TEST_USERS.operator);
        
          const payload = {
            code:  "NET-01",
            name:        "Network01",
            description: "description01"
          };
      
          const res = await request(app)
            .post(`/api/v1/networks`)
            .set("Authorization", `Bearer ${token}`)
            .send(payload);
      
          expect(res.status).toBe(201);
        });
      
        it("TN42 - POST /networks → 400 BadRequest (validation fail)", async () => {
         
          const token = generateToken(TEST_USERS.admin);
          
          //Passo un networkCode invalido (lunghezza < 1)
          const payload01 = {
            code:  "",
            name:        "Network01",
            description: "description01"
          };
          const res = await request(app)
            .post(`/api/v1/networks`)
            .set("Authorization", `Bearer ${token}`)
            .send(payload01);
        
          expect(res.status).toBe(400);
        });
    
        it("TN43 - POST /networks → 401 Unauthorized (token non generato)", async () => {

          const payload01 = {
            code:  "NET-01",
            name:        "Network01",
            description: "description01"
          };
          const res = await request(app)
            .post(`/api/v1/networks`)
            .send(payload01);
        
          expect(res.status).toBe(401);
        });

        it("TN44 - POST /networks → 401 Unauthorized (token non valido)", async () => {

          token = "";

          const payload01 = {
            code:  "NET-01",
            name:        "Network01",
            description: "description01"
          };
          const res = await request(app)
            .post(`/api/v1/networks`)
            .send(payload01)
            .set("Authorization", `Bearer ${token}`);
        
          expect(res.status).toBe(401);
        });
    
        it("TN45 - POST /networks → 403 Insufficient rights (viewer user)", async () => {

          const token = generateToken(TEST_USERS.viewer);
        

          const payload01 = {
            code:  "NET-01",
            name:        "Network01",
            description: "description01"
          };
          const res = await request(app)
            .post(`/api/v1/networks`)
            .set("Authorization", `Bearer ${token}`)
            .send(payload01);
        
          expect(res.status).toBe(403);
        });

        it("TN46 - POST /networks/ → 409 Conflict (due network con lo stesso code)", async () => {

          const token = generateToken(TEST_USERS.admin);
        
          const payload01 = {
            code:  "NET-01",
            name:        "Network01",
            description: "description01"
          };

          const payload02 = {
            code:  "NET-01",
            name:        "Network02",
            description: "description02"
          };
      
          await request(app)
            .post(`/api/v1/networks`)
            .set("Authorization", `Bearer ${token}`)
            .send(payload01);

          // provo a creare un Network con un code giá esistente
          const res = await request(app)
            .post(`/api/v1/networks`)
            .set("Authorization", `Bearer ${token}`)
            .send(payload02);
        
          expect(res.status).toBe(409);
          expect(res.body.message).toMatch(/already exists/);
        });
        
    });

    describe("Update Network", () => {
        const networkRepo = new NetworkRepository();

        it("TN47 - PATCH /networks/:networkCode → 204 (admin user)", async () => {
            const net = await networkRepo.createNetwork("NET-01", "Network01", "description01");
        
            const token = generateToken(TEST_USERS.admin);

            const payload = {
              code:   "NET-01",       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(204);
        
            const getRes = await request(app)
              .get(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`);
            expect(getRes.status).toBe(200);
            expect(getRes.body).toMatchObject({
              code:  "NET-01",
              name:        "NewName",
              description: "NewDescription"
            });

        });

        it("TN48 - PATCH /networks/:networkCode → 204 (operator user)", async () => {
            const net = await networkRepo.createNetwork("NET-01", "Network01", "description01");
        
            const token = generateToken(TEST_USERS.operator);

            const payload = {
              code:   "NET-01",       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(204);
        
            const getRes = await request(app)
              .get(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`);
            expect(getRes.status).toBe(200);
            expect(getRes.body).toMatchObject({
              code:  "NET-01",
              name:        "NewName",
              description: "NewDescription"
            });
        });

        it("TN49 - PATCH cambiando (anche) il networkCode → 204", async () => {
            const net = await networkRepo.createNetwork("NET-01", "Network01", "description01");
            const token = generateToken(TEST_USERS.admin);

            // cambio il networkCode
            const payload = {
              code:   "NET-02",     
              name:         "Network01",     
              description:  "description01"
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(204);
        
            // non mi aspetto di trovare un network con il vecchio networkcode
            await request(app)
              .get(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .expect(404);
        
            // mi aspetto di trovare il network patchato con il nuovo code
            const getNew = await request(app)
              .get(`/api/v1/networks/NET-02`)
              .set("Authorization", `Bearer ${token}`);
        
            expect(getNew.status).toBe(200);
            expect(getNew.body).toMatchObject({
              code:  "NET-02",
              name:        "Network01",
              description: "description01"
            });
            
            //Mi aspetto di trovare un solo network
            const all = await request(app)
              .get(`/api/v1/networks`)
              .set("Authorization", `Bearer ${token}`);

            expect(all.body).toHaveLength(1);
            expect(all.body[0]).toMatchObject({
              code:  "NET-02",
              name:        "Network01",
              description: "description01"
            });

        });

        it("TN50 - PATCH /networks/:networkCode → 400 BadRequest (validation fail)", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");
            const token = generateToken(TEST_USERS.admin);
        
            //Inserisco un networkCode invalido (stringa vuota)
            const payload = {
              code:   "",       
              name:         "NewName",   
              description:  "NewDescription"
            };

            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload); 

            expect(res.status).toBe(400);
        });

        it("TN51 - PATCH /networks/:networkCode → 401 (token non valido)", async () => {
            const net = await networkRepo.createNetwork("NET-01", "Network01", "description01");
        
            const token = "";

            const payload = {
              code:   "NET-01",       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(401);
        
        });

        it("TN52 - PATCH /networks/:networkCode → 401 (token non generato)", async () => {
            const net = await networkRepo.createNetwork("NET-01", "Network01", "description01");
        
            //const token = generateToken(TEST_USERS.admin);
      
            const payload = {
              code:   "NET-01",       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .send(payload);
        
            expect(res.status).toBe(401);
        
        });

        it("TN53 - PATCH /networks/:networkCode → 403 Insufficient rights", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");

            const token = generateToken(TEST_USERS.viewer); // genero token con viewer

            const payload = {
              code:   "NET-01",       
              name:         "NewName",   
              description:  "NewDescription"
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(403); // soltanto Admin e Operator possono modificare un network
        });

        it("TN54 - PATCH /networks/:networkCode → 404 (non esiste nessun network con code nel database)", async () => {
           
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");

            const token = generateToken(TEST_USERS.admin);

            
            const res = await request(app)
              .patch(`/api/v1/networks/NET-02`)
              .set("Authorization", `Bearer ${token}`)
              .send({
                code:   "NET-02",
                name:         "Network02",
                description:  "Network02"
              });
          
            expect(res.status).toBe(404);

        });

        it("TN55 - PATCH cambiando il networkCode → 409 Conflict se già esiste un altro network con quel code", async () => {
           
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");
            const net2 = await networkRepo.createNetwork("NET-02", "Network02", "description02");

            const token = generateToken(TEST_USERS.admin);

            
            const res = await request(app)
              .patch(`/api/v1/networks/NET-01`)
              .set("Authorization", `Bearer ${token}`)
              .send({
                code:   "NET-02",
                name:         "Network01",
                description:  "Network01"
              });
          
            expect(res.status).toBe(409);

        });

    });

    describe("Delete network", () => {
        const networkRepo = new NetworkRepository();

        it("TN56 - DELETE /networks/:networkCode → 204 (admin user) ", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");
            const token = generateToken(TEST_USERS.admin);

            const res = await request(app)
            .delete(`/api/v1/networks/NET-01`)
            .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(204);

            // Verifico che il network non esista piú
            await request(app)
            .get(`/api/v1/networks/NET-01`)
            .set("Authorization", `Bearer ${token}`)
            .expect(404);
        });

        it("TN57 - DELETE /networks/:networkCode → 204 (operator user) ", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");
            const token = generateToken(TEST_USERS.operator);

            const res = await request(app)
            .delete(`/api/v1/networks/NET-01`)
            .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(204);

            // Verifico che il network non esista piú
            await request(app)
            .get(`/api/v1/networks/NET-01`)
            .set("Authorization", `Bearer ${token}`)
            .expect(404);
        });

        it("TN58 - DELETE /networks/:networkCode → 401 Unauthorized (token non valido)", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");

            const token = "";
            const res = await request(app)
            .delete(`/api/v1/networks/NET-01`)
            .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(401);
        });

        it("TN59 - DELETE /networks/:networkCode → 401 Unauthorized (token non generato)", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");

            //const token = "";
            const res = await request(app)
            .delete(`/api/v1/networks/NET-01`);

            expect(res.status).toBe(401);
        });

        it("TN60 - DELETE /networks/:networkCode → 403 Insufficient rights (viewer user)", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");
            const token = generateToken(TEST_USERS.viewer);

            const res = await request(app)
            .delete(`/api/v1/networks/NET-01`)
            .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(403); // Viewer non possono eliminare i network
        });

        it("TN61 - DELETE /networks/:networkCode → 404 NotFound (network non esistente)", async () => {
            const net1 = await networkRepo.createNetwork("NET-01", "Network01", "description01");
            const token = generateToken(TEST_USERS.admin);

            const res = await request(app)
            .delete(`/api/v1/networks/NET-02`)
            .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(404);
        });
        
    });

});