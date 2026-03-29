// --- DEPENDENCIES ---
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { EventEmitter } from 'events';

// Middlewares de sécurité et utilitaires
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

// Config, Routes et Gestion d'erreurs
import { PORT, JWT_SECRET } from './config/constants.js';
import { connToDb } from './config/db.config.js';
import authRoutes from './modules/auth/auth.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { initAuthEvents } from './modules/auth/auth.events.js';

// --- INITIALIZATION ---
const app = express();
const server = http.createServer(app);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 1. Création du Bus d'événements
const bus = new EventEmitter();
bus.setMaxListeners(20);
app.set('bus', bus); // On le rend accessible via req.app.get('bus')

// 2. Initialisation des écouteurs de modules (ex: Auth)
initAuthEvents(bus);

// --- MIDDLEWARES DE SÉCURITÉ ---
app.use(helmet()); // Headers sécurisés
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// Limiteur de requêtes (Anti-Brute Force)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limite chaque IP à 100 requêtes par fenêtre
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Trop de requêtes, réessayez plus tard." }
});
app.use('/api/', limiter);

// --- MIDDLEWARES STANDARDS ---
app.use(morgan('dev')); // Logs des requêtes
app.use(express.json()); // Parsing JSON
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(JWT_SECRET));
app.use(express.static(path.join(__dirname, 'public')));

// --- ROUTES ---
// On utilise le versioning /v1 pour la portabilité chez tes clients
app.use('/api/v1/auth', authRoutes);

// --- GESTION DES ERREURS ---

// Capture des 404
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Ressource introuvable" });
});

// Middleware d'erreur global (doit être le dernier)
app.use(errorHandler);

// --- DÉMARRAGE DU SERVEUR ---
const start = async () => {
    try {
        // On attend que la DB soit connectée avant de lancer le serveur
        await connToDb();
        
        server.listen(PORT, () => {
            console.log(`-------------------------------------------`);
            console.log(`✅ Serveur démarré sur le port : ${PORT}`);
            console.log(`🚀 API URL : http://localhost:${PORT}/api/v1`);
            console.log(`-------------------------------------------`);
        });
    } catch (error) {
        console.error("❌ Échec critique au démarrage :", error.message);
        process.exit(1);
    }
};

start();