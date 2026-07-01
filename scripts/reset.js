const fs = require('fs');
const path = require('path');
const db = require('../database');

db.getDb();
db.resetDatabase();

const dbPath = path.join(__dirname, '..', 'data', 'shortcutter.db');
console.log('База данных сброшена.');
