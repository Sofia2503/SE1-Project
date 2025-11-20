// NetworkDAO.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { GatewayDAO } from "./GatewayDAO";

@Entity("network")
export class NetworkDAO {
    @PrimaryGeneratedColumn()
    networkId: number;

    @Column({ unique: true, nullable: false })
    code: string;

    @Column({ nullable: true })
    name: string;

    @Column({ nullable: true })
    description: string;

    @OneToMany(() => GatewayDAO, (gateway) => gateway.network, {
        cascade: true,
        eager:true,
    })
    gateways: GatewayDAO[];
}