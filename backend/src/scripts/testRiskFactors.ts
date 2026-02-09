import pool from '../db/connection';
import { riskAnalysisService } from '../services/riskAnalysisService';

async function testRiskFactors() {
  try {
    console.log('Testing getRiskFactors...');
    const result = await riskAnalysisService.getRiskFactors();
    console.log('Success!');
    console.log('First Low Activity Account:', JSON.stringify(result.lowActivityAccounts[0], null, 2));
    console.log('First Underperforming Rep:', JSON.stringify(result.underperformingReps[0], null, 2));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    pool.end();
  }
}

testRiskFactors();
