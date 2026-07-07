import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/user.model.js';
import { Officer } from './models/officer.model.js';
import Worker from './models/worker.model.js';
import Complaint from './models/complaint.model.js';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data (optional, but good for a fresh start)
    // await User.deleteMany({});
    // await Officer.deleteMany({});
    // await Worker.deleteMany({});
    // await Complaint.deleteMany({});

    // 1. Create a User
    const user = new User({
      name: 'Test Citizen',
      email: 'citizen@test.com',
      password: 'password123',
      phone: '9999999999',
      role: 'user'
    });
    await user.save();
    console.log('User created: citizen@test.com (pass: password123)');

    // 2. Create an Officer
    const officer = new Officer({
      name: 'Test Officer',
      email: 'officer@test.com',
      password: 'password123',
      phone: '8888888888',
      department: 'public_works',
      address: 'Jaipur, Rajasthan',
      city: 'Jaipur',
      role: 'officer',
      location: { lat: 26.9124, lon: 75.7873 }
    });
    await officer.save();
    console.log('Officer created: officer@test.com (pass: password123)');

    // 3. Create a Worker
    const worker = new Worker({
      name: 'Test Worker',
      email: 'worker@test.com',
      phone: '7777777777',
      address: 'Jaipur, Rajasthan',
      department: 'public_works',
      location: {
        type: 'Point',
        coordinates: [75.7873, 26.9124] // GeoJSON is [lng, lat]
      },
      skills: ['plumbing', 'electrical'],
      status: 'available'
    });
    await worker.save();
    console.log('Worker created');

    // 4. Create Complaints
    const complaint1 = new Complaint({
      user: user._id,
      name: 'Pothole on Main Road',
      phone: '9999999999',
      description: 'There is a huge pothole causing traffic jams.',
      address: 'Main Road, Jaipur',
      location: { lat: 26.9200, lon: 75.8000 },
      department: 'public_works',
      problem_type: 'road',
      severity_level: 'high',
      status: 'Pending'
    });
    await complaint1.save();

    const complaint2 = new Complaint({
      user: user._id,
      name: 'Broken Streetlight',
      phone: '9999999999',
      description: 'Streetlight has been broken for 3 days.',
      address: 'Civil Lines, Jaipur',
      location: { lat: 26.9150, lon: 75.7900 },
      department: 'electricity',
      problem_type: 'light',
      severity_level: 'medium',
      status: 'Assigned',
      officer: officer._id,
      assignedWorker: worker._id
    });
    await complaint2.save();

    console.log('Complaints created successfully!');
    process.exit(0);

  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
