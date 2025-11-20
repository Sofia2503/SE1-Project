import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS, resetTestDatabase } from "@test/e2e/lifecycle";
import { AppDataSource } from "@database";
import { createStats } from "@services/measurementService";
import { closeTestDataSource, initializeTestDataSource } from "@test/setup/test-datasource";
import { start } from "repl";

describe("Measurements API (e2e)", ()=>{
    let adminToken: string;
    let operatorToken: string;
    let viewerToken: string;

    beforeAll(async () => {
        await beforeAllE2e();

        adminToken = generateToken(TEST_USERS.admin);
        operatorToken = generateToken(TEST_USERS.operator);
        viewerToken = generateToken(TEST_USERS.viewer);

        await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ code: "NET01" });

        await request(app)
        .post("/api/v1/networks/NET01/gateways")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ macAddress: "GAT01" });

        await request(app)
        .post("/api/v1/networks/NET01/gateways/GAT01/sensors")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ macAddress: "00:11:22:33:44:55" });      

    });

   beforeEach(async ()=>{
        await resetTestDatabase();

        await request(app)
            .post("/api/v1/networks")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ code: "NET01" });

        await request(app)
            .post("/api/v1/networks/NET01/gateways")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ macAddress: "GAT01" });

        await request(app)
            .post("/api/v1/networks/NET01/gateways/GAT01/sensors")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ macAddress: "00:11:22:33:44:55" });

        adminToken = generateToken(TEST_USERS.admin);
        operatorToken = generateToken(TEST_USERS.operator);
        viewerToken = generateToken(TEST_USERS.viewer);
    });
    
    afterAll(async () => {
        await afterAllE2e();

    });


    describe("POST /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements", () => {

        it("TM20 - create measurements (admin & operator)", async () => {

            const measurements = [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 },
                { createdAt: "2023-10-01T12:05:00Z", value: 26.0 }
            ];

            const responseAdmin = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);

            expect(responseAdmin.status).toBe(201);

            const responseOperator = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${operatorToken}`)
                .send(measurements);

            expect(responseOperator.status).toBe(201);
        });

        it("TM21 - 400 Bad Request for invalid data", async () => {
            const response = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .send([{ createdAt: "invalid-date", value: "not-a-number" }]);

            expect(response.status).toBe(400);
            expect(response.body.name).toMatch(/BadRequest/);
        });

        it("TM22 - 401 UnauthorizedError", async () => {
            const measurements = [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 },
                { createdAt: "2023-10-01T12:05:00Z", value: 26.0 }
            ];

            const response = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer invalidToken`)
                .send(measurements);

            expect(response.status).toBe(401);
            expect(response.body.name).toMatch(/UnauthorizedError/);

        }
        );

        it("TM23 - 403 InsufficientRightsError", async () => {
            const measurements = [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 },
                { createdAt: "2023-10-01T12:05:00Z", value: 26.0 }
            ];

            const responseViewer = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${viewerToken}`)
                .send(measurements);

            expect(responseViewer.status).toBe(403);
            expect(responseViewer.body.name).toMatch(/InsufficientRightsError/);
        }
        );

        it("TM24 - 404 Network not found", async () => {
            const measurements = [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 },
                { createdAt: "2023-10-01T12:05:00Z", value: 26.0 }
            ];

            const response = await request(app)
                .post("/api/v1/networks/INVALID_NETWORK/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .send(measurements);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        }
        );

        it("TM25 - 404 Gateway not found", async () => {
            const measurements = [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 },
                { createdAt: "2023-10-01T12:05:00Z", value: 26.0 }
            ];

            const response = await request(app)
                .post("/api/v1/networks/NET01/gateways/INVALID_GATEWAY/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .send(measurements);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        }
        );

        it("TM26 - 404 Sensor not found", async () => {
            const measurements = [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 },
                { createdAt: "2023-10-01T12:05:00Z", value: 26.0 }
            ];

            const response = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/INVALID_SENSOR/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .send(measurements);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        }
        );

    });

    describe("GET /api/v1/networks/:networkCode/measurements", () => {
        it("TM27 - retrieve measurements by network", async () => {

            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 }
            ];

            const add = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .send(measurements);

            const stats = createStats(measurements);
            
            const response = await request(app)
                .get("/api/v1/networks/NET01/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject([
                {
                    sensorMacAddress: "00:11:22:33:44:55",
                    stats: {
                        mean: 25.75,
                        variance: 0.0625,
                        upperThreshold: 26.25,
                        lowerThreshold: 25.25
                        },
                    measurements: [
                        { createdAt: "2023-10-01T12:00:00.000Z", value: 25.5 },
                        { createdAt: "2023-10-01T12:05:00.000Z", value: 26.0 }
                    ]
                }
            ]);
        });

        it("TM28 - retrieve measurements by network with sensorMacs and date range", async () => {
            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 }
            ];

            const measurement = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);
            
            const response = await request(app)
                .get("/api/v1/networks/NET01/measurements?sensorMacs=00%3A11%3A22%3A33%3A44%3A55&startDate=2023-10-01T13%3A00%3A00%2B01%3A00&endDate=2023-10-01T14%3A00%3A00%2B01%3A00")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject([
                {
                    sensorMacAddress: "00:11:22:33:44:55",
                    stats: {
                        startDate: "2023-10-01T12:00:00.000Z",
                        endDate: "2023-10-01T13:00:00.000Z",
                        mean: 25.75,
                        variance: 0.0625,
                        upperThreshold: 26.25,
                        lowerThreshold: 25.25
                    },
                    measurements: [
                        { createdAt: "2023-10-01T12:00:00.000Z", value: 25.5 },
                        { createdAt: "2023-10-01T12:05:00.000Z", value: 26.0 }
                    ]
                }
            ]);
        });

        it("TM29 - 401 UnauthorizedError", async () => {

            const response = await request(app)
                .get("/api/v1/networks/NET01/measurements")
                .set("Authorization", `Bearer invalidToken`)

            expect(response.status).toBe(401);
            expect(response.body.name).toMatch(/UnauthorizedError/);

        });

        it("TM30 - 404 Network not found", async () => {

            const response = await request(app)
                .get("/api/v1/networks/iNVALID_NETWORK/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });        
    });

    describe("GET /api/v1/networks/:networkCode/stats", () =>{
        it("TM31 - retrieve statistics by network", async () => {

            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 }
            ];

            const add = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);
                
            const response = await request(app)
                .get("/api/v1/networks/NET01/stats")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject([
                {
                    sensorMacAddress: "00:11:22:33:44:55",
                    stats: {
                        mean: 25.75,
                        variance: 0.0625,
                        upperThreshold: 26.25,
                        lowerThreshold: 25.25
                    }
                }
            ]);
        });

        it("TM32 - retrieve statistics by network with sensorMacs and date range", async () => {
            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 }
            ];

            const measurement = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);
            
            const response = await request(app)
                .get("/api/v1/networks/NET01/stats?sensorMacs=00%3A11%3A22%3A33%3A44%3A55&startDate=2023-10-01T13%3A00%3A00%2B01%3A00&endDate=2023-10-01T14%3A00%3A00%2B01%3A00")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject([
                {
                    sensorMacAddress: "00:11:22:33:44:55",
                    stats: {
                        startDate: "2023-10-01T12:00:00.000Z",
                        endDate: "2023-10-01T13:00:00.000Z",
                        mean: 25.75,
                        variance: 0.0625,
                        upperThreshold: 26.25,
                        lowerThreshold: 25.25
                    }
                }
            ]);
        });

        it("TM33 - 401 UnauthorizedError", async () => {

            const response= await request(app)
            .get("/api/v1/networks/NET01/stats")
            .set("Authorization", `Bearer invalidToken`)

            expect(response.status).toBe(401);
            expect(response.body.name).toMatch(/UnauthorizedError/);
        });

        it("TM34 - 404 Network not found", async () => {

            const response=await request(app)
                .get("/api/v1/networks/INVALID_NETWORK/stats")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

    })

    describe("GET /api/v1/networks/:networkCode/outliers", () => {

        it("TM35 - retrieve outliers by network", async ()=> {

            const measurements = [
                {
                    createdAt: new Date("2024-05-21T10:00:00Z"),
                    value: 1,
                },
                {
                    createdAt: new Date("2024-05-21T11:00:00Z"),
                    value: 1.5,
                },
                {
                    createdAt: new Date("2024-05-21T11:00:00Z"),
                    value: 2,
                },
                {
                    createdAt: new Date("2024-05-21T11:00:00Z"),
                    value: 2.5,
                },
                {
                    createdAt: new Date("2024-05-21T11:00:00Z"),
                    value: 3,
                },
                {
                    createdAt: new Date("2024-05-21T11:00:00Z"),
                    value: 3.5,
                },
                {
                    createdAt: new Date("2024-05-21T11:00:00Z"),
                    value: 4,
                },
                {
                    createdAt: new Date("2024-05-21T11:00:00Z"),
                    value: 10000,
                }
            ];

            await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);

            
            const response = await request(app)
                .get("/api/v1/networks/NET01/outliers")
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toBeInstanceOf(Array);
        });

        it("TM36 - retrieve outliers by network with sensorMacs and date range", async () => {
            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 }
            ];

            const measurement = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);
            
            const response = await request(app)
                .get("/api/v1/networks/NET01/outliers?sensorMacs=00%3A11%3A22%3A33%3A44%3A55&startDate=2023-10-01T13%3A00%3A00%2B01%3A00&endDate=2023-10-01T14%3A00%3A00%2B01%3A00")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject([
                {
                    sensorMacAddress: "00:11:22:33:44:55",
                    stats: {
                        startDate: "2023-10-01T12:00:00.000Z",
                        endDate: "2023-10-01T13:00:00.000Z",
                        mean: 25.75,
                        variance: 0.0625,
                        upperThreshold: 26.25,
                        lowerThreshold: 25.25
                    }
                }
            ]);
        });

        it("TM37 - 401 UnauthorizedError", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/outliers")
                .set("Authorization", `Bearer invalidToken`);

            expect(response.status).toBe(401);  
            expect(response.body.name).toMatch(/UnauthorizedError/);
        });

        it("TM38 - 404 network not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/INVALID_NETWORK/outliers")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });
    })


    describe("GET /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements", () => {
        it("TM39 - retrieve measurements by sensor", async () => {
            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 }
            ];

            const add = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);
            
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject(
                {
                    sensorMacAddress: "00:11:22:33:44:55",
                    stats: {
                        mean: 25.75,
                        variance: 0.0625,
                        upperThreshold: 26.25,
                        lowerThreshold: 25.25
                        },
                    measurements: [
                        { createdAt: "2023-10-01T12:00:00.000Z", value: 25.5 },
                        { createdAt: "2023-10-01T12:05:00.000Z", value: 26.0 }
                    ]
                }
            );
        });
        

        it("TM40 - 401 UnauthorizedError", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer invalidToken`);

            expect(response.status).toBe(401);
            expect(response.body.name).toMatch(/UnauthorizedError/);
        });

        it("TM41 - 404 Network not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/INVALID_NETWORK/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);
            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

        it("TM42 - 404 Gateway not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/INVALID_GATEWAY/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        }); 

        it("TM43 - 404 Sensor not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/INVALID_SENSOR/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

    });

    describe("GET /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/stats", () => {
    
        it("TM44 - retrieve statistics by sensor", async () => {
            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 }
            ];

            const add = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);

            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/stats")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject({
                mean: 25.75,
                variance: 0.0625,
                upperThreshold: 26.25,
                lowerThreshold: 25.25
            });
        });

        it("TM45 - 401 UnauthorizedError", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/stats")
                .set("Authorization", `Bearer invalidToken`);

            expect(response.status).toBe(401);
            expect(response.body.name).toMatch(/UnauthorizedError/);
        });

        it("TM46 - 404 Network not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/INVALID_NETWORK/gateways/GAT01/sensors/00:11:22:33:44:55/stats")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

        it("TM47 - 404 Gateway not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/INVALID_GATEWAY/sensors/00:11:22:33:44:55/stats")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

        it("TM48 - 404 Sensor not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/INVALID_SENSOR/stats")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });
    });

    describe("GET /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/outliers", () => {
    
        it("TM49 - retrieve outliers by sensor", async () => {
            const measurements = [
                { createdAt: new Date("2023-10-01T12:00:00Z"), value: 25.5 },
                { createdAt: new Date("2023-10-01T12:05:00Z"), value: 26.0 },
                { createdAt: new Date("2023-10-01T12:10:00Z"), value: 1000 } // Outlier
            ];

            const add = await request(app)
                .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/measurements")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(measurements);

            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/outliers")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);            
            
            expect(response.status).toBe(200);

        });

        it("TM50 - 401 UnauthorizedError", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00:11:22:33:44:55/outliers")
                .set("Authorization", `Bearer invalidToken`);

            expect(response.status).toBe(401);
            expect(response.body.name).toMatch(/UnauthorizedError/);
        });

        it("TM51 - 404 Network not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/INVALID_NETWORK/gateways/GAT01/sensors/00:11:22:33:44:55/outliers")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

        it("TM52 - 404 Gateway not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/INVALID_GATEWAY/sensors/00:11:22:33:44:55/outliers")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

        it("TM53 - 404 Sensor not found", async () => {
            const response = await request(app)
                .get("/api/v1/networks/NET01/gateways/GAT01/sensors/INVALID_SENSOR/outliers")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Authorization", `Bearer ${operatorToken}`)
                .set("Authorization", `Bearer ${viewerToken}`);

            expect(response.status).toBe(404);
            expect(response.body.name).toMatch(/NotFoundError/);
        });

    });

});
