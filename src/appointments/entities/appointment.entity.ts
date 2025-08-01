import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Doctor } from '../../doctors/entities/doctor.entity';

export enum AppointmentStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  NO_SHOW = 'no_show',
}

@Entity('appointments')
export class Appointment {
  @ApiProperty({ description: 'Unique identifier for the appointment' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Patient\'s first name' })
  @Column({ type: 'varchar', length: 100 })
  patientFirstName: string;

  @ApiProperty({ description: 'Patient\'s last name' })
  @Column({ type: 'varchar', length: 100 })
  patientLastName: string;

  @ApiProperty({ description: 'Patient\'s email address' })
  @Column({ type: 'varchar', length: 255 })
  patientEmail: string;

  @ApiProperty({ description: 'Patient\'s phone number' })
  @Column({ type: 'varchar', length: 20 })
  patientPhone: string;

  @ApiProperty({ description: 'Date of the appointment' })
  @Column({ type: 'date' })
  appointmentDate: Date;

  @ApiProperty({ description: 'Start time of the appointment (HH:MM format)' })
  @Column({ type: 'varchar', length: 5 })
  startTime: string;

  @ApiProperty({ description: 'End time of the appointment (HH:MM format)' })
  @Column({ type: 'varchar', length: 5 })
  endTime: string;

  @ApiProperty({ 
    description: 'Status of the appointment',
    enum: AppointmentStatus,
    example: AppointmentStatus.SCHEDULED
  })
  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.SCHEDULED,
  })
  status: AppointmentStatus;

  @ApiProperty({ description: 'Reason for the appointment' })
  @Column({ type: 'text', nullable: true })
  reason: string;

  @ApiProperty({ description: 'Additional notes for the appointment' })
  @Column({ type: 'text', nullable: true })
  notes: string;

  @ApiProperty({ description: 'Date when the appointment was created' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Date when the appointment was last updated' })
  @UpdateDateColumn()
  updatedAt: Date;

  // Foreign key relationships
  @ApiProperty({ description: 'ID of the doctor for this appointment' })
  @Column({ type: 'int' })
  doctorId: number;

  @ManyToOne(() => Doctor, (doctor) => doctor.appointments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  // Virtual property for patient full name
  get patientFullName(): string {
    return `${this.patientFirstName} ${this.patientLastName}`;
  }

  // Virtual property for appointment date and time
  get appointmentDateTime(): string {
    return `${this.appointmentDate.toISOString().split('T')[0]} ${this.startTime}`;
  }
} 