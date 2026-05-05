# AGRO-ID Listener

Serviciu Node.js care captureaza pachetele TCP/UDP de la dispozitivul ITineris AGRO-ID si le salveaza in Supabase pentru analiza.

## Deploy Railway (fara Git)

1. Mergi pe railway.app → New Project → Deploy from local directory
2. Uploadezi acest folder (zip)
3. Adaugi variabilele de mediu din .env.example

## SQL Supabase

```sql
CREATE TABLE agroid_raw_packets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  received_at timestamptz NOT NULL DEFAULT now(),
  protocol text NOT NULL,
  source_ip text,
  source_port integer,
  raw_hex text,
  raw_ascii text,
  raw_base64 text,
  size_bytes integer,
  parsed boolean DEFAULT false,
  parsed_data jsonb
);
CREATE INDEX ON agroid_raw_packets (received_at DESC);
CREATE INDEX ON agroid_raw_packets (source_ip);
```
