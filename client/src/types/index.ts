export interface Dog {
  dog_id: number;
  name: string;
  chip_number: string | null;
  status: 'in_shelter' | 'adopted';
  slot_id: number | null;
}

export interface FreeSlot {
  slot_id: number;
  enclosure: string;
  slot_number: number;
}

export interface NewDog {
  name: string;
  chip_number: string | null;
  gender: 'F' | 'M';
  breed: string | null;
  intake_date: string;
  slot_id: number;
}

export interface EnclosureOccupancy {
  enclosure: string;
  slots: number;
  occupied: number;
  free: number;
}

export interface Vaccine {
  code: string;
  name: string;
}

export interface Vaccination {
  id: number;
  dog_id: number;
  dog_name: string;
  vaccine_code: string;
  vaccine_name: string;
  vaccinated_at: string;
}

export interface NewVaccination {
  dog_id: number;
  vaccine_code: string;
  vaccinated_at: string;
}
