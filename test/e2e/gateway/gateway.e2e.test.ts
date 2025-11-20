import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import * as networkController from "@controllers/networkController";
import { UserType } from "@models/UserType";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { initializeTestDataSource, closeTestDataSource, TestDataSource } from "@test/setup/test-datasource";

import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { generateToken } from "@services/authService";
import { UserRepository } from "@repositories/UserRepository";
import { SensorDAO } from "@models/dao/SensorDAO";
import { SensorRepository } from "@repositories/SensorRepository";

const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpass",
    type: UserType.Operator
  },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer }
};

describe("GatewayRoutes integration", () => {
    let token:string;

    beforeAll(async () => {
        await initializeTestDataSource();

        // inizializzo degli utenti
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
        // pulisco sia Gateway che Network
        await TestDataSource.getRepository(GatewayDAO).clear();
        await TestDataSource.getRepository(NetworkDAO).clear();

        token = ""; // Resetto il token ogni volta, voglio testare l'autorizzazione dei singoli utenti ad ogni test
    });

    describe("getAllGateways", () => {
        const networkRepo = new NetworkRepository();
        const gatewayRepo = new GatewayRepository();

        it("TG47 - GET /networks/:networkCode/gateways → 200 + body", async () => {
            token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");

            await gatewayRepo.createGateway("MAC-01", "M1", "M1",net.code);
            await gatewayRepo.createGateway("MAC-02", "M2", "M2",net.code);
        
            const res = await request(app)
              .get("/api/v1/networks/NET-01/gateways")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(2);
            expect(res.body).toEqual([
                expect.objectContaining({ macAddress: "MAC-01", name: "M1" }),
                expect.objectContaining({ macAddress: "MAC-02", name: "M2" })
            ]);
        });

        it("TG48 -GET /networks/:networkCode/gateways → 404 NotFound (rete non esistente)", async () => {
            token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");

            await gatewayRepo.createGateway("MAC-01", "M1", "M1",net.code);
            await gatewayRepo.createGateway("MAC-02", "M2", "M2",net.code);
        
            const res = await request(app)
              .get("/api/v1/networks/NET-02/gateways")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(404);
            // expect(res.body.message).toMatch("Network with code 'NET-02' not found"); // Non necessario testare messaggi
        });

        it("TG49 -GET /networks/:networkCode/gateways → 401 Unauthorized (Token non generato)", async () => {
            // token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");

            await gatewayRepo.createGateway("MAC-01", "M1", "M1",net.code);
            await gatewayRepo.createGateway("MAC-02", "M2", "M2",net.code);
        
            const res = await request(app)
              .get("/api/v1/networks/NET-01/gateways")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(401);
        });

        it("TG50 - GET /networks/:networkCode/gateways → 200 array vuoto (nessun gateway)", async () => {
            token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");
        
            const res = await request(app)
              .get("/api/v1/networks/NET-01/gateways")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(0);
            expect(res.body).toEqual([]); // mi aspetto array vuoto
        });
    });

    describe("getGatewayByMac", () => {
        const networkRepo = new NetworkRepository();
        const gatewayRepo = new GatewayRepository();

        it("TG51 - GET /networks/:networkCode/gateways → 200 + body", async () => {
            token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");

            await gatewayRepo.createGateway("MAC-01", "M1", "M1",net.code);
            await gatewayRepo.createGateway("MAC-02", "M2", "M2",net.code);
        
            const res = await request(app)
              .get("/api/v1/networks/NET-01/gateways/MAC-01")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(200);
            expect(res.body.macAddress).toBe("MAC-01");
        });

        it("TG52 - GET /networks/:networkCode/gateways → 401 Unauthorized (Token non generato)", async () => {
            // token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");

            await gatewayRepo.createGateway("MAC-01", "M1", "M1",net.code);
            await gatewayRepo.createGateway("MAC-02", "M2", "M2",net.code);
        
            const res = await request(app)
              .get("/api/v1/networks/NET-01/gateways/MAC-01")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(401);
        });

        it("TG53 - GET /networks/:networkCode/gateways → 404 (Network Not Found)", async () => {
            token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");

            await gatewayRepo.createGateway("MAC-01", "M1", "M1",net.code);
            await gatewayRepo.createGateway("MAC-02", "M2", "M2",net.code);
        
            const res = await request(app)
              .get("/api/v1/networks/NET-02/gateways/MAC-01")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(404);
        });

        it("TG54 - GET /networks/:networkCode/gateways → 404 (Gateway Not Found)", async () => {
            token = generateToken(TEST_USERS.admin);
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");

            await gatewayRepo.createGateway("MAC-01", "M1", "M1",net.code);
            await gatewayRepo.createGateway("MAC-02", "M2", "M2",net.code);
        
            const res = await request(app)
              .get("/api/v1/networks/NET-01/gateways/MAC-03")
              .set("Authorization", `Bearer ${token}`);
        
            expect(res.status).toBe(404);
        });
    });

    describe("Create gateway", () => {
        const networkRepo = new NetworkRepository();
        const gatewayRepo = new GatewayRepository();
        const sensorRepo = new SensorRepository();

        it("TG55 - POST /networks/:networkCode/gateways → 201 Created (admin)", async () => {
          const net = await networkRepo.createNetwork("NET-60", "N60", "N60");
          const token = generateToken(TEST_USERS.admin);
        
          const payload = {
            macAddress:  "MAC-60",
            name:        "G60",
            description: "D60"
          };
      
          const res = await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send(payload);
        });
    
        it("TG56 - POST /networks/:networkCode/gateways → 409 Conflict (duplicate)", async () => {
          const net = await networkRepo.createNetwork("NET-61", "N61", "N61");
          const token = generateToken(TEST_USERS.admin);
        
          // primo create
          await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({ macAddress: "MAC-61", name: "G61", description: "D61" });
        
          // secondo create con stesso MAC
          const res = await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({ macAddress: "MAC-61", name: "G61-dup", description: "D61" });
        
          expect(res.status).toBe(409);
          expect(res.body.message).toMatch(/already exists/);
        });

        it("TG57 - POST /networks/:networkCode/gateways → 409 Conflict (duplicate) con sensore", async () => {
          const net = await networkRepo.createNetwork("NET-61", "N61", "N61");
          const token = generateToken(TEST_USERS.admin);
        
          // primo create
          await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({ macAddress: "MAC-61", name: "G61", description: "D61" });

          const sens = await sensorRepo.createSensor("00", "MAC-61", "S1", "S1D", "temp", "C");
        
          // secondo create con stesso MAC
          const res = await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({ macAddress: "00", name: "G61-dup", description: "D61" });
        
          expect(res.status).toBe(409);
        });
    
        it("TG58 - POST /networks/:networkCode/gateways → 404 NotFound (network missing)", async () => {
          const token = generateToken(TEST_USERS.admin);
        
          const res = await request(app)
            .post(`/api/v1/networks/NOPE-61/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({ macAddress: "MAC-62", name: "G62", description: "D62" });
        
          expect(res.status).toBe(404);
        });
    
        it("TG59 - POST /networks/:networkCode/gateways → 400 BadRequest (validation fail)", async () => {
          const net = await networkRepo.createNetwork("NET-63", "N63", "N63");
          const token = generateToken(TEST_USERS.admin);
        
          const res = await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({ macAddress: "", name: "" }); // entrambi invalidi
        
          expect(res.status).toBe(400);
        });
    
        it("TG60 - POST /networks/:networkCode/gateways → 401 Unauthorized (no token)", async () => {
          const net = await networkRepo.createNetwork("NET-64", "N64", "N64");
        
          const res = await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .send({ macAddress: "MAC-64", name: "G64", description: "D64" });
        
          expect(res.status).toBe(401);
        });
    
        it("TG61 - POST /networks/:networkCode/gateways → 403 Forbidden (viewer)", async () => {
          const net = await networkRepo.createNetwork("NET-65", "N65", "N65");
          const token = generateToken(TEST_USERS.viewer);
        
          const res = await request(app)
            .post(`/api/v1/networks/${net.code}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({ macAddress: "MAC-65", name: "G65", description: "D65" });
        
          expect(res.status).toBe(403);
        });
    });

    describe("Update gateway", () => {
        const networkRepo = new NetworkRepository();
        const gatewayRepo = new GatewayRepository();
        const sensorRepo = new SensorRepository();

        it("TG62 - PATCH /networks/:networkCode/gateways/:gatewayMac → 204", async () => {
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");
            await gatewayRepo.createGateway("MAC-01", "OldName", "OldDesc", net.code);
            await gatewayRepo.createGateway("MAC-02", "OtherGW", "Desc",   net.code);
        
            const token = generateToken(TEST_USERS.admin);

            const payload = {
              macAddress:   "MAC-01",       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(204);
        
            const getRes = await request(app)
              .get(`/api/v1/networks/${net.code}/gateways/MAC-01`)
              .set("Authorization", `Bearer ${token}`);
            expect(getRes.status).toBe(200);
            expect(getRes.body).toMatchObject({
              macAddress:  "MAC-01",
              name:        "NewName",
              description: "NewDescription"
            });
        });

        it("TG63 - PATCH /networks/:networkCode/gateways/:gatewayMac → 401 Non autorizzato", async () => {
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");
            await gatewayRepo.createGateway("MAC-01", "OldName", "OldDesc", net.code);
            await gatewayRepo.createGateway("MAC-02", "OtherGW", "Desc",   net.code);
        
            // const token = generateToken(TEST_USERS.admin); // non genero il token

            const payload = {
              macAddress:   "MAC-01",       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(401);
        });

        it("TG64 - PATCH /networks/:networkCode/gateways/:gatewayMac → 204, aggiornamento di solo nome e descrizione", async () => {
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");
            await gatewayRepo.createGateway("MAC-01", "OldName", "OldDesc", net.code);
            await gatewayRepo.createGateway("MAC-02", "OtherGW", "Desc",   net.code);
        
            const token = generateToken(TEST_USERS.admin);

            const payload = {
              macAddress:   undefined,       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(204);
        
            const getRes = await request(app)
              .get(`/api/v1/networks/${net.code}/gateways/MAC-01`)
              .set("Authorization", `Bearer ${token}`);
            expect(getRes.status).toBe(200);
            expect(getRes.body).toMatchObject({
              macAddress:  "MAC-01",
              name:        "NewName",
              description: "NewDescription"
            });
        });

        it("TG65 - PATCH cambiando il macAddress → 204 e il vecchio MAC non esiste più", async () => {
            const net = await networkRepo.createNetwork("NET-50", "N50", "N50");
            await gatewayRepo.createGateway("MAC-50A", "G50A", "D50A", net.code);

            const token = generateToken(TEST_USERS.admin);

            // patch con nuovo macAddress
            const payload = {
              macAddress:   "MAC-50B",      // nuovo MAC
              name:         "G50A-upd",     
              description:  "D50A-upd"
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-50A`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(204);
        
            // il vecchio MAC non deve più esistere
            await request(app)
              .get(`/api/v1/networks/${net.code}/gateways/MAC-50A`)
              .set("Authorization", `Bearer ${token}`)
              .expect(404);
        
            // il nuovo MAC restituisce il record aggiornato
            const getNew = await request(app)
              .get(`/api/v1/networks/${net.code}/gateways/MAC-50B`)
              .set("Authorization", `Bearer ${token}`);
        
            expect(getNew.status).toBe(200);
            expect(getNew.body).toMatchObject({
              macAddress:  "MAC-50B",
              name:        "G50A-upd",
              description: "D50A-upd"
            });
        });

        it("TG66 - PATCH cambiando il macAddress → 409 Conflict se già esiste un altro gateway con quel MAC", async () => {
            // seed due gateway
            const net = await networkRepo.createNetwork("NET-51", "N51", "N51");
            await gatewayRepo.createGateway("MAC-51A", "G51A", "D51A", net.code);
            await gatewayRepo.createGateway("MAC-51B", "G51B", "D51B", net.code);

            const token = generateToken(TEST_USERS.admin);

            // provo a cambiare il MAC di A in MAC-51B, che è già preso
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-51A`)
              .set("Authorization", `Bearer ${token}`)
              .send({
                macAddress:   "MAC-51B",
                name:         "G51A-conflict",
                description:  "D51A"
              });
          
            expect(res.status).toBe(409);
            // opzionale: controllo del messaggio
            expect(res.body.message).toMatch(/already exists/);
        });

        it("TG67 - PATCH cambiando il macAddress → 409 Conflict se già esiste un sensore con quel MAC", async () => {
            // seed due gateway
            const net = await networkRepo.createNetwork("NET-51", "N51", "N51");
            await gatewayRepo.createGateway("MAC-51A", "G51A", "D51A", net.code);
            await gatewayRepo.createGateway("MAC-51B", "G51B", "D51B", net.code);
            await sensorRepo.createSensor("00", "MAC-51A", "S1", "S1D", "temp", "C");

            const token = generateToken(TEST_USERS.admin);

            // provo a cambiare il MAC di A in MAC-51B, che è già preso
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-51A`)
              .set("Authorization", `Bearer ${token}`)
              .send({
                macAddress:   "00",
                name:         "G51A-conflict",
                description:  "D51A"
              });
          
            expect(res.status).toBe(409);
            // opzionale: controllo del messaggio
        });

        it("TG68 - PATCH /networks/:networkCode/gateways/:gatewayMac → 403 Insufficient rights", async () => {
            const net = await networkRepo.createNetwork("NET-01", "N1", "N1");
            await gatewayRepo.createGateway("MAC-01", "OldName", "OldDesc", net.code);
            await gatewayRepo.createGateway("MAC-02", "OtherGW", "Desc",   net.code);
        
            const token = generateToken(TEST_USERS.viewer); // genero token con viewer

            const payload = {
              macAddress:   "MAC-01",       
              name:         "NewName",      // nuovo nome
              description:  "NewDescription"// nuova descrizione
            };
        
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-01`)
              .set("Authorization", `Bearer ${token}`)
              .send(payload);
        
            expect(res.status).toBe(403); // dovrebbe dare errore di diritti insufficienti
        });

        it("TG69 - PATCH /networks/:networkCode/gateways → 400 BadRequest (validation fail)", async () => {
            const net = await networkRepo.createNetwork("NET-63", "N63", "N63");
            await gatewayRepo.createGateway("MAC-01", "OldName", "OldDesc", net.code);
            const token = generateToken(TEST_USERS.admin);
        
            const res = await request(app)
              .patch(`/api/v1/networks/${net.code}/gateways/MAC-01`)
              .set("Authorization", `Bearer ${token}`)
              .send({ macAddress: "", name: "nuovo" }); // mac invalido, deve essere almeno un carattere

            expect(res.status).toBe(400);
        });
    });

    describe("Delete gateway", () => {
        const networkRepo = new NetworkRepository();
        const gatewayRepo = new GatewayRepository();

        it("TG70 - DELETE /networks/:networkCode/gateways/:gatewayMac → 204 No Content (admin)", async () => {
          const net = await networkRepo.createNetwork("NET-70", "N70", "N70");
          await gatewayRepo.createGateway("MAC-70", "G70", "D70", net.code);
          const token = generateToken(TEST_USERS.admin);

          const res = await request(app)
            .delete(`/api/v1/networks/${net.code}/gateways/MAC-70`)
            .set("Authorization", `Bearer ${token}`);

          expect(res.status).toBe(204);

          // Verifico che ora il gateway non esista più
          await request(app)
            .get(`/api/v1/networks/${net.code}/gateways/MAC-70`)
            .set("Authorization", `Bearer ${token}`)
            .expect(404);
        });

        it("TG71 - DELETE /networks/:networkCode/gateways/:gatewayMac → 404 NotFound (gateway missing)", async () => {
          const net = await networkRepo.createNetwork("NET-71", "N71", "N71");
          const token = generateToken(TEST_USERS.admin);

          const res = await request(app)
            .delete(`/api/v1/networks/${net.code}/gateways/NONEXIST`)
            .set("Authorization", `Bearer ${token}`);

          expect(res.status).toBe(404);
        });

        it("TG72 - DELETE /networks/:networkCode/gateways/:gatewayMac → 404 NotFound (network missing)", async () => {
          const token = generateToken(TEST_USERS.admin);

          const res = await request(app)
            .delete(`/api/v1/networks/NOPE-71/gateways/MAC-71`)
            .set("Authorization", `Bearer ${token}`);

          expect(res.status).toBe(404);
        });

        it("TG73 - DELETE /networks/:networkCode/gateways/:gatewayMac → 401 Unauthorized (no token)", async () => {
          const net = await networkRepo.createNetwork("NET-72", "N72", "N72");
          await gatewayRepo.createGateway("MAC-72", "G72", "D72", net.code);

          const res = await request(app)
            .delete(`/api/v1/networks/${net.code}/gateways/MAC-72`);

          expect(res.status).toBe(401);
        });

        it("TG74 - DELETE /networks/:networkCode/gateways/:gatewayMac → 403 Forbidden (viewer)", async () => {
          const net = await networkRepo.createNetwork("NET-73", "N73", "N73");
          await gatewayRepo.createGateway("MAC-73", "G73", "D73", net.code);
          const token = generateToken(TEST_USERS.viewer);

          const res = await request(app)
            .delete(`/api/v1/networks/${net.code}/gateways/MAC-73`)
            .set("Authorization", `Bearer ${token}`);

          expect(res.status).toBe(403);
        });
    });
});