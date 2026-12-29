import { useEffect, useState } from 'react';
import { createVaccination, getVaccines } from '../services/api';
import type { Dog, Vaccine } from '../types';

interface AddVaccinationFormProps {
  dogs: Dog[];
  onVaccinationCreated: () => void;
}

function AddVaccinationForm({
  dogs,
  onVaccinationCreated,
}: AddVaccinationFormProps) {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [dogId, setDogId] = useState('');
  const [vaccineCode, setVaccineCode] = useState('');
  const [vaccinatedAt, setVaccinatedAt] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getVaccines()
      .then(setVaccines)
      .catch((err: Error) => setError(err.message));
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      await createVaccination({
        dog_id: Number(dogId),
        vaccine_code: vaccineCode,
        vaccinated_at: vaccinatedAt,
      });

      setDogId('');
      setVaccineCode('');
      setVaccinatedAt(new Date().toISOString().slice(0, 10));
      setSuccess('Вакцинация успешно добавлена!');
      onVaccinationCreated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Не удалось добавить вакцинацию',
      );
    }
  }

  return (
    <section className="add-form-section">
      <h2>Добавить вакцинацию</h2>

      <form className="add-vaccination-form" onSubmit={handleSubmit}>
        <label>
          Собака
          <select
            value={dogId}
            onChange={(event) => setDogId(event.target.value)}
            required
          >
            <option value="">Выберите собаку</option>
            {dogs.map((dog) => (
              <option key={dog.dog_id} value={dog.dog_id}>
                {dog.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Вакцина
          <select
            value={vaccineCode}
            onChange={(event) => setVaccineCode(event.target.value)}
            required
          >
            <option value="">Выберите вакцину</option>
            {vaccines.map((vaccine) => (
              <option key={vaccine.code} value={vaccine.code}>
                {vaccine.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Дата вакцинации
          <input
            type="date"
            value={vaccinatedAt}
            onChange={(event) => setVaccinatedAt(event.target.value)}
            required
          />
        </label>

        <button type="submit">Добавить вакцинацию</button>

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
      </form>
    </section>
  );
}

export default AddVaccinationForm;
