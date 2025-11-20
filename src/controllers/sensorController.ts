import { Sensor as SensorDTO } from "@dto/Sensor";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { mapSensorDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";
import { NotFoundError } from "@models/errors/NotFoundError";

export async function getAllSensors(networkCode: string, gatewayMac: string) {
  const sensorRepo = new SensorRepository();

  try {
    const sensors = await sensorRepo.getAllSensors(gatewayMac, networkCode);

    return sensors.map(mapSensorDAOToDTO);
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (error instanceof NotFoundError) {
      throw new AppError(error.message, 404);
    }

    if (error instanceof Error && error.message.includes("gateway not found")) {
      throw new AppError(
        `Gateway '${gatewayMac}' not found in network '${networkCode}'`,
        404
      );
    }

    throw new AppError("Error retrieving sensors", 500);
  }
}

export async function getSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string
): Promise<SensorDTO> {
  const sensorRepo = new SensorRepository();

  try {
    const sensors = await sensorRepo.getAllSensors(gatewayMac, networkCode);

    const sensor = sensors.find((s) => s.macAddress === sensorMac);

    if (!sensor) {
      throw new NotFoundError(
        `Sensor '${sensorMac}' not found in gateway '${gatewayMac}' and network '${networkCode}'`
      );
    }

    return mapSensorDAOToDTO(sensor);
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (error instanceof NotFoundError) {
      throw new AppError(error.message, 404);
    }

    if (error instanceof Error && error.message.includes("gateway not found")) {
      throw new NotFoundError(
        `Gateway '${gatewayMac}' not found in network '${networkCode}'`
      );
    }

    throw new AppError("Error retrieving sensor", 500);
  }
}

export async function createSensor(
  networkCode: string,
  gatewayMac: string,
  sensorDto: SensorDTO
): Promise<void> {
  const sensorRepo = new SensorRepository();
  const gatewayRepo = new GatewayRepository();

  try {
    await gatewayRepo.getGatewayByMac(networkCode, gatewayMac);

    await sensorRepo.createSensor(
      sensorDto.macAddress,
      gatewayMac,
      sensorDto.name || "Noname Sensor",
      sensorDto.description || "",
      sensorDto.variable || "",
      sensorDto.unit || ""
    );
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error instanceof NotFoundError) {
      throw new AppError(error.message, 404);
    }

    if (error instanceof Error && error.message?.includes("already exists")) {
      throw new AppError(error.message, 409);
    }

    throw new AppError("Error creating sensor", 500);
  }
}

export async function updateSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  sensorDto: SensorDTO
): Promise<void> {
  const isValidUpdate =
    sensorDto &&
    (sensorDto.name ||
      sensorDto.description ||
      sensorDto.variable ||
      sensorDto.unit ||
      sensorDto.macAddress);

  if (!isValidUpdate) {
    throw new AppError("Invalid request body", 400);
  }

  try {
    const sensor = await new SensorRepository().getAllSensors(
      gatewayMac,
      networkCode
    );
    const exists = sensor.find((s) => s.macAddress === sensorMac);

    if (!exists) {
      throw new NotFoundError(
        `Sensor '${sensorMac}' not found in gateway '${gatewayMac}' and network '${networkCode}'`
      );
    }
    const sensorRepo = new SensorRepository();
    await sensorRepo.updateSensor(sensorMac, {
      macAddress: sensorDto.macAddress,
      name: sensorDto.name,
      description: sensorDto.description,
      variable: sensorDto.variable,
      unit: sensorDto.unit,
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (
      error instanceof Error &&
      error.message?.toLowerCase().includes("already exists")
    ) {
      throw new AppError(error.message, 409);
    }
    throw new AppError("Error updating sensor", 500);
  }
}

export async function deleteSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string
): Promise<void> {
  const sensorRepo = new SensorRepository();

  try {
    await sensorRepo.deleteSensor(sensorMac, gatewayMac, networkCode);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Error deleting sensor", 500);
  }
}
