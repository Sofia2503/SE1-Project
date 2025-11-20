import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  createNetwork,
  deleteNetwork,
  getAllNetworks,
  getNetwork,
  updateNetwork,
} from "@controllers/networkController";
import { NetworkFromJSON } from "@dto/Network";
import AppError from "@models/errors/AppError";

const router = Router({ mergeParams: true });

// Get all networks (Admin, Operator, Viewer)
router.get("", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
  try {
    //const networks = await getAllNetworks();
    res.status(200).json(await getAllNetworks());
  } catch (error) {
    next(error); // Passa l'errore al middleware di gestione degli errori
  }
});

// Create network (Admin , Operator)
router.post("", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    // Converte i dati della richiesta JSON in un oggetto NetworkDTO
    const networkDto = NetworkFromJSON(req.body);
    
    // Chiama la funzione per creare la rete
    await createNetwork(networkDto);
    res.status(201).send(); // Risposta di creazione con codice 201
  } catch (error) {
    next(error); // Passa l'errore al middleware di gestione degli errori
  }
});

// Get network by code (Admin, Operator, Viewer)
router.get("/:code", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
  try {
    // Chiama la funzione per ottenere la rete tramite il code
    const network = await getNetwork(req.params.code);
    res.status(200).json(network); // Risposta con la rete trovata
  } catch (error) {
    next(error); // Passa l'errore al middleware di gestione degli errori
  }
});

// Update network (Admin, Operator)
router.patch("/:oldCode", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {

  try {


    console.log("Updating network", {
      oldCode: req.params,
      body: req.body
    });

    const { oldCode } = req.params; // Ottieni il vecchio code dalla URL
    const { code, name, description } = req.body; // Ottieni i nuovi dati dal body

    // Chiama la funzione per aggiornare la rete
    const updatedNetwork = await updateNetwork(oldCode, code, name, description);
    res.status(204).json(updatedNetwork); // Risposta con la rete aggiornata
  } catch (error) {
    next(error); // Passa l'errore al middleware di gestione degli errori
  }
});

// Delete network (Admin, Operator)
router.delete("/:code", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    // Chiama la funzione per eliminare la rete tramite il code
    await deleteNetwork(req.params.code);
    res.status(204).send(); // Risposta di eliminazione con codice 204 (no content)
  } catch (error) {
    next(error); // Passa l'errore al middleware di gestione degli errori
  }
});

export default router;
