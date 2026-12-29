BEGIN;

CREATE TABLE vaccine (
    code text PRIMARY KEY,
    name text NOT NULL
);

INSERT INTO vaccine (code, name) VALUES ('rabies', 'Бешенство');

CREATE TABLE vaccination (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dog_id integer NOT NULL REFERENCES dog(id),
    vaccine_code text NOT NULL REFERENCES vaccine(code),
    vaccinated_at date NOT NULL,
    CONSTRAINT vaccination_id_dog_vaccine UNIQUE (id, dog_id, vaccine_code)
);

ALTER TABLE stay ADD CONSTRAINT stay_id_dog UNIQUE (id, dog_id);

ALTER TABLE adoption
    ADD COLUMN dog_id integer,
    ADD COLUMN rabies_vaccination_id integer,
    ADD COLUMN rabies_code text NOT NULL DEFAULT 'rabies' CHECK (rabies_code = 'rabies');

UPDATE adoption a
    SET dog_id = s.dog_id
    FROM stay s
    WHERE s.id = a.stay_id;

ALTER TABLE adoption ALTER COLUMN dog_id SET NOT NULL;

ALTER TABLE adoption DROP CONSTRAINT adoption_stay_id;

ALTER TABLE adoption ADD CONSTRAINT adoption_stay_dog
    FOREIGN KEY (stay_id, dog_id) REFERENCES stay (id, dog_id);

ALTER TABLE adoption ADD CONSTRAINT adoption_rabies_dog
    FOREIGN KEY (rabies_vaccination_id, dog_id, rabies_code)
    REFERENCES vaccination (id, dog_id, vaccine_code);

ALTER TABLE adoption ADD CONSTRAINT adoption_requires_rabies
    CHECK (rabies_vaccination_id IS NOT NULL) NOT VALID;

COMMIT;
