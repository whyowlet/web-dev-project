import { useEffect, useState } from 'react';
import { createDog, getFreeSlots } from '../services/api';
import type { Dog, FreeSlot, NewDog } from '../types';

interface AddDogFormProps {
  onDogCreated: (dog: Dog) => void;
}

function AddDogForm({ onDogCreated }: AddDogFormProps) {
  const [slots, setSlots] = useState<FreeSlot[]>([]);
  const [name, setName] = useState('');
  const [chipNumber, setChipNumber] = useState('');
  const [gender, setGender] = useState<'F' | 'M'>('F');
  const [breed, setBreed] = useState('');
  const [intakeDate, setIntakeDate] = useState('');
  const [slotId, setSlotId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getFreeSlots()
      .then(setSlots)
      .catch((err: Error) => setError(err.message));
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const newDog: NewDog = {
      name: name.trim(),
      chip_number: chipNumber.trim() || null,
      gender,
      breed: breed.trim() || null,
      intake_date: intakeDate,
      slot_id: Number(slotId),
    };

    try {
      const createdDog = await createDog(newDog);
      onDogCreated(createdDog);

      setName('');
      setChipNumber('');
      setGender('F');
      setBreed('');
      setIntakeDate('');
      setSlotId('');

      const updatedSlots = await getFreeSlots();
      setSlots(updatedSlots);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Не удалось добавить собаку',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-section">
      <h2>Добавить собаку</h2>

      <form className="dog-form" onSubmit={handleSubmit}>
        <label>
          Имя *
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>

        <label>
          Номер чипа
          <input
            value={chipNumber}
            onChange={(event) => setChipNumber(event.target.value)}
          />
        </label>

        <label>
          Пол *
          <select
            value={gender}
            onChange={(event) => setGender(event.target.value as 'F' | 'M')}
          >
            <option value="F">Самка</option>
            <option value="M">Самец</option>
          </select>
        </label>

        <label>
          Порода
          <input
            value={breed}
            onChange={(event) => setBreed(event.target.value)}
          />
        </label>

        <label>
          Дата поступления *
          <input
            type="date"
            value={intakeDate}
            onChange={(event) => setIntakeDate(event.target.value)}
            required
          />
        </label>

        <label>
          Свободное место *
          <select
            value={slotId}
            onChange={(event) => setSlotId(event.target.value)}
            required
          >
            <option value="">Выберите место</option>
            {slots.map((slot) => (
              <option key={slot.slot_id} value={slot.slot_id}>
                {slot.enclosure}, место №{slot.slot_number}
              </option>
            ))}
          </select>
        </label>

        {slots.length === 0 && <p>Свободных мест нет.</p>}

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading || slots.length === 0}>
          {loading ? 'Сохранение...' : 'Добавить собаку'}
        </button>
      </form>
    </section>
  );
}

export default AddDogForm;
