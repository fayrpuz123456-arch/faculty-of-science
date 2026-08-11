/**
 * ================================================================
 * 📌 Seed Admin User Script
 * ================================================================
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db!;
    const usersCollection = db.collection('users');

    const existingAdmin = await usersCollection.findOne({
      email: 'admin@university.edu'
    });

    if (existingAdmin) {
      console.log('⚠️ Admin user already exists');
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash('Admin@123', 10);

    await usersCollection.insertOne({
      email: 'admin@university.edu',
      passwordHash: passwordHash,
      firstName: 'مدير',
      lastName: 'النظام',
      role: 'super_admin',
      status: 'active',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log('✅ Admin user created successfully');
    console.log('📧 Email: admin@university.edu');
    console.log('🔑 Password: Admin@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

seedAdmin();