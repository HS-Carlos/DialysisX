use teamDB;

// ------------------------
// USERS COLLECTION
// ------------------------
db.createCollection("users");

// Indexes: email and username unique
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });

// ------------------------
// USERAUTH COLLECTION
// ------------------------
db.createCollection("userauth");
db.userauth.createIndex({ userId: 1 }, { unique: true });

// ------------------------
// VIDEOS COLLECTION
// ------------------------
db.createCollection("videos");
db.videos.createIndex({ url: 1 }, { unique: true });
db.videos.createIndex({ name: 1 });

// ------------------------
// GAMEHISTORY COLLECTION
// ------------------------
db.createCollection("gamehistory");
db.gamehistory.createIndex({ playedAt: 1 });

// ------------------------
// USERHISTORY COLLECTION
// ------------------------
db.createCollection("userhistory");
db.userhistory.createIndex({ userId: 1 });

