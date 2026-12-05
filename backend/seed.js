// Creates an admin account and sample events. Run once: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');

const day = 24 * 60 * 60 * 1000;

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  if (!(await User.exists({ email: 'admin@example.com' }))) {
    await User.create({ name: 'Admin', email: 'admin@example.com', password: 'admin123', role: 'admin' });
    console.log('Admin created: admin@example.com / admin123');
  }

  if ((await Event.countDocuments()) === 0) {
    await Event.insertMany([
      {
        name: 'React Workshop',
        description: 'Hands-on introduction to building UIs with React hooks and components.',
        category: 'Workshop',
        dateTime: new Date(Date.now() + 7 * day),
        venue: 'Lab 3, CS Block',
        organizer: 'Tech Club',
        totalSeats: 30,
      },
      {
        name: 'Inter-college Hackathon',
        description: '24-hour hackathon on social impact projects.',
        category: 'Technical',
        dateTime: new Date(Date.now() + 14 * day),
        venue: 'Main Auditorium',
        organizer: 'Innovation Cell',
        totalSeats: 100,
      },
      {
        name: 'Cricket Tournament',
        description: 'Inter-department cricket league. Teams of 11.',
        category: 'Sports',
        dateTime: new Date(Date.now() + 3 * day),
        venue: 'College Ground',
        organizer: 'Sports Committee',
        totalSeats: 22,
      },
    ]);
    console.log('Sample events created');
  }

  console.log('Seeding complete');
  process.exit(0);
})();
