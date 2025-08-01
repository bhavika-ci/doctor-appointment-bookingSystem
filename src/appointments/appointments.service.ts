import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Appointment, AppointmentStatus } from './entities/appointment.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { QueryAppointmentDto } from './dto/query-appointment.dto';
import { AvailableSlotsDto } from './dto/available-slots.dto';


@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto): Promise<Appointment> {
    const { doctorId, appointmentDate, startTime } = createAppointmentDto;

    // Check if doctor exists
    const doctor = await this.doctorRepository.findOne({
      where: { id: doctorId },
    });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${doctorId} not found`);
    }

    // Check if doctor is available
    if (!doctor.isAvailable) {
      throw new BadRequestException('Doctor is not available for appointments');
    }

    // Convert appointment date string to Date object
    const appointmentDateObj = new Date(appointmentDate);
    
    // Check if appointment date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (appointmentDateObj < today) {
      throw new BadRequestException('Cannot book appointments in the past');
    }

    // Calculate end time based on doctor's appointment duration
    const endTime = this.calculateEndTime(startTime, doctor.appointmentDuration);

    // Check if the requested time slot is within doctor's working hours
    if (!this.isWithinWorkingHours(startTime, endTime, doctor.workingHoursStart, doctor.workingHoursEnd)) {
      throw new BadRequestException('Appointment time is outside doctor\'s working hours');
    }

    // Check for double booking
    const conflictingAppointment = await this.findConflictingAppointment(
      doctorId,
      appointmentDateObj,
      startTime,
      endTime,
    );

    if (conflictingAppointment) {
      throw new ConflictException('This time slot is already booked');
    }

    // Create the appointment
    const appointment = this.appointmentRepository.create({
      ...createAppointmentDto,
      appointmentDate: appointmentDateObj,
      endTime,
      status: AppointmentStatus.SCHEDULED,
    });

    return await this.appointmentRepository.save(appointment);
  }

  async findAll(queryDto: QueryAppointmentDto) {
    const { 
      doctorId, 
      status, 
      appointmentDate, 
      patientEmail, 
      page = 1, 
      limit = 10 
    } = queryDto;

    const queryBuilder = this.appointmentRepository.createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.doctor', 'doctor');

    // Apply filters
    if (doctorId) {
      queryBuilder.andWhere('appointment.doctorId = :doctorId', { doctorId });
    }

    if (status) {
      queryBuilder.andWhere('appointment.status = :status', { status });
    }

    if (appointmentDate) {
      const dateObj = new Date(appointmentDate);
      queryBuilder.andWhere('DATE(appointment.appointmentDate) = DATE(:appointmentDate)', { 
        appointmentDate: dateObj 
      });
    }

    if (patientEmail) {
      queryBuilder.andWhere('appointment.patientEmail = :patientEmail', { patientEmail });
    }

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by appointment date and time
    queryBuilder.orderBy('appointment.appointmentDate', 'ASC')
      .addOrderBy('appointment.startTime', 'ASC');

    const [appointments, total] = await queryBuilder.getManyAndCount();

    return {
      data: appointments,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id },
      relations: ['doctor'],
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    return appointment;
  }



  async getAvailableSlots(availableSlotsDto: AvailableSlotsDto): Promise<string[]> {
    const { doctorId, date } = availableSlotsDto;

    // Check if doctor exists
    const doctor = await this.doctorRepository.findOne({
      where: { id: doctorId },
    });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${doctorId} not found`);
    }

    // Check if doctor is available
    if (!doctor.isAvailable) {
      return [];
    }

    const appointmentDate = new Date(date);
    
    // Check if date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (appointmentDate < today) {
      return [];
    }

    // Get all booked appointments for this doctor on this date
    const bookedAppointments = await this.appointmentRepository.find({
      where: {
        doctorId,
        appointmentDate,
        status: Between(AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED),
      },
    });

    // Generate all possible time slots
    const allSlots = this.generateTimeSlots(
      doctor.workingHoursStart,
      doctor.workingHoursEnd,
      doctor.appointmentDuration,
    );
    
    // Filter out booked slots
    const availableSlots = allSlots.filter(slot => {
    const slotEndTime = this.calculateEndTime(slot, doctor.appointmentDuration);
      
      // Check if this slot conflicts with any booked appointment
      return !bookedAppointments.some(appointment => {
        return (
          (slot >= appointment.startTime && slot < appointment.endTime) ||
          (slotEndTime > appointment.startTime && slotEndTime <= appointment.endTime) ||
          (slot <= appointment.startTime && slotEndTime >= appointment.endTime)
        );
      });
    });

    return availableSlots;
  }



  private calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(hours, minutes, 0, 0);
    
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);
    
    const endHours = endDate.getHours().toString().padStart(2, '0');
    const endMinutes = endDate.getMinutes().toString().padStart(2, '0');
    
    return `${endHours}:${endMinutes}`;
  }

  private isWithinWorkingHours(
    startTime: string,
    endTime: string,
    workingStart: string,
    workingEnd: string,
  ): boolean {
    return startTime >= workingStart && endTime <= workingEnd;
  }

  private async findConflictingAppointment(
    doctorId: number,
    appointmentDate: Date,
    startTime: string,
    endTime: string,
    excludeAppointmentId?: number,
  ): Promise<Appointment | null> {
    const queryBuilder = this.appointmentRepository.createQueryBuilder('appointment')
      .where('appointment.doctorId = :doctorId', { doctorId })
      .andWhere('appointment.appointmentDate = :appointmentDate', { appointmentDate })
      .andWhere('appointment.status IN (:...statuses)', {
        statuses: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED],
      })
      .andWhere(
        '(appointment.startTime < :endTime AND appointment.endTime > :startTime)',
        { startTime, endTime }
      );

    if (excludeAppointmentId) {
      queryBuilder.andWhere('appointment.id != :excludeId', { excludeId: excludeAppointmentId });
    }

    return await queryBuilder.getOne();
  }

  private generateTimeSlots(
    startTime: string,
    endTime: string,
    durationMinutes: number,
  ): string[] {
    const slots: string[] = [];
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);

    let currentTime = new Date();
    currentTime.setHours(startHours, startMinutes, 0, 0);

    const endDateTime = new Date();
    endDateTime.setHours(endHours, endMinutes, 0, 0);

    while (currentTime < endDateTime) {
      const hours = currentTime.getHours().toString().padStart(2, '0');
      const minutes = currentTime.getMinutes().toString().padStart(2, '0');
      slots.push(`${hours}:${minutes}`);

      currentTime.setTime(currentTime.getTime() + durationMinutes * 60000);
    }

    return slots;
  }


} 