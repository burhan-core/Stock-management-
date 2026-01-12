-- Grant permissions to brhnm user on stock_management database
-- Run these commands in pgAdmin Query Tool or psql

-- Connect to the stock_management database first
\c stock_management

-- Grant schema permissions
GRANT ALL ON SCHEMA public TO brhnm;

-- Grant default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO brhnm;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO brhnm;

-- Make brhnm the owner of the schema (gives full control)
ALTER SCHEMA public OWNER TO brhnm;

-- Grant database-level permissions
GRANT ALL PRIVILEGES ON DATABASE stock_management TO brhnm;



