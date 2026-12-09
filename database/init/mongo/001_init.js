// MongoDB init for Notes App
// Stores note content

db = db.getSiblingDB(process.env.MONGO_INITDB_DATABASE || "notes_db");

db.createCollection("notes");

db.notes.createIndex({ user_id: 1, updated_at: -1 });
db.notes.createIndex({ title: "text", content: "text" });
