const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// create database file
const dbPath = path.resolve(__dirname, "complaints.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log(`Connected to SQLite database at ${dbPath}`);
    
    // create complaints table inside the callback to ensure DB is open
    db.run(`
      CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        matric TEXT,
        email TEXT,
        category TEXT,
        priority TEXT,
        subject TEXT,
        description TEXT,
        status TEXT DEFAULT 'pending',
        admin_comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        isAnonymous INTEGER DEFAULT 0
      )
    `, (err) => {
      if (err) {
        console.error("Error creating table:", err.message);
      } else {
        db.all(`PRAGMA table_info(complaints)`, [], (err, columns) => {
          if (err) {
            console.error("Error checking complaints schema:", err.message);
            return;
          }
          const hasAnonymous = columns.some((col) => col.name === "isAnonymous");
          if (!hasAnonymous) {
            db.run(`ALTER TABLE complaints ADD COLUMN isAnonymous INTEGER DEFAULT 0`, (err) => {
              if (err) console.error("Error adding isAnonymous column:", err.message);
            });
          }
        });
      }
    });

    // Create messages table
    db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER,
        sender TEXT,
        message TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error("Error creating messages table:", err.message);
    });
  }
});

module.exports = db;