import express from 'express';
import cors from 'cors';
import { pool } from './db/pool.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'dogs-shelter API is running',
  });
});

app.get('/api/db-test', async (_req, res) => {
  try {
    const result = await pool.query('SELECT current_database() AS database');

    res.json({
      status: 'ok',
      message: 'Database connection successful',
      database: result.rows[0].database,
    });
  } catch (error) {
    console.error('Database connection error:', error);

    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
    });
  }
});

app.get('/api/dogs', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        dog_id,
        name,
        chip_number,
        status,
        slot_id
      FROM v_dog_current
      ORDER BY dog_id
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching dogs:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch dogs',
    });
  }
});

app.post('/api/dogs', async (req, res) => {
  const { name, chip_number, gender, breed, intake_date, slot_id } = req.body;

  if (!name || !gender || !intake_date || !slot_id) {
    return res.status(400).json({
      message: 'Необходимо заполнить имя, пол, дату поступления и место',
    });
  }

  if (!['F', 'M'].includes(gender)) {
    return res.status(400).json({
      message: 'Пол должен быть F или M',
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const dogResult = await client.query(
      `INSERT INTO dog (name, chip_number, gender, breed)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [name.trim(), chip_number || null, gender, breed || null],
    );

    const dogId = dogResult.rows[0].id;

    await client.query(
      `INSERT INTO stay (dog_id, slot_id, arrived_at)
       VALUES ($1, $2, $3)`,
      [dogId, slot_id, intake_date],
    );

    await client.query('COMMIT');

    const result = await client.query(
      `SELECT * FROM v_dog_current WHERE dog_id = $1`,
      [dogId],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating dog:', error);

    res.status(500).json({
      message:
        'Не удалось добавить собаку. Проверьте данные и свободное место.',
    });
  } finally {
    client.release();
  }
});

app.get('/api/slots/free', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT slot_id, enclosure, slot_number
      FROM v_free_slot
      ORDER BY enclosure, slot_number
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching free slots:', error);
    res.status(500).json({
      message: 'Не удалось получить свободные места',
    });
  }
});

app.get('/api/occupancy', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT enclosure, slots, occupied, free
      FROM v_enclosure_occupancy
      ORDER BY enclosure
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching occupancy:', error);
    res.status(500).json({
      message: 'Не удалось получить информацию о вольерах',
    });
  }
});

app.get('/api/vaccines', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT code, name FROM vaccine ORDER BY name',
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching vaccines:', error);
    res.status(500).json({ message: 'Не удалось загрузить список вакцин' });
  }
});

app.get('/api/vaccinations', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        vaccination.id,
        vaccination.dog_id,
        dog.name AS dog_name,
        vaccination.vaccine_code,
        vaccine.name AS vaccine_name,
        vaccination.vaccinated_at
      FROM vaccination
      JOIN dog ON dog.id = vaccination.dog_id
      JOIN vaccine ON vaccine.code = vaccination.vaccine_code
      ORDER BY vaccination.vaccinated_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching vaccinations:', error);
    res.status(500).json({ message: 'Не удалось загрузить список вакцинаций' });
  }
});

app.post('/api/vaccinations', async (req, res) => {
  const { dog_id, vaccine_code, vaccinated_at } = req.body;

  if (!dog_id || !vaccine_code || !vaccinated_at) {
    return res.status(400).json({
      message: 'Необходимо заполнить все поля',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO vaccination (dog_id, vaccine_code, vaccinated_at)
       VALUES ($1, $2, $3)
       RETURNING id, dog_id, vaccine_code, vaccinated_at`,
      [dog_id, vaccine_code, vaccinated_at],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating vaccination:', error);
    res.status(500).json({
      message: 'Не удалось добавить вакцинацию',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
