CREATE TABLE enclosure (
    id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        text NOT NULL UNIQUE
);

CREATE TABLE enclosure_slot (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    enclosure_id integer NOT NULL REFERENCES enclosure(id),
    slot_number integer NOT NULL CHECK (slot_number > 0),
    UNIQUE (enclosure_id, slot_number)
);

CREATE TABLE dog (
    id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    chip_number     text UNIQUE,
    name            text NOT NULL,
    gender          char(1) NOT NULL CHECK (gender IN ('F', 'M')),
    breed           text,
    intake_date     date NOT NULL,
    status          text NOT NULL DEFAULT 'in_shelter' CHECK (status IN ('in_shelter', 'adopted')),
    slot_id         integer UNIQUE REFERENCES enclosure_slot(id),
    CONSTRAINT dog_status_slot CHECK ((status = 'in_shelter') = (slot_id IS NOT NULL))
);

CREATE TABLE adopter (
    id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name       text NOT NULL,
    phone_number    text NOT NULL
);

CREATE TABLE adoption (
    id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dog_id      integer NOT NULL UNIQUE REFERENCES dog(id),
    adopter_id  integer NOT NULL REFERENCES adopter(id),
    adopted_at  date NOT NULL
);

CREATE VIEW v_free_slot AS
SELECT
    s.id AS slot_id,
    e.name AS enclosure,
    s.slot_number
FROM enclosure_slot s
JOIN enclosure e ON e.id = s.enclosure_id
LEFT JOIN dog d ON d.slot_id = s.id
WHERE d.id IS NULL;

CREATE VIEW v_enclosure_occupancy AS
SELECT
    e.name AS enclosure,
    count(s.id) AS slots,
    count(d.id) AS occupied,
    count(s.id) - count(d.id) AS free
FROM enclosure e
LEFT JOIN enclosure_slot s on s.enclosure_id = e.id
LEFT JOIN dog d ON d.slot_id = s.id
GROUP BY e.id, e.name;
