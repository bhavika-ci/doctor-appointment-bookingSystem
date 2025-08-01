import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Doctor, DoctorSpecialization } from '../doctors/entities/doctor.entity';

async function seed() {
  console.log('Starting database seeding...');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const doctorRepository = app.get(getRepositoryToken(Doctor));

  try {
    // Check if doctors already exist
    const existingDoctors = await doctorRepository.count();
    if (existingDoctors > 0) {
      console.log(`Found ${existingDoctors} existing doctors. Skipping seeding.`);
      await app.close();
      return;
    }

    const doctorsData = [
      {
        firstName: 'Dr. Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@medical.com',
        phone: '+1-555-0101',
        specialization: DoctorSpecialization.CARDIOLOGY,
        licenseNumber: 'MD-CARD-001',
        yearsOfExperience: 15,
        bio: 'Experienced cardiologist specializing in interventional cardiology and heart disease prevention.',
        isAvailable: true,
        workingHoursStart: '08:00',
        workingHoursEnd: '16:00',
        appointmentDuration: 45,
      },
      {
        firstName: 'Dr. Michael',
        lastName: 'Chen',
        email: 'michael.chen@medical.com',
        phone: '+1-555-0102',
        specialization: DoctorSpecialization.DERMATOLOGY,
        licenseNumber: 'MD-DERM-002',
        yearsOfExperience: 12,
        bio: 'Board-certified dermatologist with expertise in skin cancer detection and cosmetic dermatology.',
        isAvailable: true,
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00',
        appointmentDuration: 30,
      },
      {
        firstName: 'Dr. Emily',
        lastName: 'Rodriguez',
        email: 'emily.rodriguez@medical.com',
        phone: '+1-555-0103',
        specialization: DoctorSpecialization.PEDIATRICS,
        licenseNumber: 'MD-PED-003',
        yearsOfExperience: 8,
        bio: 'Pediatrician dedicated to providing comprehensive care for children from birth through adolescence.',
        isAvailable: true,
        workingHoursStart: '08:30',
        workingHoursEnd: '16:30',
        appointmentDuration: 30,
      },
      {
        firstName: 'Dr. James',
        lastName: 'Wilson',
        email: 'james.wilson@medical.com',
        phone: '+1-555-0104',
        specialization: DoctorSpecialization.NEUROLOGY,
        licenseNumber: 'MD-NEUR-004',
        yearsOfExperience: 20,
        bio: 'Neurologist specializing in stroke treatment, epilepsy, and movement disorders.',
        isAvailable: true,
        workingHoursStart: '07:00',
        workingHoursEnd: '15:00',
        appointmentDuration: 60,
      },
      {
        firstName: 'Dr. Lisa',
        lastName: 'Thompson',
        email: 'lisa.thompson@medical.com',
        phone: '+1-555-0105',
        specialization: DoctorSpecialization.ORTHOPEDICS,
        licenseNumber: 'MD-ORTH-005',
        yearsOfExperience: 18,
        bio: 'Orthopedic surgeon with expertise in joint replacement and sports medicine.',
        isAvailable: true,
        workingHoursStart: '08:00',
        workingHoursEnd: '18:00',
        appointmentDuration: 45,
      },
      {
        firstName: 'Dr. David',
        lastName: 'Brown',
        email: 'david.brown@medical.com',
        phone: '+1-555-0106',
        specialization: DoctorSpecialization.PSYCHIATRY,
        licenseNumber: 'MD-PSYCH-006',
        yearsOfExperience: 14,
        bio: 'Psychiatrist specializing in mood disorders, anxiety, and cognitive behavioral therapy.',
        isAvailable: true,
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00',
        appointmentDuration: 50,
      },
      {
        firstName: 'Dr. Maria',
        lastName: 'Garcia',
        email: 'maria.garcia@medical.com',
        phone: '+1-555-0107',
        specialization: DoctorSpecialization.INTERNAL_MEDICINE,
        licenseNumber: 'MD-INT-007',
        yearsOfExperience: 16,
        bio: 'Internal medicine specialist focusing on preventive care and chronic disease management.',
        isAvailable: true,
        workingHoursStart: '08:00',
        workingHoursEnd: '16:00',
        appointmentDuration: 30,
      },
      {
        firstName: 'Dr. Robert',
        lastName: 'Taylor',
        email: 'robert.taylor@medical.com',
        phone: '+1-555-0108',
        specialization: DoctorSpecialization.SURGERY,
        licenseNumber: 'MD-SURG-008',
        yearsOfExperience: 22,
        bio: 'General surgeon with extensive experience in minimally invasive procedures.',
        isAvailable: true,
        workingHoursStart: '07:30',
        workingHoursEnd: '15:30',
        appointmentDuration: 60,
      },
      {
        firstName: 'Dr. Jennifer',
        lastName: 'Lee',
        email: 'jennifer.lee@medical.com',
        phone: '+1-555-0109',
        specialization: DoctorSpecialization.CARDIOLOGY,
        licenseNumber: 'MD-CARD-009',
        yearsOfExperience: 11,
        bio: 'Cardiologist specializing in electrophysiology and cardiac rhythm disorders.',
        isAvailable: false,
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00',
        appointmentDuration: 45,
      },
      {
        firstName: 'Dr. Thomas',
        lastName: 'Anderson',
        email: 'thomas.anderson@medical.com',
        phone: '+1-555-0110',
        specialization: DoctorSpecialization.DERMATOLOGY,
        licenseNumber: 'MD-DERM-010',
        yearsOfExperience: 9,
        bio: 'Dermatologist with expertise in pediatric dermatology and rare skin conditions.',
        isAvailable: true,
        workingHoursStart: '10:00',
        workingHoursEnd: '18:00',
        appointmentDuration: 30,
      },
    ];

    const doctors = doctorRepository.create(doctorsData);
    await doctorRepository.save(doctors);
    
    console.log(`Successfully seeded ${doctors.length} doctors!`);
    console.log('Sample doctors added:');
    doctors.forEach((doctor, index) => {
      console.log(`   ${index + 1}. ${doctor.fullName} - ${doctor.specialization}`);
    });

  } catch (error) {
    console.error('Error during seeding:', error.message);
    process.exit(1);
  } finally {
    await app.close();
  }
}

seed(); 