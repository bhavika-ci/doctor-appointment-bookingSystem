import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';

export class AvailableSlotsDto {
  @ApiProperty({
    description: 'ID of the doctor',
    example: 1,
  })
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  doctorId: number;

  @ApiProperty({
    description: 'Date to check for available slots (YYYY-MM-DD format)',
    example: '2025-08-01',
  })
  @IsDateString()
  date: string;
} 