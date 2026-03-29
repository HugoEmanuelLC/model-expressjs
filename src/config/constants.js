import dotenv from 'dotenv';
dotenv.config();

export const PORT = process.env.PORT || 3000;
export const NODE_ENV = process.env.NODE_ENV || 'development';

// Base de données
export const DB_CONFIG = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    pass: process.env.DB_PASS || '',
    name: process.env.DB_NAME || 'my_app_db',
    port: process.env.DB_PORT || 3306
};

// Sécurité
export const JWT_SECRET = process.env.SECRET_TOKEN_KEY;
export const BCRYPT_SALT = 10;

// Client (pour les liens dans les emails)
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';