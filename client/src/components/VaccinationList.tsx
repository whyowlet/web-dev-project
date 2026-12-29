import type { Vaccination } from '../types';

interface VaccinationListProps {
  vaccinations: Vaccination[];
}

function VaccinationList({ vaccinations }: VaccinationListProps) {
  return (
    <section className="vaccination-section">
      <h2>История вакцинаций</h2>

      {vaccinations.length === 0 ? (
        <p>Записей о вакцинациях пока нет.</p>
      ) : (
        <div className="vaccination-list">
          {vaccinations.map((item) => (
            <div className="vaccination-card" key={item.id}>
              <h3>{item.dog_name}</h3>
              <p>Вакцина: {item.vaccine_name}</p>
              <p>
                Дата:{' '}
                {new Date(item.vaccinated_at).toLocaleDateString('ru-RU', {
                  timeZone: 'UTC',
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default VaccinationList;
