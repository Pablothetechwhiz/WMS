import { Pool } from "pg";

const pool = new Pool({
   user: "postgres",
   password: "1111",
   host: "localhost",
   port: 5432,
   database: "tododb",
});

pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error connecting to database:', err.stack);
  }
  console.log('Connected to PostgreSQL database');
  release();
});

export default pool;
