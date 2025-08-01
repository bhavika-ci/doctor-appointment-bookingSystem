import {
  Controller,
  Get,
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
import { DoctorsService } from './doctors.service';
import { QueryDoctorDto } from './dto/query-doctor.dto';
import { Doctor, DoctorSpecialization } from './entities/doctor.entity';
import { SimpleAuthGuard } from '../auth/guards/simple-auth.guard';

@ApiTags('doctors')
@Controller('doctors')
@UseGuards(SimpleAuthGuard)
@ApiBearerAuth()
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all doctors with optional filtering and pagination' })
  @ApiResponse({
    status: 200,
    description: 'List of doctors retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/Doctor' },
        },
        meta: {
          type: 'object',
          properties: {
            page: { type: 'number' },
            limit: { type: 'number' },
            total: { type: 'number' },
            totalPages: { type: 'number' },
          },
        },
      },
    },
  })
  @ApiQuery({ name: 'specialization', enum: DoctorSpecialization, required: false })
  @ApiQuery({ name: 'search', required: false, description: 'Search by doctor name' })
  @ApiQuery({ name: 'isAvailable', required: false, description: 'Filter by availability' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: Number })
  async findAll(@Query() queryDto: QueryDoctorDto) {
    return await this.doctorsService.findAll(queryDto);
  }
} 