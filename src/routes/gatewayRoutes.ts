import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  getAllGateways,
  getGatewayByMac,
  createGateway,
  updateGateway,
  deleteGateway,
} from "@controllers/gatewayController";
import { GatewayFromJSON } from "@dto/Gateway";
import AppError from "@models/errors/AppError";

const router = Router({ mergeParams: true });

// Get all gateways of a network (Admin, Operator, Viewer)
router.get(
  "",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const networkCode = req.params.networkCode;
      res.status(200).json(await getAllGateways(networkCode));
    } catch (error) {
      next(error);
    }
  }
);

// Create a new gateway (Admin, Operator)
router.post(
  "",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      const networkCode = req.params.networkCode;
      await createGateway(GatewayFromJSON(req.body), networkCode);
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Get a specific gateway (Admin, Operator, Viewer)
router.get(
  "/:gatewayMac",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac } = req.params;
      res.status(200).json(await getGatewayByMac(networkCode, gatewayMac));
    } catch (error) {
      next(error);
    }
  }
);

// Update a gateway (Admin, Operator)
// Non devo restituire 200 con il json ma 204 
/*
router.patch(
  "/:gatewayMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac } = req.params;
      const dto = GatewayFromJSON(req.body);
      const updated = await updateGateway(networkCode, gatewayMac, dto);
      res.status(200).json(updated);
    } catch (error) {
      next(error);
    }
  }
);
*/

router.patch(
  "/:gatewayMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac } = req.params;
      const dto = GatewayFromJSON(req.body);

      await updateGateway(networkCode, gatewayMac, dto); // ora il return è ignorato
      res.status(204).send();                            
    } catch (error) {
      next(error);
    }
  }
);

// Delete a gateway (Admin, Operator)
router.delete(
  "/:gatewayMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac } = req.params;
      await deleteGateway(networkCode, gatewayMac);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
