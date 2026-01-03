import axios from 'axios';

// For Vite, use import.meta.env instead of process.env
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with better error handling
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000
});

// Request interceptor
api.interceptors.request.use(
    config => {
        console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
        return config;
    },
    error => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response) {
            console.error('API Response Error:', error.response.data);
            return Promise.reject({
                success: false,
                message: error.response.data.message || 'An error occurred',
                status: error.response.status
            });
        } else if (error.request) {
            console.error('API No Response:', error.request);
            return Promise.reject({
                success: false,
                message: 'Network error. Please check your connection.',
                status: 0
            });
        } else {
            console.error('API Error:', error.message);
            return Promise.reject({
                success: false,
                message: error.message || 'An unexpected error occurred',
                status: 500
            });
        }
    }
);

// Book Service
const bookService = {
    // Get all books
    getAllBooks: async () => {
        try {
            const response = await api.get('/books');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Get books by category
    getBooksByCategory: async (category) => {
        try {
            const response = await api.get(`/books/category/${encodeURIComponent(category)}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Get books published after year
    getBooksAfterYear: async (year) => {
        try {
            const response = await api.get(`/books/year/${year}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Get single book
    getBookById: async (id) => {
        try {
            if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
                throw {
                    success: false,
                    message: 'Invalid book ID format',
                    status: 400
                };
            }
            
            const response = await api.get(`/books/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Create book
    createBook: async (bookData) => {
        try {
            const { title, author, category, publishedYear, availableCopies } = bookData;
            
            if (!title || !author || !category || !publishedYear || availableCopies === undefined) {
                throw {
                    success: false,
                    message: 'All fields are required',
                    status: 400
                };
            }
            
            const response = await api.post('/books', bookData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Update book copies
    updateCopies: async (id, operation, amount = 1) => {
        try {
            if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
                throw {
                    success: false,
                    message: 'Invalid book ID format',
                    status: 400
                };
            }
            
            if (!['increase', 'decrease'].includes(operation)) {
                throw {
                    success: false,
                    message: 'Operation must be "increase" or "decrease"',
                    status: 400
                };
            }
            
            const response = await api.patch(`/books/${id}/copies`, { operation, amount });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Update book category
    updateCategory: async (id, category) => {
        try {
            if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
                throw {
                    success: false,
                    message: 'Invalid book ID format',
                    status: 400
                };
            }
            
            if (!category || category.trim() === '') {
                throw {
                    success: false,
                    message: 'Category is required',
                    status: 400
                };
            }
            
            const response = await api.patch(`/books/${id}/category`, { category });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Delete book
    deleteBook: async (id) => {
        try {
            if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
                throw {
                    success: false,
                    message: 'Invalid book ID format',
                    status: 400
                };
            }
            
            const response = await api.delete(`/books/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Seed initial books
    seedBooks: async () => {
        try {
            const response = await api.post('/books/seed');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Search books
    searchBooks: async (query) => {
        try {
            const response = await api.get(`/books/search/${encodeURIComponent(query)}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    }
};

export default bookService;