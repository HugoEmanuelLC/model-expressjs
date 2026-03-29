import * as TokenService from '../utils/token.service.js';

export const protect = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Accès refusé, token manquant." });
    }

    const decoded = TokenService.verifyToken(token);
    if (!decoded) {
        return res.status(401).json({ message: "Token invalide ou expiré." });
    }

    // On stocke les infos du token dans req.user pour les prochaines étapes
    req.user = decoded;
    next();
};