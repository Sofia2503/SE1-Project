import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { mapGatewayDAOToDTO } from "@services/mapperService";

export async function getAllGateways(networkCode:string): Promise<GatewayDTO[]> {
  const gatewayRepo = new GatewayRepository();
  return (await gatewayRepo.getAllGateways(networkCode)).map(mapGatewayDAOToDTO);
}

export async function getGatewayByMac(networkCode: string, macAddress:string): Promise<GatewayDTO> {
  const gatewayRepo = new GatewayRepository();
  return mapGatewayDAOToDTO(await gatewayRepo.getGatewayByMac(networkCode, macAddress));
}

export async function createGateway(gatewayDTO: GatewayDTO, networkCode:string): Promise<void> {
    const gatewayRepo = new GatewayRepository();
  await gatewayRepo.createGateway(gatewayDTO.macAddress, gatewayDTO.name, gatewayDTO.description, networkCode);
}

export async function deleteGateway(networkCode:string, macAddress: string): Promise<void> {
    const gatewayRepo = new GatewayRepository();
  await gatewayRepo.deleteGateway(networkCode, macAddress);
}

export async function updateGateway(
    networkCode: string,
    macAddress: string,
    updatedDTO: GatewayDTO
  ): Promise<GatewayDTO> {
    const gatewayRepo = new GatewayRepository();
  
    const updated = await gatewayRepo.updateGateway(
      macAddress,
      updatedDTO.macAddress,
      updatedDTO.name,
      updatedDTO.description,
      networkCode
    );
  
    return mapGatewayDAOToDTO(updated);
  }
  