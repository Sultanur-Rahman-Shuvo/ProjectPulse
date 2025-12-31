import jwt from 'jsonwebtoken';

// verify JWT token and extract user info
const verifyToken = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: 'No token provided. Authorization required.' });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
        };
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired. Please login again.' });
        }
        return res.status(401).json({ message: 'Invalid token. Authorization failed.' });
    }
};

// checking if user is authenticated
const isAuthenticated = (req, res, next) => {
    verifyToken(req, res, next);
};

// check if user has specific role
const hasRole = (...roles) => {
    return (req, res, next) => {
        try {
            const token = req.headers.authorization?.split(' ')[1];

            if (!token) {
                return res.status(401).json({ message: 'No token provided. Authorization required.' });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            if (!roles.includes(decoded.role)) {
                return res.status(403).json({ message: 'Insufficient permissions. Access denied.' });
            }

            req.user = {
                userId: decoded.userId,
                email: decoded.email,
                role: decoded.role,
            };
            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Token expired. Please login again.' });
            }
            return res.status(401).json({ message: 'Invalid token. Authorization failed.' });
        }
    };
};

export { isAuthenticated, hasRole, verifyToken };

