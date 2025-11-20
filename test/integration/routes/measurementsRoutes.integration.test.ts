import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as measurementsController from "@controllers/MeasurementController";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { InternalServerError } from "express-openapi-validator/dist/openapi.validator";
import { createStats } from "@services/measurementService";

jest.mock("@services/authService");
jest.mock("@controllers/MeasurementController");
jest.mock("@controllers/networkController");
jest.mock("@controllers/gatewayController");
jest.mock("@controllers/sensorController");

describe("MeasurementsRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

//create measurements

    it("TMM1 - create measurements", async () => {
        const mockMeasurements = [
        { createdAt: "2023-10-01T12:00:00+01:00", value: 25.5 },
        { createdAt: "2023-10-01T12:05:00+01:00", value: 26.0 }
        ];

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.createMeasurement as jest.Mock).mockResolvedValue(mockMeasurements);

        const response = await request(app)
        .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
        .set("Authorization", token)
        .send(mockMeasurements);

        expect(response.status).toBe(201);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator
        ]);
        expect(measurementsController.createMeasurement).toHaveBeenCalledWith(
            "NET01",
            "GAT01",
            "00:11:22:33:44:55",
            mockMeasurements
        );
    });

    it("TMM2 - create measurements: 400 Invalid inpud data", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);

        const response= await request(app)
            .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
            .set("Authorization", token)
            .send([{ createdAt: "invalid-date", value: "not-a-number" }]);
        
        expect(response.status).toBe(400);
        expect(authService.processToken).not.toHaveBeenCalledWith();
        expect(measurementsController.createMeasurement).not.toHaveBeenCalled();

    });

    it("TMM3 - create measurements: 401 UnauthorizedError", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
        });

        const response = await request(app)
        .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
        .set("Authorization", "Bearer invalid")
        .send([{ createdAt: "2023-10-01T12:00:00+01:00", value: 25.5 }]);

        expect(response.status).toBe(401);
        expect(response.body.name).toMatch(/Unauthorized/);
        expect(measurementsController.createMeasurement).not.toHaveBeenCalled();
    });

    it("TMM4 - create measurements: 403 InsufficientRightsError", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
            throw new InsufficientRightsError("Forbidden: Insufficient rights");
            }
        );
        const response = await request(app)
            .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
            .set("Authorization", token)
            .send([{ createdAt: "2023-10-01T12:00:00+01:00", value: 25.5 }]);
        expect(response.status).toBe(403);
        expect(response.body.name).toMatch(/InsufficientRightsError/);
        expect(measurementsController.createMeasurement).not.toHaveBeenCalled();
    });

    it("TMM5 - create measurements: 404 NotFoundError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.createMeasurement as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Not Found");
        });

        const response = await request(app)
        .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
        .set("Authorization", token)
        .send([{ createdAt: "2023-10-01T12:00:00+01:00", value: 25.5 }]);

        expect(response.status).toBe(404);
        expect(response.body.name).toMatch(/NotFoundError/);
    });

    it("TMM6 - create measurements: 500 InternalServerError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.createMeasurement as jest.Mock).mockImplementation(() => {
        throw new InternalServerError({ message: "Internal Server Error" });
        });

        const response = await request(app)
        .post("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
        .set("Authorization", token)
        .send([{ createdAt: "2023-10-01T12:00:00+01:00", value: 25.5 }]);

        expect(response.status).toBe(500);
        expect(response.body.message).toMatch(/Internal Server Error/);
    });

//get measurements by sensor

    it("TMM7 - retrieve measurements by sensor", async () => {

        const mockResponse ={
            sensorMacAddress: "00:11:22:33:44:55",
            stats: {
                endDate: "2023-10-01T11:05:00+01:00",
                lowerThreshold: 25.25,
                mean: 25.75,
                startDate: "2023-10-01T11:00:00+01:00",
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2023-10-01T12:00:00+01:00", value: 25.5 },
                { createdAt: "2023-10-01T12:05:00+01:00", value: 26.0 }
            ]
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getAllMeasurementsBySensor as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);

        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer
        ]);

        expect(measurementsController.getAllMeasurementsBySensor).toHaveBeenCalledWith(
            "NET01",
            "GAT01",
            "00:11:22:33:44:55",
            undefined,
            undefined
        );
    });

    it("TMM8 - retrieve measurements by sensor with startDate and endDate", async () => {
        const mockResponse = {
            sensorMacAddress: "00:11:22:33:44:55",
            stats: {
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625,
            },
            measurements: [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 }
            ]
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getAllMeasurementsBySensor as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements?startDate=2023-10-01T12%3A00%3A00%2B01%3A00&endDate=2023-10-01T12%3A05%3A00%2B01%3A00")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);
        expect(measurementsController.getAllMeasurementsBySensor).toHaveBeenCalledWith(
            "NET01",
            "GAT01",
            "00:11:22:33:44:55",
            "2023-10-01T12:00:00+01:00",
            "2023-10-01T12:05:00+01:00"
        );
    });

    it("TMM9 - retrieve measurements by sensor: 400 Invalid input data", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements?startDate=invalid-date")
            .set("Authorization", token);
        expect(response.status).toBe(400);
        expect(authService.processToken).not.toHaveBeenCalled();
        expect(measurementsController.getAllMeasurementsBySensor).not.toHaveBeenCalled();
    });

    it("TMM10 - retrieve measurements by sensor : 401 UnauthorizedError", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
        .set("Authorization", "Bearer invalid");

        expect(response.status).toBe(401);
        expect(response.body.message).toMatch(/Unauthorized/);
        expect(measurementsController.getAllMeasurementsBySensor).not.toHaveBeenCalled();

    });
  
    it("TMM11 - retrieve measurements by sensor: 404 NotFoundError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getAllMeasurementsBySensor as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Not Found");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
        .set("Authorization", token)

        expect(response.status).toBe(404);
        expect(response.body.name).toMatch(/NotFoundError/);

    });

    it("TMM12 - retrieve measurements by sensor: 500 InternalServerError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getAllMeasurementsBySensor as jest.Mock).mockImplementation(() => {
            throw new InternalServerError({ message: "Internal Server Error" });
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements")
        .set("Authorization", token);

        expect(response.status).toBe(500);
        expect(response.body.message).toMatch(/Internal Server Error/);
    });

//get statistics by sensor

    it("TMM13 - retrieve statistics by sensor", async () => {
        const mockStats = {
            startDate: "2023-10-01T11:00:00Z",
            endDate: "2023-10-01T12:00:00.00Z",
            lowerThreshold: 25.25,
            mean: 25.75,
            upperThreshold: 26.25,
            variance: 0.0625
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsBySensor as jest.Mock).mockResolvedValue(mockStats);

        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/stats")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockStats);

        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);

        expect(measurementsController.getStatisticsBySensor).toHaveBeenCalledWith(
            "NET01",
            "GAT01",
            "00:11:22:33:44:55",
            undefined,
            undefined
        );
    });

    it("TMM14 - retrieve statistics by sensor with startDate and endDate", async () => {
        
        const mockStats = {
            startDate: "2023-10-01T11:00:00Z",
            endDate: "2023-10-01T12:00:00.00Z",
            lowerThreshold: 25.25,
            mean: 25.75,
            upperThreshold: 26.25,
            variance: 0.0625
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsBySensor as jest.Mock).mockResolvedValue(mockStats);

        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/stats?startDate=2023-10-01T11%3A00%3A00%2B01%3A00&endDate=2023-10-01T12%3A00%3A00%2B01%3A00")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockStats);

        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);

        expect(measurementsController.getStatisticsBySensor).toHaveBeenCalledWith(
            "NET01",
            "GAT01",
            "00:11:22:33:44:55",
            "2023-10-01T11:00:00+01:00",
            "2023-10-01T12:00:00+01:00"
        );
    
    });

    it("TMM15 - retrieve statistics by sensor: 400 Invalid input data", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/stats?startDate=invalid-date")
            .set("Authorization", token);
        expect(response.status).toBe(400);
        expect(authService.processToken).not.toHaveBeenCalled();
        expect(measurementsController.getStatisticsBySensor).not.toHaveBeenCalled();
    });

    it("TMM16 - retrieve statistics by sensor : 401 UnauthorizedError", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/stats")
        .set("Authorization", "Bearer invalid");

        expect(response.status).toBe(401);
        expect(response.body.message).toMatch(/Unauthorized/);
        expect(measurementsController.getStatisticsBySensor).not.toHaveBeenCalled();

    });
  
    it("TMM17 - retrieve statistics by sensor: 404 NotFoundError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsBySensor as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Not Found");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/stats")
        .set("Authorization", token)

        expect(response.status).toBe(404);
        expect(response.body.name).toMatch(/NotFoundError/);

    });

    it("TMM18 - retrieve statistics by sensor: 500 InternalServerError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsBySensor as jest.Mock).mockImplementation(() => {
            throw new InternalServerError({ message: "Internal Server Error" });
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/stats")
        .set("Authorization", token);

        expect(response.status).toBe(500);
        expect(response.body.message).toMatch(/Internal Server Error/);
    });

//get outliers by sensor

    it("TMM19 - retrieve outliers by sensor", async () => {

        const mockResponse={
            sensorMacAddress: "00:11:22:33:44:55",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00.00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5, isOutlier: true },
                { createdAt: "2023-10-01T12:05:00Z", value: 26.0, isOutlier: true }
            ]
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersBySensor as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/outliers")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);
        expect(measurementsController.getOutliersBySensor).toHaveBeenCalledWith(
            "GAT01",
            "00:11:22:33:44:55",
            "NET01",
            undefined,
            undefined
        );
    });

    it("TMM20 - retrieve outliers by sensor: 400 Invalid input data", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/outliers?startDate=invalid-date")
            .set("Authorization", token);
        expect(response.status).toBe(400);
        expect(authService.processToken).not.toHaveBeenCalled();
        expect(measurementsController.getOutliersBySensor).not.toHaveBeenCalled();
    });

    it("TMM21 - retrieve outliers by sensor : 401 UnauthorizedError", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/outliers")
        .set("Authorization", "Bearer invalid");

        expect(response.status).toBe(401);
        expect(response.body.message).toMatch(/Unauthorized/);
        expect(measurementsController.getOutliersBySensor).not.toHaveBeenCalled();

    });
  
    it("TMM22 - retrieve outliers by sensor: 404 NotFoundError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersBySensor as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Not Found");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/outliers")
        .set("Authorization", token)

        expect(response.status).toBe(404);
        expect(response.body.name).toMatch(/NotFoundError/);

    });

    it("TMM23 - retrieve outliers by sensor: 500 InternalServerError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersBySensor as jest.Mock).mockImplementation(() => {
            throw new InternalServerError({ message: "Internal Server Error" });
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/outliers")
        .set("Authorization", token);

        expect(response.status).toBe(500);
        expect(response.body.message).toMatch(/Internal Server Error/);
    });

//get measurements by network

    it("TMM24 - retrieve measurements by network", async () => {
        const mockResponse = {
            sensorMacAddress: "00:11:22:33:44:55",
            stats: {
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625,
            },
            measurements: [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5 }
            ]
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getMeasurementByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/measurements")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);

        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);

        expect(measurementsController.getMeasurementByNetwork).toHaveBeenCalledWith(
            "NET01",
            undefined,
            undefined,
            undefined
        );
    });

    it("TMM25 - retrieve measurements by network with params", async () => {
        const mockResponse = [{
            sensorMacAddress: "1",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00.00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2023-10-01T11:00:00Z", value: 25.5, isOutlier: true },
                { createdAt: "2023-10-01T12:00:00Z", value: 26.0, isOutlier: true }
            ]
        },
        {  
            sensorMacAddress: "2",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00.00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2023-10-01T11:00:00Z", value: 25.5, isOutlier: true },
                { createdAt: "2023-10-01T12:00:00Z", value: 26.0, isOutlier: false }
            ]
        }];

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getMeasurementByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/measurements?sensorMacs=1&sensorMacs=2&startDate=2023-10-01T11%3A00%3A00%2B01%3A00&endDate=2023-10-01T12%3A00%3A00%2B01%3A00")
            .set("Authorization", token);
            
        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);
        expect(measurementsController.getMeasurementByNetwork).toHaveBeenCalledWith(
            "NET01",
            ["1", "2"],
            "2023-10-01T11:00:00+01:00",
            "2023-10-01T12:00:00+01:00"
        );
    });

    it("TMM26 - retrieve measurements by network without sensorMacs", async () => {
        const mockResponse = [
        {
            sensorMacAddress: "00:11:22:33:44:55",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625,
            },
            measurements: [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5, isOutlier: true },
            ],
        }
        ];

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getMeasurementByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
        .get("/api/v1/networks/NET01/measurements?startDate=2023-10-01T11%3A00%3A00Z&endDate=2023-10-01T12%3A00%3A00Z")
        .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer,
        ]);
        expect(measurementsController.getMeasurementByNetwork).toHaveBeenCalledWith(
        "NET01",
        undefined,
        "2023-10-01T11:00:00Z",
        "2023-10-01T12:00:00Z"
        );
    });

    it("TMM27 - retrieve measurements by network with invalid sensorMacs", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);

        const response = await request(app)
        .get("/api/v1/networks/NET01/measurements?sensorMacs=INVALID_MAC")
        .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer,
        ]);

        expect(measurementsController.getMeasurementByNetwork).not.toHaveBeenCalledWith();
    });

    it("TMM28 - retrieve measurements by network: 400 Invalid input data", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);

        const response = await request(app)
            .get("/api/v1/networks/NET01/gateways/GAT01/sensors/00%3A11%3A22%3A33%3A44%3A55/measurements?startDate=invalid-date")
            .set("Authorization", token);

        expect(response.status).toBe(400);
        expect(authService.processToken).not.toHaveBeenCalled();
        expect(measurementsController.getMeasurementByNetwork).not.toHaveBeenCalled();
    });

    it("TMM29 - retrieve measurements by network : 401 UnauthorizedError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
            throw new UnauthorizedError("Unauthorized: No token provided");
            });

            const response = await request(app)
            .get("/api/v1/networks/NET01/measurements")
            .set("Authorization", "Bearer invalid");

            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Unauthorized/);
            expect(measurementsController.getMeasurementByNetwork).not.toHaveBeenCalled();

    });
  
    it("TMM30 - retrieve measurements by network: 404 NotFoundError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        
        (measurementsController.getMeasurementByNetwork as jest.Mock).mockImplementation(() => {
            throw new NotFoundError("Not Found");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/measurements")
        .set("Authorization", token)

        expect(response.status).toBe(404);
        expect(response.body.name).toMatch(/NotFoundError/);

    });

    it("TMM31 - retrieve measurements by network: 500 InternalServerError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getMeasurementByNetwork as jest.Mock).mockImplementation(() => {
            throw new InternalServerError({ message: "Internal Server Error" });
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/measurements")
        .set("Authorization", token);

        expect(response.status).toBe(500);
        expect(response.body.message).toMatch(/Internal Server Error/);
    });

//get statistics by network

    it("TMM32 - retrieve statistics by network", async () => {
        const mockStats = {
            lowerThreshold: 25.25,
            mean: 25.75,
            upperThreshold: 26.25,
            variance: 0.0625
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsByNetwork as jest.Mock).mockResolvedValue(mockStats);

        const response = await request(app)
            .get("/api/v1/networks/NET01/stats")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockStats);

        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);

        expect(measurementsController.getStatisticsByNetwork).toHaveBeenCalledWith(
            "NET01",
            undefined,
            undefined,
            undefined
        );
    });

    it("TMM33 - retrieve statistics by network with params", async () => {
        const mockResponse = [{
            sensorMacAddress: "1",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00.00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2023-10-01T11:00:00Z", value: 25.5, isOutlier: true },
                { createdAt: "2023-10-01T12:00:00Z", value: 26.0, isOutlier: true }
            ]
        },
        {  
            sensorMacAddress: "2",
            stats: {
                startDate: "2024-10-01T11:00:00Z",
                endDate: "2024-10-01T12:00:00.00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2024-10-01T11:00:00Z", value: 25.5, isOutlier: true },
                { createdAt: "2024-10-01T12:00:00Z", value: 26.0, isOutlier: false }
            ]
        }];

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/stats?sensorMacs=1&sensorMacs=2&startDate=2023-10-01T11%3A00%3A00%2B01%3A00&endDate=2023-10-01T12%3A00%3A00%2B01%3A00")
            .set("Authorization", token);
            
        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);
        expect(measurementsController.getStatisticsByNetwork).toHaveBeenCalledWith(
            "NET01",
            ["1", "2"],
            "2023-10-01T11:00:00+01:00",
            "2023-10-01T12:00:00+01:00"
        );
    });

    it("TMM34 - retrieve statistics by network without sensorMacs", async () => {
        const mockResponse = [
        {
            sensorMacAddress: "00:11:22:33:44:55",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625,
            },
            measurements: [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5, isOutlier: true },
            ],
        }
        ];

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
        .get("/api/v1/networks/NET01/stats?startDate=2023-10-01T11%3A00%3A00Z&endDate=2023-10-01T12%3A00%3A00Z")
        .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer,
        ]);
        expect(measurementsController.getStatisticsByNetwork).toHaveBeenCalledWith(
        "NET01",
        undefined,
        "2023-10-01T11:00:00Z",
        "2023-10-01T12:00:00Z"
        );
    });

    it("TMM35 - retrieve statistics by network with invalid sensorMacs", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);

        const response = await request(app)
        .get("/api/v1/networks/NET01/stats?sensorMacs=INVALID_MAC")
        .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer,
        ]);

        expect(measurementsController.getStatisticsByNetwork).not.toHaveBeenCalledWith();
    });

    it("TMM36 - retrieve statistics by network: 400 Invalid input data", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);

        const response = await request(app)
            .get("/api/v1/networks/NET01/stats?startDate=invalid-date")
            .set("Authorization", token);

        expect(response.status).toBe(400);
        expect(authService.processToken).not.toHaveBeenCalled();
        expect(measurementsController.getStatisticsByNetwork).not.toHaveBeenCalled();
    });

    it("TMM37 - retrieve statistics by network : 401 UnauthorizedError", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/stats")
        .set("Authorization", "Bearer invalid");

        expect(response.status).toBe(401);
        expect(response.body.message).toMatch(/Unauthorized/);
        expect(measurementsController.getStatisticsByNetwork).not.toHaveBeenCalled();

    });

    it("TMM38 - retrieve statistics by network: 404 NotFoundError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsByNetwork as jest.Mock).mockImplementation(() => {
            throw new NotFoundError("Not Found");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/stats")
        .set("Authorization", token)

        expect(response.status).toBe(404);
        expect(response.body.name).toMatch(/NotFoundError/);

    });

    it("TMM39 - retrieve statistics by network: 500 InternalServerError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getStatisticsByNetwork as jest.Mock).mockImplementation(() => {
            throw new InternalServerError({ message: "Internal Server Error" });
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/stats")
        .set("Authorization", token);

        expect(response.status).toBe(500);
        expect(response.body.message).toMatch(/Internal Server Error/);
    });

//get outliers by network

    it("TMM40 - retrieve outliers by network", async () => {
        const mockResponse = {
                sensorMacAddress: "00:11:22:33:44:55",
                stats: {
                    lowerThreshold: 25.25,
                    mean: 25.75,
                    upperThreshold: 26.25,
                    variance: 0.0625
                },
                measurements: [
                    { createdAt: "2023-10-01T12:00:00Z", value: 25.5, isOutlier: true },
                    { createdAt: "2023-10-01T12:05:00Z", value: 26.0, isOutlier: true }
                ]
            };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/outliers")
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);
        expect(measurementsController.getOutliersByNetwork).toHaveBeenCalledWith(
            "NET01",
            undefined,
            undefined,
            undefined
        );
    });

    it("TMM41 - retrieve outliers by network with params", async () => {
        const mockResponse = [{
            sensorMacAddress: "1",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00.00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2023-10-01T11:00:00Z", value: 25.5, isOutlier: true },
                { createdAt: "2023-10-01T12:00:00Z", value: 26.0, isOutlier: true }
            ]
        },
        {  
            sensorMacAddress: "2",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00.00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625
            },
            measurements: [
                { createdAt: "2023-10-01T11:00:00Z", value: 25.5, isOutlier: true },
                { createdAt: "2023-10-01T12:00:00Z", value: 26.0, isOutlier: false }
            ]
        }];

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
            .get("/api/v1/networks/NET01/outliers?sensorMacs=1&sensorMacs=2&startDate=2023-10-01T11%3A00%3A00%2B01%3A00&endDate=2023-10-01T12%3A00%3A00%2B01%3A00")
            .set("Authorization", token);
            
        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
            UserType.Admin,
            UserType.Operator,
            UserType.Viewer
        ]);
        expect(measurementsController.getOutliersByNetwork).toHaveBeenCalledWith(
            "NET01",
            ["1", "2"],
            "2023-10-01T11:00:00+01:00",
            "2023-10-01T12:00:00+01:00"
        );
    });

    it("TMM42 - retrieve outliers by network without sensorMacs", async () => {
        const mockResponse ={
            sensorMacAddress: "00:11:22:33:44:55",
            stats: {
                startDate: "2023-10-01T11:00:00Z",
                endDate: "2023-10-01T12:00:00Z",
                lowerThreshold: 25.25,
                mean: 25.75,
                upperThreshold: 26.25,
                variance: 0.0625,
            },
            measurements: [
                { createdAt: "2023-10-01T12:00:00Z", value: 25.5, isOutlier: true },
            ],
        };

        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersByNetwork as jest.Mock).mockResolvedValue(mockResponse);

        const response = await request(app)
        .get("/api/v1/networks/NET01/outliers?startDate=2023-10-01T11%3A00%3A00Z&endDate=2023-10-01T12%3A00%3A00Z")
        .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockResponse);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer,
        ]);
        expect(measurementsController.getOutliersByNetwork).toHaveBeenCalledWith(
        "NET01",
        undefined,
        "2023-10-01T11:00:00Z",
        "2023-10-01T12:00:00Z"
        );
    });

    it("TMM43 - retrieve outliers by network with invalid sensorMacs", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);

        const response = await request(app)
        .get("/api/v1/networks/NET01/outliers?sensorMacs=INVALID_MAC")
        .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer,
        ]);

        expect(measurementsController.getOutliersByNetwork).not.toHaveBeenCalledWith();
    });

    it("TMM44 - retrieve outliers by network: 400 Invalid input data", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);

        const response = await request(app)
            .get("/api/v1/networks/NET01/outliers?startDate=invalid-date&endDate=invalid-date")
            .set("Authorization", token);

        expect(response.status).toBe(400);
        expect(authService.processToken).not.toHaveBeenCalled();
        expect(measurementsController.getOutliersByNetwork).not.toHaveBeenCalled();
    });

    it("TMM45 - retrieve outliers by network : 401 UnauthorizedError", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/outliers")
        .set("Authorization", "Bearer invalid");

        expect(response.status).toBe(401);
        expect(response.body.message).toMatch(/Unauthorized/);
        expect(measurementsController.getOutliersByNetwork).not.toHaveBeenCalled();

    });

    it("TMM46 - retrieve outliers by network: 404 NotFoundError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersByNetwork as jest.Mock).mockImplementation(() => {
            throw new NotFoundError("Not Found");
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/outliers")
        .set("Authorization", token)

        expect(response.status).toBe(404);
        expect(response.body.name).toMatch(/NotFoundError/);

    });

    it("TMM47 - retrieve outliers by network: 500 InternalServerError", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementsController.getOutliersByNetwork as jest.Mock).mockImplementation(() => {
            throw new InternalServerError({ message: "Internal Server Error" });
        });

        const response = await request(app)
        .get("/api/v1/networks/NET01/outliers")
        .set("Authorization", token);

        expect(response.status).toBe(500);
        expect(response.body.message).toMatch(/Internal Server Error/);
    });
});