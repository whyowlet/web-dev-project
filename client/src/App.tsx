import { useEffect, useState } from 'react';
import { getDogs, getOccupancy, getVaccinations } from './services/api';
import type { Dog, EnclosureOccupancy, Vaccination } from './types';
import './App.css';
import AddDogForm from './components/AddDogForm';
import VaccinationList from './components/VaccinationList';
import AddVaccinationForm from './components/AddVaccinationForm';

function App() {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [occupancy, setOccupancy] = useState<EnclosureOccupancy[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const dogsInShelter = dogs.filter(
    (dog) => dog.status === 'in_shelter',
  ).length;

  const adoptedDogs = dogs.filter((dog) => dog.status === 'adopted').length;

  const refreshVaccinations = () => {
    getVaccinations()
      .then(setVaccinations)
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    getDogs()
      .then((data) => {
        setDogs(data);
      })
      .catch((err: Error) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
    getOccupancy()
      .then(setOccupancy)
      .catch((error) => console.error(error));
    getVaccinations()
      .then(setVaccinations)
      .catch((error) => console.error(error));
  }, []);

  return (
    <main className="app">
      <header className="header">
        <h1>dogs-shelter</h1>
        <p>Система учёта приюта для бездомных собак</p>
      </header>

      <AddDogForm
        onDogCreated={(newDog) => {
          setDogs((currentDogs) => [...currentDogs, newDog]);
        }}
      />

      <section className="stats">
        <div className="stat-card">
          <span className="stat-label">Всего собак</span>
          <strong>{dogs.length}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">В приюте</span>
          <strong>{dogsInShelter}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Пристроено</span>
          <strong>{adoptedDogs}</strong>
        </div>
      </section>

      <section className="occupancy-section">
        <h2>Заполненность вольеров</h2>

        <div className="occupancy-grid">
          {occupancy.map((item) => (
            <div className="occupancy-card" key={item.enclosure}>
              <h3>Вольер {item.enclosure}</h3>

              <p>Всего мест: {item.slots}</p>
              <p>Занято: {item.occupied}</p>
              <p>Свободно: {item.free}</p>

              <div className="occupancy-progress">
                <div
                  className="occupancy-progress-fill"
                  style={{
                    width: `${item.slots > 0 ? (item.occupied / item.slots) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="dogs-section">
        <h2>Список собак</h2>

        {loading && <p>Загрузка данных...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <div className="dogs-list">
            {dogs.map((dog) => (
              <article className="dog-card" key={dog.dog_id}>
                <h3>{dog.name}</h3>
                <p>
                  <strong>Номер чипа:</strong> {dog.chip_number ?? 'Не указан'}
                </p>
                <p>
                  <strong>Статус:</strong>{' '}
                  {dog.status === 'in_shelter' ? 'В приюте' : 'Пристроена'}
                </p>
                <p>
                  <strong>Место:</strong>{' '}
                  {dog.slot_id !== null
                    ? `Слот №${dog.slot_id}`
                    : 'Не занимает слот'}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <AddVaccinationForm
        dogs={dogs}
        onVaccinationCreated={refreshVaccinations}
      />
      <VaccinationList vaccinations={vaccinations} />
    </main>
  );
}

export default App;
