import dotenv from 'dotenv';
import pool from '../db/connection';

dotenv.config();

async function initDb() {
  console.log('🚀 Initializing database schema...');

  try {
    // Create accounts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS accounts (
        account_id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        industry VARCHAR(100),
        segment VARCHAR(50)
      );
    `);
    console.log('Created accounts table');

    // Create reps table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reps (
        rep_id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL
      );
    `);
    console.log('Created reps table');

    // Create deals table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS deals (
        deal_id VARCHAR(50) PRIMARY KEY,
        account_id VARCHAR(50) REFERENCES accounts(account_id),
        rep_id VARCHAR(50) REFERENCES reps(rep_id),
        stage VARCHAR(50),
        amount NUMERIC(15, 2),
        created_at TIMESTAMP,
        closed_at TIMESTAMP
      );
    `);
    console.log('Created deals table');

    // Create activities table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS activities (
        activity_id VARCHAR(50) PRIMARY KEY,
        deal_id VARCHAR(50) REFERENCES deals(deal_id),
        type VARCHAR(50),
        timestamp TIMESTAMP
      );
    `);
    console.log('Created activities table');

    // Create targets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS targets (
        month DATE PRIMARY KEY,
        target NUMERIC(15, 2)
      );
    `);
    console.log('Created targets table');

    console.log('Database initialization completed successfully!');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initDb();
