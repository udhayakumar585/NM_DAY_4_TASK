// Library Book Management Setup Script
const dbName = "libraryDB";
const collectionName = "books";

// Connect to database
const db = db.getSiblingDB(dbName);

print(`Creating database: ${dbName}`);

// Drop if exists and recreate
db[collectionName].drop();

// Create collection with validation
db.createCollection(collectionName, {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "author", "category", "publishedYear", "availableCopies"],
      properties: {
        title: { bsonType: "string" },
        author: { bsonType: "string" },
        category: { bsonType: "string" },
        publishedYear: {
          bsonType: "int",
          minimum: 1000,
          maximum: new Date().getFullYear()
        },
        availableCopies: {
          bsonType: "int",
          minimum: 0
        }
      }
    }
  }
});

// Insert sample data
const sampleBooks = [
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "Classic",
    publishedYear: 1925,
    availableCopies: 3
  },
  {
    title: "1984",
    author: "George Orwell",
    category: "Dystopian",
    publishedYear: 1949,
    availableCopies: 4
  },
  {
    title: "The Martian",
    author: "Andy Weir",
    category: "Science Fiction",
    publishedYear: 2014,
    availableCopies: 5
  },
  {
    title: "Project Hail Mary",
    author: "Andy Weir",
    category: "Science Fiction",
    publishedYear: 2021,
    availableCopies: 3
  },
  {
    title: "The Silent Patient",
    author: "Alex Michaelides",
    category: "Mystery",
    publishedYear: 2019,
    availableCopies: 2
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self-Help",
    publishedYear: 2018,
    availableCopies: 6
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    publishedYear: 2008,
    availableCopies: 4
  }
];

const result = db[collectionName].insertMany(sampleBooks);
print(`Inserted ${result.insertedCount} books`);

// Create indexes
db[collectionName].createIndex({ title: 1 });
db[collectionName].createIndex({ category: 1 });
db[collectionName].createIndex({ publishedYear: -1 });
db[collectionName].createIndex({ author: 1 });
db[collectionName].createIndex({ availableCopies: 1 });

print("Indexes created successfully");

// Verify setup
const count = db[collectionName].countDocuments();
const stats = db[collectionName].stats();

print("\n=== Setup Complete ===");
print(`Database: ${dbName}`);
print(`Collection: ${collectionName}`);
print(`Total Books: ${count}`);
print(`Storage Size: ${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`);

// Show sample query
print("\nSample Query - Books after 2015:");
const recentBooks = db[collectionName]
  .find({ publishedYear: { $gt: 2015 } })
  .sort({ publishedYear: -1 })
  .toArray();

recentBooks.forEach(book => {
  print(`  ${book.title} (${book.publishedYear}) - ${book.availableCopies} copies`);
});