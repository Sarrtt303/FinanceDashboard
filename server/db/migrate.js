// src/db/migrate.js
const knex = require('./knex');

async function migrate() {
  console.log('Running migrations...');

  // ── users ────────────────────────────────────────────────
  await knex.schema.createTableIfNotExists('users', (t) => {
    t.increments('id').primary();
    t.string('name').notNullable();
    t.string('email').notNullable().unique();
    t.string('password_hash').notNullable();
    // role: 'viewer' | 'analyst' | 'admin'
    t.enu('role', ['viewer', 'analyst', 'admin']).notNullable().defaultTo('viewer');
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  // ── financial_records ────────────────────────────────────
  await knex.schema.createTableIfNotExists('financial_records', (t) => {
    t.increments('id').primary();
    t.integer('user_id').references('id').inTable('users').onDelete('SET NULL');
    t.decimal('amount', 14, 2).notNullable();
    // type: 'income' | 'expense'
    t.enu('type', ['income', 'expense']).notNullable();
    t.string('category').notNullable();
    t.date('date').notNullable();
    t.text('notes');
    // soft delete
    t.boolean('deleted').notNullable().defaultTo(false);
    t.timestamps(true, true);
  });

  console.log('✓ Migrations complete');
}

if (require.main === module) {
  migrate().then(() => process.exit(0)).catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
}

module.exports = migrate;
