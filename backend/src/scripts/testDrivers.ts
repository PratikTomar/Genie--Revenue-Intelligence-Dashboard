import pool from '../db/connection';
import { analyticsService } from '../services/analyticsService';

async function testDrivers() {
  try {
    console.log('Testing getRevenueDrivers...');
    const result = await analyticsService.getRevenueDrivers();
    console.log('Success:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    pool.end();
  }
}

testDrivers();
