#!/bin/bash

echo "🌱 Seeding Credit Veto Database..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the backend directory"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Run the TypeScript seed script
echo "🔧 Running database seed script..."
npx ts-node src/database/seed.ts

echo "✅ Database seeding completed!"
echo ""
echo "📋 Sample User Credentials:"
echo "Regular Users:"
echo "- Email: user@example.com | Password: password123"
echo "- Email: john@example.com | Password: password123"
echo ""
echo "Admin Users:"
echo "- Email: admin@example.com | Password: admin123"
echo "- Email: manager@example.com | Password: admin123"
echo "" 