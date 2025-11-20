import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@models/dao/SensorDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { findOrThrowNotFound } from "@utils";
import { EntityNotFoundError } from "typeorm";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

export class SensorRepository {
  private repo: Repository<SensorDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(SensorDAO);
  }

  async getAllSensors(
    gatewayMac: string,
    networkCode: string
  ): Promise<SensorDAO[]> {
    const gatewayFound = await this.repo.manager
      .getRepository(GatewayDAO)
      .findOne({
        where: {
          macAddress: gatewayMac,
          network: { code: networkCode },
        },
        relations: ["network"],
      });

    if (!gatewayFound) {
      throw new NotFoundError(
        `Gateway '${gatewayMac}' not found in network '${networkCode}'`
      );
    }

    const sensors = await this.repo.find({
      where: {
        gateway: {
          macAddress: gatewayMac,
          network: {
            code: networkCode,
          },
        },
      },
      relations: ["gateway", "gateway.network"],
    });

    return sensors;
  }

  async getSensorByIdentifiers(
    sensorMac: string,
    gatewayMac: string,
    networkCode: string
  ): Promise<SensorDAO> {
    const sensor = await this.repo.findOne({
      where: {
        macAddress: sensorMac,
        gateway: {
          macAddress: gatewayMac,
          network: {
            code: networkCode,
          },
        },
      },
      relations: ["gateway", "gateway.network"],
    });

    if (!sensor) {
      throw new NotFoundError(
        `Sensor '${sensorMac}' not found in gateway '${gatewayMac}' and network '${networkCode}'`
      );
    }

    return sensor;
  }

  async getSensorByMacAddress(macAddress: string): Promise<SensorDAO> {
    const sensors = await this.repo.find({
      where: { macAddress },
      relations: ["gateway", "gateway.network"],
    });

    return findOrThrowNotFound(
      sensors,
      () => true,
      `Sensor with MAC address '${macAddress}' not found`
    );
  }

  async createSensor(
    macAddress: string,
    gatewayMac: string,
    name: string,
    description: string,
    variable: string,
    unit: string
  ): Promise<SensorDAO> {
    const sensorExists = await this.repo.findOne({ where: { macAddress } });
    const gatewayExists = await AppDataSource.getRepository(GatewayDAO).findOne(
      {
        where: { macAddress },
      }
    );
    const networkExists = await AppDataSource.getRepository(NetworkDAO).findOne(
      {
        where: { code: macAddress },
      }
    );

    if (sensorExists || gatewayExists || networkExists) {
      throw new ConflictError(`MAC address '${macAddress}' is already in use`);
    }

    const gatewayRepo = AppDataSource.getRepository(GatewayDAO);

    let gateway;
    try {
      gateway = await gatewayRepo.findOneOrFail({
        where: {
          macAddress: gatewayMac
        },
        relations: ["network"],
      });
    } catch (err) {
      if (err instanceof EntityNotFoundError) {
        throw new NotFoundError(
          `Gateway with macAddress '${gatewayMac}' not found`
        );
      }
      throw err;
    }

    return this.repo.save({
      macAddress,
      name,
      description,
      variable,
      unit,
      gateway,
    });
  }

  async updateSensor(
    macAddress: string,
    updateData: Partial<SensorDAO>
  ): Promise<SensorDAO> {
    const sensor = await this.getSensorByMacAddress(macAddress);

    if (updateData.macAddress && updateData.macAddress !== macAddress) {
      const sensorExists = await this.repo.findOne({
        where: { macAddress: updateData.macAddress },
      });
      const gatewayExists = await AppDataSource.getRepository(
        GatewayDAO
      ).findOne({
        where: { macAddress: updateData.macAddress },
      });
      const networkExists = await AppDataSource.getRepository(
        NetworkDAO
      ).findOne({
        where: { code: updateData.macAddress },
      });

      if (sensorExists || gatewayExists || networkExists) {
        throw new ConflictError(
          `MAC address '${updateData.macAddress}' is already in use`
        );
      }
    }

    return this.repo.save({
      ...sensor,
      ...updateData,
    });
  }

  async deleteSensor(
    sensorMac: string,
    gatewayMac: string,
    networkCode: string
  ): Promise<void> {
    const sensor = await this.repo.findOne({
      where: {
        macAddress: sensorMac,
        gateway: {
          macAddress: gatewayMac,
          network: {
            code: networkCode,
          },
        },
      },
      relations: ["gateway", "gateway.network"],
    });

    if (!sensor) {
      throw new NotFoundError(
        `Sensor '${sensorMac}' not found in gateway '${gatewayMac}' and network '${networkCode}'`
      );
    }

    await this.repo.remove(sensor);
  }
}
