const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        minlength: [2, 'Title must be at least 2 characters long']
    },
    author: {
        type: String,
        required: [true, 'Author is required'],
        trim: true,
        minlength: [2, 'Author name must be at least 2 characters long']
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true,
        enum: {
            values: ['Fiction', 'Science Fiction', 'Mystery', 'Classic', 'Dystopian', 'Self-Help', 'Biography', 'History', 'Programming', 'Fantasy'],
            message: '{VALUE} is not a valid category'
        }
    },
    publishedYear: {
        type: Number,
        required: [true, 'Published year is required'],
        min: [1000, 'Published year must be after 1000'],
        max: [new Date().getFullYear(), `Published year cannot be in the future. Max year is ${new Date().getFullYear()}`]
    },
    availableCopies: {
        type: Number,
        required: [true, 'Available copies is required'],
        min: [0, 'Available copies cannot be negative'],
        default: 1
    }
}, {
    timestamps: true
});

// Static method to find books by category
bookSchema.statics.findByCategory = function(category) {
    return this.find({ category: { $regex: new RegExp(category, 'i') } });
};

// Static method to find books published after a year
bookSchema.statics.findPublishedAfter = function(year) {
    return this.find({ publishedYear: { $gt: year } });
};

// Instance method to check availability
bookSchema.methods.isAvailable = function() {
    return this.availableCopies > 0;
};

module.exports = mongoose.model('Book', bookSchema);