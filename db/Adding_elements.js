// Sample users
db.users.insertMany([
  { name: "Alice", username: "alice123", email: "alice@team.com" },
  { name: "Bob", username: "bob456", email: "bob@team.com" }
]);

// Sample auth (hashed password placeholder)
db.userauth.insertMany([
  { userId: db.users.findOne({ username: "alice123" })._id, passwordHash: "hashed_password_here", lastLogin: new Date() },
  { userId: db.users.findOne({ username: "bob456" })._id, passwordHash: "hashed_password_here", lastLogin: new Date() }
]);

// Sample video
db.videos.insertOne({
  url: "https://example.com/video1.mp4",
  name: "Desert Race",
  length: { time: 300, distance: 1500 },
  thumbnail: "https://example.com/thumb1.jpg"
});

// Sample game history
db.gamehistory.insertOne({
  videoId: db.videos.findOne({ name: "Desert Race" })._id,
  results: [
    { userId: db.users.findOne({ username: "alice123" })._id, position: 1, time: 305 },
    { userId: db.users.findOne({ username: "bob456" })._id, position: 2, time: 310 }
  ],
  startTime: new Date("2026-03-22T12:00:00Z"),
  endTime: new Date("2026-03-22T12:05:05Z"),
  duration: 305,  // seconds
  playedAt: new Date()
});

// Sample user history
db.userhistory.insertMany([
  {
    userId: db.users.findOne({ username: "alice123" })._id,
    games: [db.gamehistory.findOne({})._id]
  },
  {
    userId: db.users.findOne({ username: "bob456" })._id,
    games: [db.gamehistory.findOne({})._id]
  }
]);
