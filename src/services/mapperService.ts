import { Token as TokenDTO } from "@dto/Token";
import { User as UserDTO } from "@dto/User";
import { UserDAO } from "@models/dao/UserDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { UserType } from "@models/UserType";
import { Network as NetworkDTO } from "@dto/Network";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { SensorDAO } from "@models/dao/SensorDAO";
import { Sensor as SensorDTO } from "@dto/Sensor"
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { Measurement as MeasurementDTO } from "@dto/Measurement";

export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password
  }) as UserDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}

function removeNullAttributes<T>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}

export function createNetworkDTO(
  code?: string,
  name?: string,
  description?: string,
  gateways?: GatewayDTO[] // in modo da mostrare anche i gateways
): NetworkDTO {
  return removeNullAttributes({
    code,
    name,
    description,
    gateways
  }) as NetworkDTO;
}

export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  const gateways = networkDAO.gateways?.map(mapGatewayDAOToDTO);
  return createNetworkDTO(
    networkDAO.code,
    networkDAO.name,
    networkDAO.description,
    gateways
  );
}

// mapper gateway

export function createGatewayDTO(
  macAddress?: string,
  name?: string,
  description?: string,
  sensors?: SensorDTO[]
): GatewayDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    sensors
  }) as GatewayDTO;
}

export function mapGatewayDAOToDTO(gatewayDAO: GatewayDAO): GatewayDTO {
  const sensors = gatewayDAO.sensors?.map(mapSensorDAOToDTO);
  return createGatewayDTO(
    gatewayDAO.macAddress,
    gatewayDAO.name,
    gatewayDAO.description,
    sensors
  );
}


// mapper sensori
export function createSensorDTO(
  macAddress?: string,
  name?: string,
  description?: string,
  variable?: string,
  unit?: string
): SensorDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    variable,
    unit
  }) as SensorDTO;
}

export function mapSensorDAOToDTO(sensorDAO: SensorDAO): SensorDTO {
  return createSensorDTO(
    sensorDAO.macAddress,
    sensorDAO.name,
    sensorDAO.description,
    sensorDAO.variable,
    sensorDAO.unit
  );
  
}

//mapper measurement
export function createMeasurementDTO(
  createdAt: Date,
  value: number
): MeasurementDTO {
  return removeNullAttributes({
    createdAt,
    value,
    isOutlier: false
  }) as MeasurementDTO;
}

export function mapMeasurementDAOToDTO(MeasurementDAO: MeasurementDAO): MeasurementDTO {
  return createMeasurementDTO(MeasurementDAO.createdAt, MeasurementDAO.value);
}