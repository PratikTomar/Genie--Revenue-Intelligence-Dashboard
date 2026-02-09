# Revenue Intelligence Console

🎯 **Complete Revenue Intelligence Dashboard** that answers: *"Why are we behind (or ahead) on revenue this quarter, and what should we focus on right now?"*

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ 
- **PostgreSQL** 16+
- **npm** or **yarn**

### Setup Instructions

#### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials

# Import data (one-time setup)
npm run import-data

# Start backend server
npm run dev
```

#### 2. Frontend Setup  
```bash
cd frontend
npm install
npm start
```

#### 3. Access Dashboard
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 📊 Features Overview

### Executive Summary
- **Q1 2026 Revenue**: Current quarter performance
- **Target vs Actual**: Gap percentage analysis  
- **YoY Change**: Year-over-year growth comparison
- **Key Metrics**: Win rate, average deal size, sales cycle

### Advanced Analytics
- **Revenue Drivers**: Pipeline by stage, win rate analysis
- **Risk Factors**: Stale deals, underperforming reps, low activity accounts
- **Smart Recommendations**: 3-5 actionable insights based on data
- **Interactive Visualizations**: D3.js charts for deep analysis

### Professional Dashboard
- **Material-UI Design**: Clean, responsive interface
- **Tabbed Navigation**: Organized by insights type
- **Real-time Data**: Live API integration
- **Error Handling**: Comprehensive error boundaries

## 🔧 Technical Architecture

### Backend Stack
```
Node.js + TypeScript + Express + PostgreSQL
├── 📡 RESTful APIs (/api/summary, /api/drivers, /api/risk-factors, /api/recommendations)
├── 🗄️ PostgreSQL with optimized schemas and indexing
├── 📊 Advanced analytics service with data cleaning
└── 🛡️ CORS enabled and comprehensive error handling
```

### Frontend Stack
```
React + TypeScript + Material-UI + D3.js
├── 🎨 Material-UI components for professional UI
├── 📈 D3.js custom visualizations
├── 🔄 Axios HTTP client with error handling
└── 📱 Responsive design for all screen sizes
```

### Data Processing
- **🧹 Smart Cleaning**: Handle null amounts, invalid dates, orphaned data
- **📈 Segment-based Imputation**: SMB ~$35K, Mid-Market ~$45K, Enterprise ~$60K  
- **⏰ Date Normalization**: Fix future dates, infer close dates for closed deals
- **🔍 Data Validation**: Comprehensive filtering and error handling

## 📁 Project Structure

```
revenue-intelligence-console/
├── backend/                    # Node.js + TypeScript backend
│   ├── src/
│   │   ├── db/           # Database connection & migrations
│   │   ├── models/        # TypeScript interfaces
│   │   ├── routes/        # API route handlers
│   │   ├── services/       # Business logic & analytics
│   │   └── scripts/       # Data import utilities
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/                  # React + TypeScript frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Dashboard pages
│   │   ├── services/      # API client
│   │   └── types/         # TypeScript interfaces
│   ├── package.json
│   └── tsconfig.json
├── data/                     # Original JSON data files
├── THINKING.md               # Comprehensive reflection document
└── README.md                 # This file
```

## 🎯 API Endpoints

### GET /api/summary
**Q1 2026 Revenue Analysis**
```json
{
  "currentQuarterRevenue": 1250000,
  "target": 1500000,
  "gapPercent": 16.7,
  "yoyChange": 8.5
}
```

### GET /api/drivers  
**Revenue Performance Metrics**
```json
{
  "pipelineSize": 850000,
  "winRate": 32.5,
  "averageDealSize": 42500,
  "salesCycleTime": 45
}
```

### GET /api/risk-factors
**Risk Identification**
```json
{
  "staleDeals": [
    {
      "deal_id": "D15",
      "account_name": "Company_120", 
      "rep_name": "Neha",
      "amount": 37018,
      "last_activity": "2025-09-17"
    }
  ],
  "underperformingReps": [
    {
      "rep_id": "R4",
      "name": "Sneha",
      "winRate": 22.1,
      "dealCount": 23
    }
  ],
  "lowActivityAccounts": [
    {
      "account_id": "A15",
      "name": "Company_15",
      "segment": "SMB", 
      "activityCount": 0
    }
  ]
}
```

### GET /api/recommendations
**Actionable Insights**
```json
[
  {
    "priority": "High",
    "action": "Focus on 3 high-value deals older than 30 days",
    "impact": "Potential recovery: $285,000"
  },
  {
    "priority": "Medium", 
    "action": "Coach Sneha on win rate improvement",
    "impact": "Current: 22.1%, Target: Team average"
  }
]
```

## 🎨 Dashboard Components

### Summary Cards
- **Q1 Revenue**: Current quarter actual revenue
- **Target**: Quarterly revenue target
- **Gap %**: Percentage difference from target  
- **YoY Change**: Year-over-year growth

### Pipeline Chart (D3.js)
- **Stage Distribution**: Prospecting vs Negotiation vs Closed Won
- **Visual Analysis**: Color-coded performance indicators
- **Interactive Elements**: Hover tooltips and animations

### Risk Factors Table
- **Stale Deals**: High-value deals needing attention
- **Underperforming Reps**: Win rate below team average
- **Low Activity Accounts**: Accounts with <3 recent activities

### Recommendations Panel
- **Prioritized Insights**: High → Medium → Low priority
- **Action-focused**: Specific actions with expected impact
- **Timeline View**: Chronological recommendation display

## 🧪 Data Sources

### Original JSON Files
- **accounts.json** (120 companies): account_id, name, industry, segment
- **reps.json** (15 sales reps): rep_id, name  
- **deals.json** (250+ deals): deal_id, account_id, rep_id, stage, amount, dates
- **activities.json** (250+ activities): activity_id, deal_id, type, timestamp
- **targets.json** (12 months): month, target revenue

### Data Quality Issues Handled
✅ **40% Null Amounts**: Imputed using segment averages  
✅ **50+ Orphaned Activities**: Filtered for valid deals only  
✅ **Invalid Dates**: Capped future dates, inferred missing close dates  
✅ **Missing Targets**: Quarterly aggregation from monthly targets  

## 🔧 Development Commands

### Backend Development
```bash
cd backend
npm run dev          # Start development server
npm run build        # Build TypeScript to JavaScript
npm run import-data   # Import and clean JSON data
```

### Frontend Development  
```bash
cd frontend
npm start            # Start React development server
npm run build        # Build for production
npm test             # Run tests
```

### Database Operations
```bash
# Create database
createdb revenue_intelligence

# Run migrations
psql -d revenue_intelligence -f backend/src/db/migrations/001_initial_schema.sql

# Reset data (development)
npm run import-data
```

## 🎯 Business Questions Answered

### "Why are we behind (or ahead) on revenue this quarter?"
- ✅ **Gap Analysis**: Current revenue vs target with percentage
- ✅ **YoY Comparison**: Current vs previous year performance  
- ✅ **Trend Analysis**: Revenue drivers and performance metrics
- ✅ **Visual Insights**: Charts showing performance patterns

### "What should we focus on right now?"
- ✅ **High-Priority Deals**: Stale, high-value opportunities
- ✅ **Underperforming Reps**: Coaching opportunities for improvement
- ✅ **Low Activity Accounts**: Accounts needing sales engagement
- ✅ **Pipeline Growth**: Specific recommendations to meet targets

## 🚀 Production Deployment

### Environment Variables
```bash
DB_HOST=your-production-db-host
DB_PORT=5432
DB_NAME=revenue_intelligence_prod
DB_USER=your-db-user
DB_PASSWORD=your-secure-password
PORT=3001
NODE_ENV=production
```

### Docker Deployment
```dockerfile
# Backend Dockerfile included
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["npm", "start"]
```

### Performance Considerations
- **Database**: Proper indexing, connection pooling, query optimization
- **Backend**: Node.js clustering, caching, error monitoring
- **Frontend**: Bundle optimization, lazy loading, CDN deployment
- **Monitoring**: Application performance, error tracking, user analytics

## 🤝 Contributing

### Development Setup
1. Fork repository
2. Create feature branch
3. Install dependencies (`npm install`)
4. Make changes with proper TypeScript types
5. Add tests for new functionality
6. Submit pull request with description

### Code Standards
- **TypeScript**: Strict typing, no any types
- **ESLint**: Follow configured linting rules
- **Components**: Functional components with hooks
- **API**: RESTful design with error handling
- **Documentation**: Update README for new features

## 📞 Support

### Common Issues & Solutions

**Database Connection Errors**
```bash
# Check PostgreSQL is running
sudo service postgresql status

# Verify database exists
psql -l

# Test connection
psql -h localhost -U postgres -d revenue_intelligence
```

**Frontend Build Errors**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript compilation
npm run build
```

**Data Import Issues**
```bash
# Verify JSON file paths
ls ../skygeni-assignment-data/

# Check file permissions
chmod 644 ../skygeni-assignment-data/*.json
```

## 📊 Monitoring & Analytics

### Application Metrics
- **API Response Times**: Monitor endpoint performance
- **Database Query Performance**: Track slow queries
- **Error Rates**: Monitor failed requests and data issues
- **User Engagement**: Track dashboard usage patterns

### Business KPIs
- **Data Freshness**: How current is the imported data
- **Insight Accuracy**: Recommendation effectiveness tracking
- **Usage Patterns**: Which features are most valuable
- **Performance Trends**: Revenue dashboard impact over time

---

## 🎉 Success Metrics

✅ **Complete Backend**: All 4 API endpoints working with PostgreSQL  
✅ **Modern Frontend**: React + TypeScript + Material-UI + D3 visualizations  
✅ **Data Intelligence**: Advanced analytics with smart recommendations  
✅ **Production Ready**: Error handling, logging, performance optimized  
✅ **Documentation**: Complete README + comprehensive THINKING.md  

**🚀 Ready for Production Deployment!**

---

**Built with ❤️ for CROs who need actionable revenue intelligence**