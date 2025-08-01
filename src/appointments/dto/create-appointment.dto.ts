import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsNumber,
  IsDateString,
  IsOptional,
  IsEnum,
  Length,
  Matches,
} from 'class-validator';
import { AppointmentStatus } from '../entities/appointment.entity';

export class CreateAppointmentDto {
  @ApiProperty({
    description: 'Patient\'s first name',
    example: 'Jane',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @Length(2, 100)
  patientFirstName: string;

  @ApiProperty({
    description: 'Patient\'s last name',
    example: 'Smith',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @Length(2, 100)
  patientLastName: string;

  @ApiProperty({
    description: 'Patient\'s email address',
    example: 'jane.smith@email.com',
  })
  @IsEmail()
  patientEmail: string;

  @ApiProperty({
    description: 'Patient\'s phone number',
    example: '+1234567890',
  })
  @IsString()
  @Matches(/^\+?[\d\s\-\(\)]+$/, {
    message: 'Phone number must be a valid format',
  })
  patientPhone: string;

  @ApiProperty({
    description: 'ID of the doctor for this appointment',
    example: 1,
  })
  @IsNumber()
  doctorId: number;

  @ApiProperty({
    description: 'Date of the appointment (YYYY-MM-DD format)',
    example: '2025-08-01',
  })
  @IsDateString()
  appointmentDate: string;

  @ApiProperty({
    description: 'Start time of the appointment (HH:MM format)',
    example: '14:00',
  })
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Time must be in HH:MM format',
  })
  startTime: string;

  @ApiProperty({
    description: 'Reason for the appointment',
    example: 'Regular checkup',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({
    description: 'Additional notes for the appointment',
    example: 'Patient prefers morning appointments',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Status of the appointment',
    enum: AppointmentStatus,
    example: AppointmentStatus.SCHEDULED,
    default: AppointmentStatus.SCHEDULED,
    required: false,
  })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;
} 