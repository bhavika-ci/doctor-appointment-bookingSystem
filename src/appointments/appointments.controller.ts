import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { QueryAppointmentDto } from './dto/query-appointment.dto';
import { AvailableSlotsDto } from './dto/available-slots.dto';
import { SimpleAuthGuard } from '../auth/guards/simple-auth.guard';

import { Appointment, AppointmentStatus } from './entities/appointment.entity';

@ApiTags('appointments')
@Controller('appointments')
@UseGuards(SimpleAuthGuard)
@ApiBearerAuth()
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Book a new appointment' })
  @ApiResponse({
    status: 200,
    description: 'Appointment booked successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
        patientFirstName: { type: 'string', example: 'Jane' },
        patientLastName: { type: 'string', example: 'Doe' },
        patientEmail: { type: 'string', example: 'jane.doe@example.com' },
        patientPhone: { type: 'string', example: '+1234567890' },
        appointmentDate: { type: 'string', example: '2024-01-15' },
        startTime: { type: 'string', example: '09:00' },
        endTime: { type: 'string', example: '09:30' },
        status: { type: 'string', enum: ['scheduled', 'confirmed', 'cancelled', 'completed', 'no_show'], example: 'scheduled' },
        reason: { type: 'string', example: 'Regular checkup' },
        notes: { type: 'string', example: 'Patient prefers morning appointments' },
        doctorId: { type: 'number', example: 1 },
        createdAt: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
        updatedAt: { type: 'string', example: '2024-01-15T10:30:00.000Z' }
      }
    }
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data or appointment time outside working hours',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Time slot already booked',
  })
  async create(@Body() createAppointmentDto: CreateAppointmentDto): Promise<Appointment> {
    return await this.appointmentsService.create(createAppointmentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all appointments with optional filtering and pagination' })
  @ApiResponse({
    status: 200,
    description: 'List of appointments retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              patientFirstName: { type: 'string', example: 'Jane' },
              patientLastName: { type: 'string', example: 'Doe' },
              patientEmail: { type: 'string', example: 'jane.doe@example.com' },
              patientPhone: { type: 'string', example: '+1234567890' },
              appointmentDate: { type: 'string', example: '2024-01-15' },
              startTime: { type: 'string', example: '09:00' },
              endTime: { type: 'string', example: '09:30' },
              status: { type: 'string', enum: ['scheduled', 'confirmed', 'cancelled', 'completed', 'no_show'], example: 'scheduled' },
              reason: { type: 'string', example: 'Regular checkup' },
              notes: { type: 'string', example: 'Patient prefers morning appointments' },
              doctorId: { type: 'number', example: 1 },
              createdAt: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
              updatedAt: { type: 'string', example: '2024-01-15T10:30:00.000Z' }
            }
          },
        },
        meta: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 10 },
            total: { type: 'number', example: 25 },
            totalPages: { type: 'number', example: 3 },
          },
        },
      },
    },
  })
  @ApiQuery({ name: 'doctorId', required: false, description: 'Filter by doctor ID' })
  @ApiQuery({ name: 'status', enum: AppointmentStatus, required: false })
  @ApiQuery({ name: 'appointmentDate', required: false, description: 'Filter by date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'patientEmail', required: false, description: 'Filter by patient email' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: Number })
  async findAll(@Query() queryDto: QueryAppointmentDto) {
    return await this.appointmentsService.findAll(queryDto);
  }

  @Get('available-slots')
  @ApiOperation({ summary: 'Get available time slots for a doctor on a specific date' })
  @ApiResponse({
    status: 200,
    description: 'Available slots retrieved successfully',
    schema: {
      type: 'array',
      items: { type: 'string', example: '09:00' },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  @ApiQuery({ name: 'doctorId', description: 'Doctor ID' })
  @ApiQuery({ name: 'date', description: 'Date to check (YYYY-MM-DD format)' })
  async getAvailableSlots(@Query() availableSlotsDto: AvailableSlotsDto): Promise<string[]> {
    return await this.appointmentsService.getAvailableSlots(availableSlotsDto);
  }






} 