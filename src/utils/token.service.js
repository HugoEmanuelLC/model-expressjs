import jwt from 'jsonwebtoken';

const SECRET = process.env.SECRET_TOKEN_KEY;

export const generateToken = (payload, expiresIn = '24h') => {
    return jwt.sign(payload, SECRET, { expiresIn });
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, SECRET);
    } catch (error) {
        return null;
    }
};