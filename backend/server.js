require('dotenv').config();
const app = require('./app');
const { sequelize, initDb } = require('./config/db');

const PORT = process.env.PORT || 5000;

// Initialize database and start server
const startServer = async () => {
  try {
    // 1. Check/create database schema
    await initDb();

    // 2. Sync models with database
    await sequelize.authenticate();
    console.log('Database connection authenticated successfully.');
    
    // Sync tables (creates them if they don't exist)
    await sequelize.sync();
    console.log('Database tables synchronized.');

    // 3. Start listening
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to initialize server:', error);
    process.exit(1);
  }
};

startServer();
