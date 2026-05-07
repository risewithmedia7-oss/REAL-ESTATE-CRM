import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Property from './src/models/Property.js';
import Company from './src/models/Company.js';

dotenv.config();

const properties = [
  {
    title: "The Glass Pavilion",
    type: "Villa",
    price: 12500000,
    location: "Beverly Hills, CA",
    bedrooms: 6,
    bathrooms: 8,
    sqft: 14000,
    description: "An architectural masterpiece of glass and light, offering panoramic views of the canyons and the city beyond.",
    features: ["Infinity Pool", "Wine Cellar", "Home Theater", "Smart Home System"],
    phone: "+1 310 555 0123",
    images: ["https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=2071"]
  },
  {
    title: "Azure Sky Penthouse",
    type: "Apartment",
    price: 8900000,
    location: "Manhattan, NY",
    bedrooms: 4,
    bathrooms: 4.5,
    sqft: 4200,
    description: "A triplex penthouse in the heart of Billionaires' Row, featuring double-height ceilings and a private terrace.",
    features: ["Doorman", "Private Elevator", "Roof Terrace", "Concierge"],
    phone: "+1 212 555 0199",
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070"]
  },
  {
    title: "Elysian Waterfront Estate",
    type: "Villa",
    price: 24000000,
    location: "Miami, FL",
    bedrooms: 7,
    bathrooms: 9,
    sqft: 18500,
    description: "A ultra-modern waterfront estate with 200 feet of bay frontage and a private yacht dock.",
    features: ["Boat Dock", "Outdoor Kitchen", "Guest House", "Gym"],
    phone: "+1 305 555 0188",
    images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075"]
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find default company
    const company = await Company.findOne({ name: 'Estate Luxe Glow' });
    const companyId = company ? company._id : null;

    console.log(`🏢 Using Company ID: ${companyId}`);

    // Delete existing properties
    const count = await Property.countDocuments();
    if (count > 0) {
      console.log(`🗑️ Deleting ${count} existing properties...`);
      await Property.deleteMany({});
    }

    // Insert new properties
    const created = await Property.insertMany(properties.map(p => ({
      ...p,
      companyId: companyId
    })));

    console.log(`✅ Successfully seeded ${created.length} properties`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seed();
