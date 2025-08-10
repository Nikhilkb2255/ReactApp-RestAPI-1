const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017'; // Connects to MongoDB in Docker
const dbName = 'xxx'; // You can change this name if needed

const client = new MongoClient(uri);

async function connectDB() {
    try {
        await client.connect();
        console.log("✅ Connected to MongoDB");
        const db = client.db(dbName);
        return { db, client };
    } catch (err) {
        console.error("❌ MongoDB connection failed:", err);
        process.exit(1);
    }
}

module.exports = connectDB;
