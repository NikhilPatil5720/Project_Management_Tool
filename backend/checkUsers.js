// backend/checkUsers.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB:', mongoose.connection.name);
    const users = await User.find().lean();
    console.log('Users count:', users.length);
    console.log(JSON.stringify(users, null, 2));
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error in checkUsers:', err);
    process.exit(1);
  }
})();
