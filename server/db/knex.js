// src/db/knex.js
const path = require('path');
const knex = require('knex')({
  client: 'better-sqlite3',
  connection: {
    filename: path.resolve(__dirname, '..', 'finance_dashboard.db')
  },
  useNullAsDefault: true,
  pool: {
    afterCreate: (conn, done) => {
      // Enable foreign keys in SQLite
      conn.pragma('foreign_keys = ON');
      done(null, conn);
    }
  }
});

module.exports = knex;
