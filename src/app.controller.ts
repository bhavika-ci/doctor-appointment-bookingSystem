import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('health')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Application is running',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Doctor Appointment Booking System API' },
        status: { type: 'string', example: 'running' },
        timestamp: { type: 'string', example: '2025-08-01T10:30:00.000Z' },
      },
    },
  })
  getHello() {
    return {
      message: 'Doctor Appointment Booking System API',
      status: 'running',
      timestamp: new Date().toISOString(),
    };
  }

  
} 