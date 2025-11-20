import { CONFIG } from "@config";
import AppError from "@models/errors/AppError";
import { Router } from "express";
import { createMeasurement, getOutliersBySensor, getMeasurementByNetwork, getAllMeasurementsBySensor, getOutliersByNetwork, getStatisticsBySensor, getStatisticsByNetwork } from "@controllers/MeasurementController";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";

const router = Router();

// Store a measurement for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements", authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await createMeasurement(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac, req.body);
      res.status(201).send(); 
      } catch (error) {
      next(error); 
    }
  
  }
);

// Retrieve measurements for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const {startDate, endDate} = req.query; 
      res.status(200).json(await getAllMeasurementsBySensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac, startDate as string, endDate as string)); 
    }catch (error) {
      next(error); 
    }
  }
);

// Retrieve statistics for a specific sensor
router.get(CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats", 
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try{
      const {startDate, endDate}= req.query;
      res.status(200).json(await getStatisticsBySensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac, startDate as string, endDate as string));
    }catch (error) {
      next(error); 
    }
});

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try{
      const {startDate, endDate} = req.query; 
      res.status(200).json(await getOutliersBySensor(req.params.gatewayMac, req.params.sensorMac, req.params.networkCode, startDate as string, endDate as string )); 
    }catch (error) {
      next(error); 
    }  
  }
);

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const {startDate, endDate, sensorMacs} = req.query;
      
      //const sensorMacArray = typeof sensorMacs === "string" ? sensorMacs.split(",").map(mac => mac.trim()) : Array.isArray(sensorMacs) ? (sensorMacs as string[]).flatMap(mac => mac.split(",").map(m => m.trim())) : [];
        
      res.status(200).json(await getMeasurementByNetwork(req.params.networkCode, sensorMacs !== undefined ? sensorMacs.toString().split(",") : undefined, startDate as string, endDate as string)); 

    }catch (error) {
      next(error); 
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats", 
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const {startDate, endDate, sensorMacs} = req.query;

      //const sensorMacArray = typeof ;

      res.status(200).json(await getStatisticsByNetwork(req.params.networkCode, sensorMacs !== undefined ? sensorMacs.toString().split(",") : undefined, startDate as string, endDate as string));

    }catch(error) {
      next(error); 
    }
 }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const {startDate, endDate, sensorMacs} = req.query;

     // const sensorMacArray = typeof sensorMacs === "string" ? sensorMacs.split(",").map(mac => mac.trim()) : Array.isArray(sensorMacs) ? (sensorMacs as string[]).flatMap(mac => mac.split(",").map(m => m.trim())) : [];
      res.status(200).json(await getOutliersByNetwork(req.params.networkCode, sensorMacs !== undefined ? sensorMacs.toString().split(",") : undefined, startDate as string, endDate as string)); 
  }catch (error) {
      next(error); 
    }
  }
);

export default router;
