const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config();

const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ig_login',
  waitForConnections: true,
  connectionLimit: 10,
});

async function ensureTable(){
  await pool.query(`
    CREATE TABLE IF NOT EXISTS logins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      identifier VARCHAR(255) NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

async function ensureColumns(){
  const dbName = process.env.DB_NAME || 'ig_login';
  try{
    const [rows] = await pool.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'logins' AND COLUMN_NAME = 'password'`,
      [dbName]
    );
    if(!rows || rows.length === 0){
      console.log('Adding missing column `password` to `logins` table');
      await pool.query("ALTER TABLE logins ADD COLUMN password VARCHAR(255) NOT NULL AFTER identifier");
    }
  } catch(err){
    console.error('Error checking/adding columns:', err.message);
  }
}

app.post('/login', async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) return res.status(400).json({ success: false, error: 'Missing fields' });
  try {
    await ensureTable();
    await ensureColumns();
    await pool.execute('INSERT INTO logins (identifier, password) VALUES (?, ?)', [identifier, password]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on port ${port}`));
