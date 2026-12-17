exports.notFound = (req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
};

exports.errorHandler = (error, req, res, next) => {
    if (error.code === 11000) {
        return res.status(409).json({
            message: 'Duplicate record already exists'
        });
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({
            message: 'Validation failed'
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            message: 'Invalid identifier'
        });
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: 'Invalid JSON'
        });
    }

    console.error(error.name);
    console.error("Error message:", error.message);
console.error("Error code:", error.code);
console.error("Error stack:", error.stack);

    res.status(500).json({
        message: 'Internal server error'
    });
};