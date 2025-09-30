import { api } from './api';
import { Patient } from '../store/patients.store';

// Mock data for development when API is not available
const mockPatients: Patient[] = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    gender: 'male',
    phone: '+998901234567',
    email: 'john.doe@example.com',
    notes: 'Regular checkup patient',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    firstName: 'Jane',
    lastName: 'Smith',
    gender: 'female',
    phone: '+998907654321',
    email: 'jane.smith@example.com',
    notes: 'Diabetes patient',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const patientsService = {
  async getAll(): Promise<Patient[]> {
    try {
      const response = await api.get('/patients');
      return response.data;
    } catch (error) {
      console.warn('API not available, using mock data for patients');
      return mockPatients;
    }
  },

  async getById(id: string): Promise<Patient> {
    try {
      const response = await api.get(`/patients/${id}`);
      return response.data;
    } catch (error) {
      console.warn('API not available, using mock data for patient');
      const patient = mockPatients.find(p => p.id === id);
      if (!patient) throw new Error('Patient not found');
      return patient;
    }
  },

  async create(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Patient> {
    try {
      const response = await api.post('/patients', patient);
      return response.data;
    } catch (error) {
      console.warn('API not available, simulating patient creation');
      const newPatient: Patient = {
        ...patient,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      mockPatients.push(newPatient);
      return newPatient;
    }
  },

  async update(id: string, patient: Partial<Patient>): Promise<Patient> {
    try {
      const response = await api.put(`/patients/${id}`, patient);
      return response.data;
    } catch (error) {
      console.warn('API not available, simulating patient update');
      const existingPatient = mockPatients.find(p => p.id === id);
      if (!existingPatient) throw new Error('Patient not found');
      const updatedPatient = { ...existingPatient, ...patient, updatedAt: new Date().toISOString() };
      const index = mockPatients.findIndex(p => p.id === id);
      mockPatients[index] = updatedPatient;
      return updatedPatient;
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/patients/${id}`);
    } catch (error) {
      console.warn('API not available, simulating patient deletion');
      const index = mockPatients.findIndex(p => p.id === id);
      if (index > -1) mockPatients.splice(index, 1);
    }
  }
};