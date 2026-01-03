const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Book = require('../models/Book');

// Helper function to validate ObjectId
const isValidObjectId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Middleware to validate ObjectId
const validateObjectId = (req, res, next) => {
    if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid ID format. ID must be a 24-character hex string.'
        });
    }
    next();
};

// @desc    Get all books
// @route   GET /api/books
router.get('/', async (req, res, next) => {
    try {
        const books = await Book.find().sort({ title: 1 });
        res.json({
            success: true,
            count: books.length,
            data: books
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get books by category
// @route   GET /api/books/category/:category
router.get('/category/:category', async (req, res, next) => {
    try {
        const { category } = req.params;
        
        if (!category || category.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Category parameter is required'
            });
        }
        
        const books = await Book.find({ category: { $regex: new RegExp(category, 'i') } });
        
        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                message: `No books found in category: ${category}`
            });
        }
        
        res.json({
            success: true,
            count: books.length,
            data: books
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get books published after year
// @route   GET /api/books/year/:year
router.get('/year/:year', async (req, res, next) => {
    try {
        const year = parseInt(req.params.year);
        
        if (isNaN(year)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid year as a number'
            });
        }
        
        const books = await Book.find({ publishedYear: { $gt: year } });
        
        res.json({
            success: true,
            count: books.length,
            data: books
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get single book by ID
// @route   GET /api/books/:id
router.get('/:id', validateObjectId, async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);
        
        if (!book) {
            return res.status(404).json({
                success: false,
                message: `Book with ID ${req.params.id} not found`
            });
        }
        
        res.json({
            success: true,
            data: book
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Create a new book
// @route   POST /api/books
router.post('/', async (req, res, next) => {
    try {
        const { title, author, category, publishedYear, availableCopies } = req.body;
        
        // Validate required fields
        if (!title || !author || !category || !publishedYear || availableCopies === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: title, author, category, publishedYear, availableCopies'
            });
        }
        
        const book = await Book.create({
            title,
            author,
            category,
            publishedYear: parseInt(publishedYear),
            availableCopies: parseInt(availableCopies)
        });
        
        res.status(201).json({
            success: true,
            message: 'Book created successfully',
            data: book
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Update book copies
// @route   PATCH /api/books/:id/copies
router.patch('/:id/copies', validateObjectId, async (req, res, next) => {
    try {
        const { operation, amount = 1 } = req.body;
        
        // Validate operation
        if (!operation || !['increase', 'decrease'].includes(operation)) {
            return res.status(400).json({
                success: false,
                message: 'Operation must be "increase" or "decrease"'
            });
        }
        
        // Validate amount
        if (typeof amount !== 'number' || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Amount must be a positive number'
            });
        }
        
        const book = await Book.findById(req.params.id);
        
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }
        
        let newCopies = book.availableCopies;
        
        if (operation === 'increase') {
            newCopies += amount;
        } else {
            newCopies -= amount;
            
            // Prevent negative copies
            if (newCopies < 0) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot decrease copies below zero. Current copies: ${book.availableCopies}`
                });
            }
        }
        
        // Update the book
        book.availableCopies = newCopies;
        await book.save();
        
        res.json({
            success: true,
            message: `Copies ${operation}d successfully`,
            data: book
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Update book category
// @route   PATCH /api/books/:id/category
router.patch('/:id/category', validateObjectId, async (req, res, next) => {
    try {
        const { category } = req.body;
        
        if (!category || category.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Category is required'
            });
        }
        
        const book = await Book.findById(req.params.id);
        
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }
        
        // Update category
        book.category = category;
        await book.save();
        
        res.json({
            success: true,
            message: 'Category updated successfully',
            data: book
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Delete a book (only if copies = 0)
// @route   DELETE /api/books/:id
router.delete('/:id', validateObjectId, async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);
        
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }
        
        // Check if book has available copies
        if (book.availableCopies > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete book. There are ${book.availableCopies} copies available.`
            });
        }
        
        await book.deleteOne();
        
        res.json({
            success: true,
            message: 'Book deleted successfully'
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Insert initial books (seed database)
// @route   POST /api/books/seed
router.post('/seed', async (req, res, next) => {
    try {
        const initialBooks = [
            {
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                category: "Classic",
                publishedYear: 1925,
                availableCopies: 3
            },
            {
                title: "To Kill a Mockingbird",
                author: "Harper Lee",
                category: "Classic",
                publishedYear: 1960,
                availableCopies: 2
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
            }
        ];
        
        // Clear existing books and insert new ones
        await Book.deleteMany({});
        const books = await Book.insertMany(initialBooks);
        
        res.status(201).json({
            success: true,
            message: 'Sample books seeded successfully',
            count: books.length,
            data: books
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Search books by title or author
// @route   GET /api/books/search/:query
router.get('/search/:query', async (req, res, next) => {
    try {
        const { query } = req.params;
        
        if (!query || query.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }
        
        const books = await Book.find({
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { author: { $regex: query, $options: 'i' } }
            ]
        });
        
        res.json({
            success: true,
            count: books.length,
            data: books
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;