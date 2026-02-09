import fs from 'fs';
import path from 'path';
import pool from '../db/connection';

interface Account {
  account_id: string;
  name: string;
  industry: string;
  segment: string;
}

interface Rep {
  rep_id: string;
  name: string;
}

interface Deal {
  deal_id: string;
  account_id: string;
  rep_id: string;
  stage: string;
  amount: number | null;
  created_at: string;
  closed_at: string | null;
}

interface Activity {
  activity_id: string;
  deal_id: string;
  type: string;
  timestamp: string;
}

interface Target {
  month: string;
  target: number;
}

async function importData() {
  console.log('🚀 Starting data import...');
  
  try {
    // Read JSON files
    const accounts = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../skygeni-assignment-data/accounts.json'), 'utf8')) as Account[];
    const reps = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../skygeni-assignment-data/reps.json'), 'utf8')) as Rep[];
    const deals = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../skygeni-assignment-data/deals.json'), 'utf8')) as Deal[];
    const activities = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../skygeni-assignment-data/activities.json'), 'utf8')) as Activity[];
    const targets = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../skygeni-assignment-data/targets.json'), 'utf8')) as Target[];

    console.log(`📊 Read ${accounts.length} accounts, ${reps.length} reps, ${deals.length} deals, ${activities.length} activities, ${targets.length} targets`);

    // Import accounts
    console.log('📝 Importing accounts...');
    for (const account of accounts) {
      await pool.query(
        'INSERT INTO accounts (account_id, name, industry, segment) VALUES ($1, $2, $3, $4) ON CONFLICT (account_id) DO NOTHING',
        [account.account_id, account.name, account.industry, account.segment]
      );
    }

    // Import reps
    console.log('👥 Importing reps...');
    for (const rep of reps) {
      await pool.query(
        'INSERT INTO reps (rep_id, name) VALUES ($1, $2) ON CONFLICT (rep_id) DO NOTHING',
        [rep.rep_id, rep.name]
      );
    }

    // Import targets
    console.log('🎯 Importing targets...');
    for (const target of targets) {
      await pool.query(
        'INSERT INTO targets (month, target) VALUES ($1, $2) ON CONFLICT (month) DO NOTHING',
        [target.month + '-01', target.target]
      );
    }

    // Calculate segment averages for imputation
    console.log('🔢 Calculating segment averages...');
    const segmentTotals = new Map<string, { total: number; count: number }>();

    deals.forEach(deal => {
      if (deal.amount && deal.account_id) {
        const account = accounts.find(a => a.account_id === deal.account_id);
        if (account) {
          const current = segmentTotals.get(account.segment) || { total: 0, count: 0 };
          segmentTotals.set(account.segment, {
            total: current.total + deal.amount,
            count: current.count + 1
          });
        }
      }
    });

    const segmentAverages = new Map<string, number>();
    segmentTotals.forEach((data, segment) => {
      segmentAverages.set(segment, data.total / data.count);
    });

    console.log(`📈 Segment averages: SMB: $${segmentAverages.get('SMB')?.toFixed(0)}, Mid-Market: $${segmentAverages.get('Mid-Market')?.toFixed(0)}, Enterprise: $${segmentAverages.get('Enterprise')?.toFixed(0)}`);

    // Clean and import deals
    console.log('💰 Importing deals...');
    const cleanedDeals = deals.map(deal => {
      const cleaned = { ...deal };

      // Handle null amounts with segment averages
      if (!cleaned.amount && cleaned.account_id) {
        const account = accounts.find(a => a.account_id === cleaned.account_id);
        if (account && segmentAverages.has(account.segment)) {
          cleaned.amount = segmentAverages.get(account.segment) || 40000;
        } else {
          cleaned.amount = 40000; // Default fallback
        }
      }

      // Handle null close dates for closed deals
      if (cleaned.stage.includes('Closed') && !cleaned.closed_at) {
        cleaned.closed_at = cleaned.created_at;
      }

      return cleaned;
    });

    let dealsImported = 0;
    for (const deal of cleanedDeals) {
      const result = await pool.query(
        'INSERT INTO deals (deal_id, account_id, rep_id, stage, amount, created_at, closed_at) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (deal_id) DO NOTHING',
        [deal.deal_id, deal.account_id, deal.rep_id, deal.stage, deal.amount, deal.created_at, deal.closed_at]
      );
      if (result.rowCount) dealsImported++;
    }

    // Get valid deal IDs for activity filtering
    const validDealIds = new Set(cleanedDeals.map(d => d.deal_id));

    // Import activities (only for deals that exist)
    console.log('📞 Importing activities...');
    const validActivities = activities.filter(activity => validDealIds.has(activity.deal_id));
    
    let activitiesImported = 0;
    for (const activity of validActivities) {
      const result = await pool.query(
        'INSERT INTO activities (activity_id, deal_id, type, timestamp) VALUES ($1, $2, $3, $4) ON CONFLICT (activity_id) DO NOTHING',
        [activity.activity_id, activity.deal_id, activity.type, activity.timestamp]
      );
      if (result.rowCount) activitiesImported++;
    }

    console.log('✅ Data import completed successfully!');
    console.log(`📊 Imported ${accounts.length} accounts`);
    console.log(`👥 Imported ${reps.length} reps`);
    console.log(`💰 Imported ${dealsImported} deals`);
    console.log(`📞 Imported ${activitiesImported} activities`);
    console.log(`🎯 Imported ${targets.length} targets`);
    console.log(`🔍 Filtered out ${activities.length - activitiesImported} orphaned activities`);

  } catch (error) {
    console.error('❌ Error importing data:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

importData();