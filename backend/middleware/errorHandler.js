const errorHandler = (err, req, res, next) => {
    console.error('Error Stack:', err.stack);
    
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;
    
    // Handle CastError (invalid ObjectId)
    if (err.name === 'CastError' || err.message.includes('hex string') || err.message.includes('input must be')) {
        statusCode = 400;
        message = 'Invalid ID format. ID must be a 24-character hex string.';
    }
    
    // Handle validation errors
    if (err.name === 'ValidationError') {
        statusCode = 400;
        const errors = {};
        Object.values(err.errors).forEach(error => {
            errors[error.path] = error.message;
        });
        message = errors;
    }
    
    // Handle duplicate key errors
    if (err.code === 11000) {
        statusCode = 400;
        message = 'Duplicate field value entered. Please use unique values.';
    }
    
    // Handle JSON parse errors
    if (err.type === 'entity.parse.failed') {
        statusCode = 400;
        message = 'Invalid JSON payload';
    }
    
    res.status(statusCode).json({
        success: false,
        message: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

const notFound = (req, res, next) => {
    const error = new Error(`Route not found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

module.exports = { errorHandler, notFound };