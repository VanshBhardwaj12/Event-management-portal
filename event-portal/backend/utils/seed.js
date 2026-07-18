// Seeds one admin user and a couple of sample events for quick local testing.
// Run with: npm run seed  (after setting up your .env)
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');

const run = async () => {
  await connectDB();

  const adminEmail = 'admin@college.edu';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Portal Admin',
      email: adminEmail,
      password: 'Admin@123',
      role: 'admin',
    });
    console.log('Created admin user -> email: admin@college.edu / password: Admin@123');
  } else {
    console.log('Admin user already exists');
  }

  const count = await Event.countDocuments();
  if (count === 0) {
    await Event.insertMany([
      {
        title: 'TechFest 2026 — Hackathon',
        description: '24-hour hackathon open to all departments. Bring your laptops and your best ideas.',
        category: 'Technical',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        time: '09:00 AM',
        venue: 'Main Auditorium',
        registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        totalSeats: 100,
        createdBy: admin._id,
      },
      {
        title: 'Cultural Night: Rhythms',
        description: 'An evening of music, dance, and drama performances by student clubs.',
        category: 'Cultural',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        time: '06:00 PM',
        venue: 'Open Air Theatre',
        registrationDeadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        totalSeats: 300,
        createdBy: admin._id,
      },
    ]);
    console.log('Seeded 2 sample events');
  }

  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
