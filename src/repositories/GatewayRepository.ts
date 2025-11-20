import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorRepository } from "./SensorRepository";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

export class GatewayRepository{
    // repository servono per lettura/scrittura del database senza scrivere query SQL
    private repo:Repository<GatewayDAO>; // istanza repository per "tabella" legata a NetworkDAO
    private networkRepo: NetworkRepository;
    private sensorRepo: SensorRepository;
  
    constructor() {
      this.repo = AppDataSource.getRepository(GatewayDAO);
      this.networkRepo = new NetworkRepository();
      this.sensorRepo = new SensorRepository();
    }

    // ora si scrivono le operazioni di lettura/scrittura legate ai record Network specificati nel documento 
    // dei requisiti

    // creazione gateway
    // /networks/{networkCode}/gateways/
    async createGateway(
        macAddress: string,
        name: string,
        description: string,
        networkCode: string
      ): Promise<GatewayDAO> {
        // Verifica duplicato MAC
        throwConflictIfFound(
          await this.repo.find({ where: { macAddress } }), // controllo globalmente e non solo per la stessa rete
          () => true,
          `Gateway with macAddress '${macAddress}' already exists`
        );

        try {
          await this.sensorRepo.getSensorByMacAddress(macAddress);
          throw new ConflictError(`MAC address '${macAddress}' already used by a Sensor`);
        } catch (err) {
          
          if (!(err instanceof NotFoundError)) throw err;
        }
      
        // Recupera la rete associata (o lancia errore se non esiste)
        // Usa il NetworkRepository per recuperare la rete
        const network = await this.networkRepo.getNetworkByCode(networkCode);
      
        // Salva il gateway associato alla rete
        return this.repo.save({
          macAddress,
          name,
          description,
          network,
        });
      }
    // Restituire tutti i gateway associati a specifica rete
    // /networks/{networkCode}/gateways/
    async getAllGateways(
        networkCode:string, // codice della rete dalla quale si vogliono vedere i gateways
    ):Promise<GatewayDAO[]>{
        await this.networkRepo.getNetworkByCode(networkCode); // se la rete non esiste si lancia errore

        return this.repo.find({
            where:{ network: {code:networkCode}}, // si specifica la rete in base al campo del GatewayDAO
            relations: ["network", "sensors"],
        });
    }

    // restituisce gateway specifico associato ad una rete
    // /networks/{networkCode}/gateways/{gatewayMac}
    async getGatewayByMac(
        networkCode:string,
        macAddress:string,
    ):Promise<GatewayDAO>{
        await this.networkRepo.getNetworkByCode(networkCode); // se la rete non esiste si lancia errore

        return findOrThrowNotFound(
            await this.repo.find({ 
                where: { network:{code:networkCode},  macAddress }, // specifico sia la rete che il macAddress
                relations: ["network", "sensors"] 
            }),
            () => true,
            `Gateway with mac address '${macAddress}' not found`
          );
    }

    // aggiorna gateway
    // /networks/{networkCode}/gateways/{gatewayMac}
    async updateGateway(
        macAddress:string, 
        newMacAddress:string, 
        newName:string,
        newDescription:string,
        networkCode:string,
    ):Promise<GatewayDAO>{
        await this.networkRepo.getNetworkByCode(networkCode); // se la rete non esiste si lancia errore

        // controllo se esiste il gateway, in caso contrario lancio errore
        await findOrThrowNotFound(
            await this.repo.find({ 
                where: { macAddress, network:{code:networkCode} },
                relations: ["network"] 
            }),
            () => true,
            `Gateway with mac '${macAddress}' not found`
        );

        // se il mac address sta cambiando
        if (newMacAddress !== macAddress && newMacAddress != undefined) {
          // verifica che il nuovo MAC non esista già
          throwConflictIfFound(
            await this.repo.find({ // il mac del gateway deve essere univoco a livello globale, quindi non effettuo il filtro su network
              where: { macAddress: newMacAddress }
            }),
            () => true,
            `Gateway with mac address '${newMacAddress}' already exists`
          );

          // controllo che non esista un sensore con lo stesso mac
          try {
            await this.sensorRepo.getSensorByMacAddress(newMacAddress);
            throw new ConflictError(`MAC address '${newMacAddress}' already used by a Sensor`);
          } catch (err) {
            if (!(err instanceof NotFoundError)) throw err;
          }
        
          // se tutto ok, si procede all'update completo di macAddress
          await this.repo.update({ macAddress }, {
            macAddress: newMacAddress,
            name: newName,
            description: newDescription
          });
        } else {
          // solo aggiornamento dei campi
          await this.repo.update({ macAddress }, {
            name: newName,
            description: newDescription
          });
        }
        
        // restituisco il gateway aggiornato
        return await this.repo.findOneOrFail({
          where: { macAddress: newMacAddress },
          relations: ["network"]
        });
    }

    // cancella gateway
    // /networks/{networkCode}/gateways/{gatewayMac}
    async deleteGateway(
        networkCode:string,
        macAddress:string,
    ):Promise<void>{
        await this.repo.remove(await this.getGatewayByMac(networkCode, macAddress));
    }
}