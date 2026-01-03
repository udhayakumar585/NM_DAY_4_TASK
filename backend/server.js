const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const bookRoutes = require('./routes/bookRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
    next();
});

// MongoDB Connection
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/libraryDB';
        console.log(`🔗 Connecting to MongoDB...`);
        
        await mongoose.connect(mongoURI);
        
        console.log(`✅ MongoDB Connected`);
        console.log(`📁 Database: ${mongoose.connection.name}`);
        
        return mongoose.connection;
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        console.log('\n📌 Make sure MongoDB is running:');
        console.log('   Open a new terminal and run: mongod');
        process.exit(1);
    }
};

// ==================== FIX: ADD THESE ROUTES ====================

// API Documentation Route - GET /api
app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'Library Book Management API',
        version: '1.0.0',
        documentation: {
            baseUrl: 'http://localhost:5000/api',
            endpoints: {
                // Books CRUD
                getAllBooks: 'GET /api/books',
                getBookById: 'GET /api/books/:id',
                createBook: 'POST /api/books',
                updateBookCopies: 'PATCH /api/books/:id/copies',
                updateBookCategory: 'PATCH /api/books/:id/category',
                deleteBook: 'DELETE /api/books/:id',
                
                // Filters
                getByCategory: 'GET /api/books/category/:category',
                getAfterYear: 'GET /api/books/year/:year',
                searchBooks: 'GET /api/books/search/:query',
                
                // Utilities
                seedDatabase: 'POST /api/books/seed',
                healthCheck: 'GET /api/health'
            },
            exampleBook: {
                title: 'Book Title',
                author: 'Author Name',
                category: 'Fiction|Science Fiction|Mystery|Classic|Dystopian|Self-Help|Biography|History|Programming|Fantasy',
                publishedYear: 2023,
                availableCopies: 1
            }
        }
    });
});

// Health check - GET /api/health
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        mongodb: {
            host: mongoose.connection.host,
            port: mongoose.connection.port,
            name: mongoose.connection.name,
            state: mongoose.connection.readyState
        }
    });
});

// Root route - GET /
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to Library Book Management System',
        api: 'Visit /api for documentation',
        endpoints: {
            apiDocs: '/api',
            health: '/api/health',
            books: '/api/books'
        }
    });
});

// ==================== END OF FIX ====================

// Books routes
app.use('/api/books', bookRoutes);

// 404 Handler - MUST BE AFTER ALL ROUTES
app.use(notFound);

// Error Handler
app.use(errorHandler);

// Connect and start server
const startServer = async () => {
    try {
        await connectDB();
        
        // FORCE PORT 5000
        const PORT = 5000;
        const HOST = 'localhost';
        
        console.log(`\n🚀 Starting server on port ${PORT}...`);
        
        const server = app.listen(PORT, HOST, () => {
            console.log(`\n✅ BACKEND SERVER RUNNING!`);
            console.log(`=========================================`);
            console.log(`🌐 Server URL: http://${HOST}:${PORT}`);
            console.log(`🔗 API Base:   http://${HOST}:${PORT}/api`);
            console.log(`📚 Books API:  http://${HOST}:${PORT}/api/books`);
            console.log(`📖 API Docs:   http://${HOST}:${PORT}/api`);
            console.log(`🏥 Health:     http://${HOST}:${PORT}/api/health`);
            console.log(`📝 Seed Data:  POST http://${HOST}:${PORT}/api/books/seed`);
            console.log(`=========================================`);
            console.log(`📱 Frontend:   http://localhost:5173`);
            console.log(`=========================================\n`);
            
          
        });
        
        // Handle server errors
        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                console.error(`\n❌ ERROR: Port ${PORT} is already in use!`);
                console.log('\n🔧 SOLUTIONS:');
                console.log('   1. Kill the process: taskkill /f /im node.exe');
                console.log('   2. Or change port to 5001 in server.js');
            } else {
                console.error('Server error:', error);
            }
            process.exit(1);
        });
        
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Clear console and start
console.clear();
console.log('📚 Library Book Management System - Backend');
console.log('===========================================\n');
startServer();