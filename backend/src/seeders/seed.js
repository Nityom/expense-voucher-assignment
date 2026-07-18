require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const { sequelize, User } = require('../models');

const seed = async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: false });

  const users = [
    { name: 'John Employee', email: 'employee@example.com', password: 'password123', role: 'employee', employeeId: 'EMP001', department: 'Engineering' },
    { name: 'Jane Employee', email: 'employee2@example.com', password: 'password123', role: 'employee', employeeId: 'EMP002', department: 'Marketing' },
    { name: 'Director Smith', email: 'director@example.com', password: 'password123', role: 'director' },
    { name: 'Accounts Manager', email: 'accounts@example.com', password: 'password123', role: 'accounts' },
  ];

  for (const data of users) {
    const exists = await User.findOne({ where: { email: data.email } });
    if (!exists) {
      await User.create(data);
      console.log(`Created: ${data.email} (${data.role})`);
    } else {
      console.log(`Exists:  ${data.email}`);
    }
  }

  console.log('\nSeeding complete!');
  console.log('Login credentials:');
  console.log('  Employee:  employee@example.com  / password123');
  console.log('  Employee2: employee2@example.com / password123');
  console.log('  Director:  director@example.com  / password123');
  console.log('  Accounts:  accounts@example.com  / password123');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
