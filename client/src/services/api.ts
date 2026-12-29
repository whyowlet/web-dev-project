import type {
  Dog,
  FreeSlot,
  NewDog,
  EnclosureOccupancy,
  Vaccine,
  Vaccination,
  NewVaccination,
} from '../types';

const API_URL = 'http://localhost:3000/api';

export async function getDogs(): Promise<Dog[]> {
  const response = await fetch(`${API_URL}/dogs`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить список собак');
  }

  return response.json();
}

export async function getFreeSlots(): Promise<FreeSlot[]> {
  const response = await fetch(`${API_URL}/slots/free`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить свободные места');
  }

  return response.json();
}

export async function createDog(dog: NewDog): Promise<Dog> {
  const response = await fetch(`${API_URL}/dogs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dog),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Не удалось добавить собаку');
  }

  return response.json();
}

export async function getOccupancy(): Promise<EnclosureOccupancy[]> {
  const response = await fetch(`${API_URL}/occupancy`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить статистику вольеров');
  }

  return response.json();
}

export async function getVaccines(): Promise<Vaccine[]> {
  const response = await fetch(`${API_URL}/vaccines`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить список вакцин');
  }

  return response.json();
}

export async function getVaccinations(): Promise<Vaccination[]> {
  const response = await fetch(`${API_URL}/vaccinations`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить список вакцинаций');
  }

  return response.json();
}

export async function createVaccination(
  vaccination: NewVaccination,
): Promise<Vaccination> {
  const response = await fetch(`${API_URL}/vaccinations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(vaccination),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Не удалось добавить вакцинацию');
  }

  return response.json();
}
