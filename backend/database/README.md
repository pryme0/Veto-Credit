# Database Setup

This directory contains all database-related files for the Credit Veto application.

## Files

- `init.sql` - Initial database setup script (used by Docker)
- `seed.ts` - TypeScript seeding script for development
- `migrations/` - Database migration files
  - `001_initial_schema.sql` - Initial schema creation
  - `002_sample_data.sql` - Sample data insertion

## Database Schema

### Tables

1. **users** - User accounts and authentication
2. **credit_profiles** - Credit profile information
3. **credit_accounts** - Individual credit accounts
4. **disputes** - Credit dispute records

### Enums

- `user_role` - 'user' | 'admin'
- `dispute_status` - 'pending' | 'submitted' | 'under_review' | 'resolved' | 'rejected'
- `dispute_type` - 'identity_theft' | 'incorrect_information' | 'fraud' | 'duplicate_account' | 'closed_account' | 'other'
- `dispute_reason` - 'not_mine' | 'incorrect_balance' | 'incorrect_payment_history' | 'incorrect_account_status' | 'duplicate_entry' | 'fraudulent_activity' | 'other'
- `account_type` - 'credit_card' | 'loan' | 'mortgage' | 'auto_loan' | 'student_loan' | 'personal_loan'
- `account_status` - 'open' | 'closed' | 'delinquent' | 'in_collection' | 'paid_off'

## Setup Instructions

### Using Docker (Recommended)

The database will be automatically initialized when running with Docker:

```bash
docker-compose up -d
```

### Manual Setup

1. Create PostgreSQL database:
```sql
CREATE DATABASE creditveto;
```

2. Run initialization script:
```bash
psql -d creditveto -f database/init.sql
```

3. Run migrations:
```bash
psql -d creditveto -f database/migrations/001_initial_schema.sql
psql -d creditveto -f database/migrations/002_sample_data.sql
```

4. Seed with TypeScript (optional):
```bash
cd backend
npm run seed
```

## Sample Data

The database includes sample data for testing:

### Users
- `user@example.com` / `password123` (Regular user)
- `john@example.com` / `password123` (Regular user)
- `admin@example.com` / `admin123` (Admin user)
- `manager@example.com` / `admin123` (Admin user)

### Sample Credit Profile
- Credit Score: 725
- Total Accounts: 6
- Open Accounts: 4
- Sample credit accounts and disputes

## Migrations

To add new migrations:

1. Create a new SQL file in `migrations/` with the format `XXX_description.sql`
2. Update the migration number in the filename
3. Add the migration to your deployment process

## Notes

- All tables use UUID primary keys
- Automatic `updated_at` timestamps via triggers
- Proper foreign key constraints and indexes
- JSONB fields for flexible data storage
- Enum types for data integrity 