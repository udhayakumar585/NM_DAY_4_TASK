import React, { useState, useEffect } from 'react';
import './App.css';
import bookService from './services/bookService';

function App() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        category: '',
        publishedYear: new Date().getFullYear(),
        availableCopies: 1
    });

    // Available categories
    const categories = [
        'Fiction', 'Science Fiction', 'Mystery', 'Classic',
        'Dystopian', 'Self-Help', 'Biography', 'History',
        'Programming', 'Fantasy'
    ];

    // Fetch all books on component mount
    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await bookService.getAllBooks();
            setBooks(response.data);
            setSuccess('Books loaded successfully');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            handleServiceError(err);
        } finally {
            setLoading(false);
        }
    };

    const handleServiceError = (err) => {
        console.error('Service Error:', err);
        if (err.message) {
            setError(err.message);
        } else if (err.response?.data?.message) {
            setError(err.response.data.message);
        } else {
            setError('An unexpected error occurred');
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'publishedYear' || name === 'availableCopies' 
                ? parseInt(value) || 0 
                : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        
        try {
            const response = await bookService.createBook(formData);
            setSuccess(response.message || 'Book created successfully!');
            setBooks([...books, response.data]);
            
            // Reset form
            setFormData({
                title: '',
                author: '',
                category: '',
                publishedYear: new Date().getFullYear(),
                availableCopies: 1
            });
        } catch (err) {
            handleServiceError(err);
        }
    };

    const handleIncreaseCopies = async (id) => {
        try {
            const response = await bookService.updateCopies(id, 'increase');
            setBooks(books.map(book => 
                book._id === id ? response.data : book
            ));
            setSuccess(response.message || 'Copies increased successfully!');
        } catch (err) {
            handleServiceError(err);
        }
    };

    const handleDecreaseCopies = async (id) => {
        try {
            const response = await bookService.updateCopies(id, 'decrease');
            setBooks(books.map(book => 
                book._id === id ? response.data : book
            ));
            setSuccess(response.message || 'Copies decreased successfully!');
        } catch (err) {
            handleServiceError(err);
        }
    };

    const handleDeleteBook = async (id, copies) => {
        if (!window.confirm('Are you sure you want to delete this book?')) {
            return;
        }
        
        try {
            const response = await bookService.deleteBook(id);
            setBooks(books.filter(book => book._id !== id));
            setSuccess(response.message || 'Book deleted successfully!');
        } catch (err) {
            handleServiceError(err);
        }
    };

    const handleSeedBooks = async () => {
        if (!window.confirm('This will replace all existing books with sample data. Continue?')) {
            return;
        }
        
        try {
            const response = await bookService.seedBooks();
            fetchBooks();
            setSuccess(response.message || 'Books seeded successfully!');
        } catch (err) {
            handleServiceError(err);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            fetchBooks();
            return;
        }
        
        setLoading(true);
        setError('');
        
        try {
            const response = await bookService.searchBooks(searchQuery);
            setBooks(response.data);
            setSuccess(`Found ${response.count} book(s) for "${searchQuery}"`);
        } catch (err) {
            handleServiceError(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryFilter = async (category) => {
        setLoading(true);
        setError('');
        
        try {
            const response = await bookService.getBooksByCategory(category);
            setBooks(response.data);
            setSuccess(`${response.count} book(s) in ${category}`);
        } catch (err) {
            handleServiceError(err);
        } finally {
            setLoading(false);
        }
    };

    const handleYearFilter = async () => {
        setLoading(true);
        setError('');
        
        try {
            const response = await bookService.getBooksAfterYear(2015);
            setBooks(response.data);
            setSuccess(`${response.count} book(s) published after 2015`);
        } catch (err) {
            handleServiceError(err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateCategory = async (id, currentCategory) => {
        const newCategory = prompt('Enter new category:', currentCategory);
        if (!newCategory || newCategory.trim() === '' || newCategory === currentCategory) {
            return;
        }
        
        try {
            const response = await bookService.updateCategory(id, newCategory);
            setBooks(books.map(book => 
                book._id === id ? response.data : book
            ));
            setSuccess(response.message || 'Category updated successfully!');
        } catch (err) {
            handleServiceError(err);
        }
    };

    return (
        <div className="app-container">
            <header className="app-header">
                <h1>📚 Library Book Management System</h1>
                <p>Manage your book collection with ease</p>
            </header>

            <main className="main-content">
                {/* Notifications */}
                {error && (
                    <div className="alert alert-error">
                        <div className="alert-content">
                            <strong>Error:</strong> {error}
                        </div>
                        <button onClick={() => setError('')} className="close-btn">×</button>
                    </div>
                )}
                
                {success && (
                    <div className="alert alert-success">
                        <div className="alert-content">
                            <strong>Success:</strong> {success}
                        </div>
                        <button onClick={() => setSuccess('')} className="close-btn">×</button>
                    </div>
                )}

                {/* Search Section */}
                <div className="search-section">
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="Search books by title or author..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button onClick={handleSearch} className="btn btn-primary">
                            Search
                        </button>
                        <button onClick={fetchBooks} className="btn btn-outline">
                            Clear
                        </button>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions">
                    <div className="action-buttons">
                        <button onClick={fetchBooks} className="btn btn-primary" disabled={loading}>
                            {loading ? 'Loading...' : 'Refresh All Books'}
                        </button>
                        <button onClick={handleSeedBooks} className="btn btn-secondary">
                            Seed Sample Books
                        </button>
                    </div>
                    
                    <div className="filter-buttons">
                        <h3>Quick Filters:</h3>
                        <button onClick={handleYearFilter} className="btn btn-outline">
                            Books After 2015
                        </button>
                        {categories.slice(0, 4).map(category => (
                            <button 
                                key={category}
                                onClick={() => handleCategoryFilter(category)}
                                className="btn btn-outline"
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Add Book Form */}
                <div className="form-section">
                    <h2>📝 Add New Book</h2>
                    <form onSubmit={handleSubmit} className="book-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label>Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="Enter book title"
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>Author *</label>
                                <input
                                    type="text"
                                    name="author"
                                    value={formData.author}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="Enter author name"
                                />
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>Category *</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="form-group">
                                <label>Published Year *</label>
                                <input
                                    type="number"
                                    name="publishedYear"
                                    value={formData.publishedYear}
                                    onChange={handleInputChange}
                                    required
                                    min="1000"
                                    max={new Date().getFullYear()}
                                />
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>Available Copies *</label>
                                <input
                                    type="number"
                                    name="availableCopies"
                                    value={formData.availableCopies}
                                    onChange={handleInputChange}
                                    required
                                    min="0"
                                />
                            </div>
                            
                            <div className="form-group">
                                <button type="submit" className="btn btn-primary btn-submit">
                                    Add Book
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Books List */}
                <div className="books-section">
                    <div className="section-header">
                        <h2>📚 Books in Library ({books.length})</h2>
                        <div className="stats">
                            <span className="stat-item">
                                Total Copies: {books.reduce((sum, book) => sum + book.availableCopies, 0)}
                            </span>
                        </div>
                    </div>
                    
                    {loading ? (
                        <div className="loading">
                            <div className="spinner"></div>
                            <p>Loading books...</p>
                        </div>
                    ) : books.length === 0 ? (
                        <div className="no-books">
                            <p>📭 No books found.</p>
                            <p>Add some books or seed sample data to get started.</p>
                        </div>
                    ) : (
                        <div className="books-grid">
                            {books.map(book => (
                                <div key={book._id} className="book-card">
                                    <div className="book-header">
                                        <h3 className="book-title">{book.title}</h3>
                                        <span className={`status ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
                                            {book.availableCopies > 0 ? 
                                                `${book.availableCopies} available` : 
                                                'Out of stock'
                                            }
                                        </span>
                                    </div>
                                    
                                    <div className="book-details">
                                        <p><strong>👤 Author:</strong> {book.author}</p>
                                        <p><strong>🏷️ Category:</strong> {book.category}</p>
                                        <p><strong>📅 Year:</strong> {book.publishedYear}</p>
                                        <p><strong>🆔 ID:</strong> <small>{book._id.substring(0, 8)}...</small></p>
                                    </div>
                                    
                                    <div className="book-actions">
                                        <button 
                                            onClick={() => handleIncreaseCopies(book._id)}
                                            className="btn btn-success btn-sm"
                                            title="Add copy"
                                            disabled={loading}
                                        >
                                            +
                                        </button>
                                        <button 
                                            onClick={() => handleDecreaseCopies(book._id)}
                                            className="btn btn-warning btn-sm"
                                            title="Remove copy"
                                            disabled={book.availableCopies <= 0 || loading}
                                        >
                                            -
                                        </button>
                                        <button 
                                            onClick={() => handleUpdateCategory(book._id, book.category)}
                                            className="btn btn-info btn-sm"
                                            title="Change category"
                                            disabled={loading}
                                        >
                                            ✏️
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteBook(book._id, book.availableCopies)}
                                            className="btn btn-danger btn-sm"
                                            title="Delete book"
                                            disabled={book.availableCopies > 0 || loading}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <footer className="app-footer">
                <p>Library Management System © {new Date().getFullYear()} | Total Books: {books.length}</p>
            </footer>
        </div>
    );
}

export default App;