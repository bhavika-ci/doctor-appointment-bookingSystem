import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Appointment } from '../../appointments/entities/appointment.entity';

export enum DoctorSpecialization {
  CARDIOLOGY = 'cardiology',
  DERMATOLOGY = 'dermatology',
  NEUROLOGY = 'neurology',
  ORTHOPEDICS = 'orthopedics',
  PEDIATRICS = 'pediatrics',
  PSYCHIATRY = 'psychiatry',
  SURGERY = 'surgery',
  INTERNAL_MEDICINE = 'internal_medicine',
}

@Entity('doctors')
export class Doctor {
  @ApiProperty({ description: 'Unique identifier for the doctor' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Doctor\'s first name' })
  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @ApiProperty({ description: 'Doctor\'s last name' })
  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @ApiProperty({ description: 'Doctor\'s email address' })
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @ApiProperty({ description: 'Doctor\'s phone number' })
  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @ApiProperty({ 
    description: 'Doctor\'s specialization',
    enum: DoctorSpecialization,
    example: DoctorSpecialization.CARDIOLOGY
  })
  @Column({
    type: 'enum',
    enum: DoctorSpecialization,
  })
  specialization: DoctorSpecialization;

  @ApiProperty({ description: 'Doctor\'s license number' })
  @Column({ type: 'varchar', length: 50, unique: true })
  licenseNumber: string;

  @ApiProperty({ description: 'Years of experience' })
  @Column({ type: 'int' })
  yearsOfExperience: number;

  @ApiProperty({ description: 'Doctor\'s bio or description' })
  @Column({ type: 'text', nullable: true })
  bio: string;

  @ApiProperty({ description: 'Whether the doctor is currently available' })
  @Column({ type: 'boolean', default: true })
  isAvailable: boolean;

  @ApiProperty({ description: 'Working hours - start time (HH:MM format)' })
  @Column({ type: 'varchar', length: 5, default: '09:00' })
  workingHoursStart: string;

  @ApiProperty({ description: 'Working hours - end time (HH:MM format)' })
  @Column({ type: 'varchar', length: 5, default: '17:00' })
  workingHoursEnd: string;

  @ApiProperty({ description: 'Appointment duration in minutes' })
  @Column({ type: 'int', default: 30 })
  appointmentDuration: number;

  @ApiProperty({ description: 'Date when the doctor was created' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Date when the doctor was last updated' })
  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToMany(() => Appointment, (appointment) => appointment.doctor)
  appointments: Appointment[];

  // Virtual property for full name
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
} 