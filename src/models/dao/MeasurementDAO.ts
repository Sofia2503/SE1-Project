import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { SensorDAO } from "./SensorDAO";

@Entity("measurement")
export class MeasurementDAO {
  @PrimaryGeneratedColumn() // L'ID verrà auto-generato e sarà numerico
  measurementId: number;

  @Column({ nullable: false })
  createdAt: Date;  // La data di creazione della misurazione

  @Column({type: "float", nullable: false })
  value: number;  // Il valore della misurazione

  @ManyToOne(() => SensorDAO, (sensor) => sensor.measurements, {
    nullable: false,
    onDelete: "CASCADE",  
    onUpdate: "CASCADE",
  })
  sensor: SensorDAO;  // Relazione ManyToOne con SensorDAO
}