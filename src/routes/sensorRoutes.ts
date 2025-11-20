import { Router, Request, Response, NextFunction } from "express";
import {
  getAllSensors,
  getSensor,
  createSensor,
  updateSensor,
  deleteSensor
} from "@controllers/sensorController";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";

interface SensorRouteParams {
  networkCode: string;
  gatewayMac: string;
  sensorMac: string;
}

const router = Router({ mergeParams: true });

router.use(authenticateUser());

router.get("", async (req: Request<{ networkCode: string; gatewayMac: string }>, res: Response, next: NextFunction) => {
  try {
    const { networkCode, gatewayMac } = req.params;
    const sensors = await getAllSensors(networkCode, gatewayMac);
    res.status(200).json(sensors);
  } catch (error) {
    next(error); 
  }
});

router.post("", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    const { networkCode, gatewayMac } = req.params;
    const sensorDto = req.body;
    await createSensor(networkCode, gatewayMac, sensorDto);
    res.status(201).send();
  } catch (error) {
    next(error); 
  }
});

router.get("/:sensorMac", async (req: Request<SensorRouteParams>, res: Response, next: NextFunction) => {
  try {
    const { networkCode, gatewayMac, sensorMac } = req.params;
    const sensor = await getSensor(networkCode, gatewayMac, sensorMac);
    res.status(200).json(sensor);
  } catch (error) {
    next(error); 
  }
});

router.patch("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    const { networkCode, gatewayMac, sensorMac } = req.params;
    const sensorDto = req.body;
    await updateSensor(networkCode, gatewayMac, sensorMac, sensorDto);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.delete("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    const { networkCode, gatewayMac, sensorMac } = req.params;
    await deleteSensor(networkCode, gatewayMac, sensorMac);
    res.status(204).send();
  } catch (error) {
    next(error); 
  }
});

export { router as sensorRoutes };