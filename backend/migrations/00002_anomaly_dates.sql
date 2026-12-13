-- +goose Up

ALTER TABLE anomalies ADD COLUMN IF NOT EXISTS event_date date;
ALTER TABLE anomalies ADD COLUMN IF NOT EXISTS model_name text;
ALTER TABLE anomalies ADD COLUMN IF NOT EXISTS impact_summary text NOT NULL DEFAULT '';

-- +goose Down

ALTER TABLE anomalies DROP COLUMN IF EXISTS impact_summary;
ALTER TABLE anomalies DROP COLUMN IF EXISTS model_name;
ALTER TABLE anomalies DROP COLUMN IF EXISTS event_date;
