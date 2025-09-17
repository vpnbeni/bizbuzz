const Database = require('better-sqlite3');
const db = new Database('./bizzbuzz.db');
module.exports = db;
