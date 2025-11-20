import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class NetworkRepository {
    private repo: Repository<NetworkDAO>;
  
    constructor() {
      this.repo = AppDataSource.getRepository(NetworkDAO);
    }
  
    getAllNetworks(): Promise<NetworkDAO[]> {
      return this.repo.find();
    }
  
    async getNetworkByCode(code: string): Promise<NetworkDAO> {
      return findOrThrowNotFound(
        await this.repo.find({ where: { code }, relations: ["gateways"] }),
        () => true,
        `Network with code '${code}' not found`//Error 404
      );
    }
  
    async createNetwork(code: string, name: string, description?: string): Promise<NetworkDAO> {
      throwConflictIfFound(
        await this.repo.find({ where: { code } }),
        () => true,
        `Network with code '${code}' already exists` //Error 409
      );
  
      return this.repo.save({
        code: code,
        name: name,
        description: description
      });
    }
  
    async updateNetwork(oldCode: string, newCode: string, newName: string, newDescription?: string): Promise<NetworkDAO> {

        // controllo se esiste il network, in caso contrario lancio errore
        await findOrThrowNotFound(
            await this.repo.find({ 
                where: {code: oldCode}
            }),
            () => true,
            `Network with networkCode '${oldCode}' not found`
        );

      // Se stiamo cambiando il codice, verificare che il nuovo codice non esista già
      if (oldCode !== newCode && newCode != undefined) {
        throwConflictIfFound(
          await this.repo.find({ where: { code: newCode } }),
          () => true,
          `Network with code '${newCode}' already exists`
        );
      
        await this.repo.update({ code: oldCode }, {
          code: newCode,
          name: newName,
          description: newDescription
        });
      } else {
        await this.repo.update({ code: oldCode }, {
          name: newName,
          description: newDescription
        });
      }
      
      return await this.repo.findOneOrFail({ where: { code: newCode } });
    }
    
  
    async deleteNetwork(code: string): Promise<void> {

    // Recupera la rete o lancia NotFoundError se non esiste
      const network = await this.getNetworkByCode(code);
      await this.repo.remove(network);
    }
  }
  
  