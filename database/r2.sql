BEGIN;

CREATE TABLE stay (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dog_id integer NOT NULL REFERENCES dog(id),
    slot_id integer REFERENCES enclosure_slot(id),
    arrived_at date NOT NULL,
    left_at date,
    CONSTRAINT stay_dates CHECK (left_at IS NULL or left_at >= arrived_at),
    CONSTRAINT stay_occupies_slot CHECK (left_at IS NOT NULL or slot_id IS NOT NULL)
);

CREATE UNIQUE INDEX stay_one_active_per_dog_idx ON stay (dog_id) WHERE left_at IS NULL;
CREATE UNIQUE INDEX stay_one_active_per_slot_idx ON stay (slot_id) WHERE left_at IS NULL;

INSERT INTO stay (dog_id, slot_id, arrived_at, left_at)
SELECT d.id, d.slot_id, d.intake_date, a.adopted_at
FROM dog d
LEFT JOIN adoption a ON a.dog_id = d.id
ORDER BY d.id;

ALTER TABLE adoption ADD COLUMN stay_id integer REFERENCES stay(id);

UPDATE adoption a
SET stay_id = s.id
FROM stay s
WHERE s.dog_id = a.dog_id;

ALTER TABLE adoption ALTER COLUMN stay_id SET NOT NULL;
ALTER TABLE adoption ADD CONSTRAINT adoption_stay_id UNIQUE (stay_id);
ALTER TABLE adoption DROP COLUMN dog_id;

DROP VIEW v_free_slot;
DROP VIEW v_enclosure_occupancy;

ALTER TABLE dog DROP CONSTRAINT dog_status_slot;
ALTER TABLE dog
    DROP COLUMN status,
    DROP COLUMN slot_id,
    DROP COLUMN intake_date;

CREATE VIEW v_dog_current AS
SELECT
    d.id AS dog_id,
    d.name,
    d.chip_number,
    CASE WHEN s.id IS NULL THEN 'adopted' ELSE 'in_shelter' END AS status,
    s.slot_id
FROM dog d
LEFT JOIN stay s ON s.dog_id = d.id AND s.left_at IS NULL;

CREATE VIEW v_free_slot AS
SELECT
    sl.id AS slot_id,
    e.name AS enclosure,
    sl.slot_number
FROM enclosure_slot sl
JOIN enclosure e ON e.id = sl.enclosure_id
LEFT JOIN stay s ON s.slot_id = sl.id AND s.left_at IS NULL
WHERE s.id IS NULL;

CREATE VIEW v_enclosure_occupancy AS
SELECT
    e.name AS enclosure,
    count(sl.id) AS slots,
    count(s.id) AS occupied,
    count(sl.id) - count(s.id) AS free
FROM enclosure e
LEFT JOIN enclosure_slot sl ON sl.enclosure_id = e.id
LEFT JOIN stay s ON s.slot_id = sl.id AND s.left_at IS NULL
GROUP BY e.id, e.name;

COMMIT;
