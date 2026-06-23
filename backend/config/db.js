const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');
require('dotenv').config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS === 'yourpassword' ? '' : (process.env.DB_PASS || '');
const DB_NAME = (process.env.DB_NAME || 'project_portal_db') + (process.env.NODE_ENV === 'test' ? '_test' : '');

const initDb = async () => {
  if (process.env.NODE_ENV === 'test') {
    return; // No database setup needed for SQLite in-memory
  }
  
  try {
    // Try to connect to MySQL server to ensure database exists
    const connection = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASS
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
    await connection.end();
    console.log(`Database '${DB_NAME}' checked/created successfully.`);
  } catch (err) {
    console.warn(`Warning: Could not auto-create database (error: ${err.message}). Make sure database exists.`);
  }
};

const sequelize = process.env.NODE_ENV === 'test'
  ? new Sequelize({
      dialect: 'sqlite',
      storage: ':memory:',
      logging: false,
      define: {
        timestamps: true,
        underscored: true
      }
    })
  : new Sequelize(DB_NAME, DB_USER, DB_PASS, {
      host: DB_HOST,
      port: DB_PORT,
      dialect: 'mysql',
      logging: false,
      define: {
        timestamps: true,
        underscored: true
      }
    });

module.exports = {
  sequelize,
  initDb
};
