import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import dotenv from 'dotenv';

dotenv.config();

const initializeAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    let adminUser = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    
    if (adminUser) {
      // Update existing admin's password
      adminUser.password = process.env.ADMIN_PASSWORD;
      adminUser.name = 'Super Admin';
      adminUser.role = 'superadmin';
      adminUser.isActive = true;
      await adminUser.save();
      console.log('✅ Admin user password updated successfully');
    } else {
      // Create new admin user
      adminUser = new Admin({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        name: 'Super Admin',
        role: 'superadmin',
        isActive: true,
      });
      await adminUser.save();
      console.log('✅ Admin user created successfully');
    }

    console.log('📧 Email:', process.env.ADMIN_EMAIL);
    console.log('🔑 Password:', process.env.ADMIN_PASSWORD);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing admin:', error.message);
    process.exit(1);
  }
};

initializeAdminUser();

