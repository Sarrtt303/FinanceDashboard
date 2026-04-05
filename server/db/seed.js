// src/db/seed.js
const knex = require('./knex');
const bcrypt = require('bcryptjs');

const migrate = require('./migrate');

async function seed() {
  console.log('Seeding database...');

  await migrate();
  await knex('financial_records').del();
  await knex('users').del();

  const hash = (pw) => bcrypt.hashSync(pw, 10);

  await knex('users').insert([
    { name: 'Alice Admin',  email: 'admin@demo.com',   password_hash: hash('admin123'),   role: 'admin'   },
    { name: 'Ana Analyst',  email: 'analyst@demo.com', password_hash: hash('analyst123'), role: 'analyst' },
    { name: 'Victor Viewer',email: 'viewer@demo.com',  password_hash: hash('viewer123'),  role: 'viewer'  }
  ]);

  const categories = ['Salary','Freelance','Rent','Groceries','Utilities','Entertainment','Transport','Healthcare'];
  const records = [];
  const now = new Date();

  for (let i = 0; i < 60; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 3);
    const isIncome = Math.random() > 0.45;
    records.push({
      user_id: 1,
      amount:   +(Math.random() * 4000 + 100).toFixed(2),
      type:     isIncome ? 'income' : 'expense',
      category: categories[Math.floor(Math.random() * categories.length)],
      date:     d.toISOString().slice(0, 10),
      notes:    `Demo record ${i + 1}`
    });
  }

  await knex('financial_records').insert(records);

  console.log('✓ Seed complete');
  console.log('  admin@demo.com  / admin123');
  console.log('  analyst@demo.com/ analyst123');
  console.log('  viewer@demo.com / viewer123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
