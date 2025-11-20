// GatewayDAO.ts
import { Entity, PrimaryColumn, Column, OneToMany, ManyToOne, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { SensorDAO } from "./SensorDAO";
import { NetworkDAO } from "./NetworkDAO";

@Entity("gateway")
export class GatewayDAO {
    @PrimaryGeneratedColumn()
    gatewayId: number;

    @Column({ unique:true, nullable: false })
    macAddress: string;

    @Column({ nullable: true })
    name: string;

    @Column({ nullable: true })
    description: string;

    @OneToMany(() => SensorDAO, (sensor) => sensor.gateway, {
      cascade: true,
      eager:true,
    })
    sensors: SensorDAO[];

    @ManyToOne(() => NetworkDAO, (network) => network.gateways, {
      nullable: false,
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    })
    @JoinColumn({ name: "networkId",  referencedColumnName: "networkId"})
    network: NetworkDAO;
}