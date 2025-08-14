const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const dbName = 'studentDB';

async function seedUsers() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB for seeding');
    
    const db = client.db(dbName);
    const users = db.collection('users');
    
    // Check if users already exist
    const existingUsers = await users.countDocuments();
    if (existingUsers > 0) {
      console.log('📋 Users already exist, skipping seed');
      return;
    }
    
    // Create test users
    const testUsers = [
      {
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin'
      },
      {
        username: 'teacher',
        password: await bcrypt.hash('teacher123', 10),
        role: 'teacher'
      }
    ];
    
    const result = await users.insertMany(testUsers);
    console.log('🌱 Seeded users:', result.insertedCount);
    console.log('👤 Test credentials:');
    console.log('   Admin: admin / admin123');
    console.log('   Teacher: teacher / teacher123');
    
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    await client.close();
  }
}

// Run if called directly
if (require.main === module) {
  seedUsers();
}

module.exports = seedUsers;
