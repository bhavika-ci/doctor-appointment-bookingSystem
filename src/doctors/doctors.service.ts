import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor, DoctorSpecialization } from './entities/doctor.entity';
import { QueryDoctorDto } from './dto/query-doctor.dto';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {}

  async findAll(queryDto: QueryDoctorDto) {
    const { 
      specialization, 
      search, 
      isAvailable, 
      page = 1, 
      limit = 10 
    } = queryDto;

    const queryBuilder = this.doctorRepository.createQueryBuilder('doctor');

    // Apply filters
    if (specialization) {
      queryBuilder.andWhere('doctor.specialization = :specialization', { specialization });
    }

    if (search) {
      queryBuilder.andWhere(
        '(doctor.firstName ILIKE :search OR doctor.lastName ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (isAvailable !== undefined) {
      queryBuilder.andWhere('doctor.isAvailable = :isAvailable', { isAvailable });
    }

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('doctor.createdAt', 'DESC');

    const [doctors, total] = await queryBuilder.getManyAndCount();

    return {
      data: doctors,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
} 