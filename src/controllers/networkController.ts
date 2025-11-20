import { Network as NetworkDTO } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";

// Funzione per ottenere tutte le reti
export async function getAllNetworks(): Promise<NetworkDTO[]> {
  const networkRepo = new NetworkRepository();
  const networksDAO = await networkRepo.getAllNetworks();
  return networksDAO.map(mapNetworkDAOToDTO);
}

// Funzione per ottenere una network specifica tramite code
export async function getNetwork(code: string): Promise<NetworkDTO> {
  const networkRepo = new NetworkRepository();
  const networkDAO = await networkRepo.getNetworkByCode(code);
  return mapNetworkDAOToDTO(networkDAO);
}

// Funzione per creare una nuova rete
export async function createNetwork(networkDto: NetworkDTO): Promise<void> {
  const networkRepo = new NetworkRepository();
  
  await networkRepo.createNetwork(
    networkDto.code,
    networkDto.name,
    networkDto.description
  );
}

// Funzione per eliminare una rete tramite code
export async function deleteNetwork(code: string): Promise<void> {
  const networkRepo = new NetworkRepository();
  await networkRepo.deleteNetwork(code);
}

// Funzione per aggiornare una rete esistente
export async function updateNetwork(
  oldCode: string,
  newCode: string,
  name: string,
  description?: string
): Promise<NetworkDTO> {
  const networkRepo = new NetworkRepository();
  const updatedNetworkDAO = await networkRepo.updateNetwork(
    oldCode,
    newCode,
    name,
    description
  );
  return mapNetworkDAOToDTO(updatedNetworkDAO);
}