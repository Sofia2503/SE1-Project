import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { UserRepository } from "@repositories/UserRepository";
import { UserType } from "@models/UserType";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { AppDataSource } from "@database";

export async function resetTestDatabase() {
  const manager = AppDataSource.manager;

  await manager.query("PRAGMA foreign_keys = OFF");

  await manager.clear(MeasurementDAO);
  await manager.clear(SensorDAO);
  await manager.clear(GatewayDAO);
  await manager.clear(NetworkDAO);

  await manager.query("PRAGMA foreign_keys = ON");
}

export const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpass",
    type: UserType.Operator
  },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer }
};

export async function beforeAllE2e() {
  await initializeTestDataSource();
  const userRepo = new UserRepository();
  await userRepo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await userRepo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await userRepo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );
}

export async function afterAllE2e() {
  await closeTestDataSource();
}


export const DEFAULT_NETWORK = {
  code: "E2E-NET",
  name: "Rete E2E Default",
  description: "Network di base per tutti i test E2E gateway"
};

export const DEFAULT_GATEWAY = {
  macAddress: "E2E-GW-01",
  name: "Gateway Default",
  description: "Gateway di base per tutti i test E2E"
};

export async function beforeEachE2e() {

  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();

  const netRepo = new NetworkRepository();
  await netRepo.createNetwork(
    DEFAULT_NETWORK.code,
    DEFAULT_NETWORK.name,
    DEFAULT_NETWORK.description
  );

  const gwRepo = new GatewayRepository();
  await gwRepo.createGateway(
    DEFAULT_GATEWAY.macAddress,
    DEFAULT_GATEWAY.name,
    DEFAULT_GATEWAY.description,
    DEFAULT_NETWORK.code
  );
}

export async function afterEachE2e() {
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
}