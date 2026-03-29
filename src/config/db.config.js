import { Sequelize } from 'sequelize';
import { DB_CONFIG } from './constants.js';

// Création de l'instance Sequelize
export const sequelize = new Sequelize(
    DB_CONFIG.name, 
    DB_CONFIG.user, 
    DB_CONFIG.pass, 
    {
        host: DB_CONFIG.host,
        port: DB_CONFIG.port,
        dialect: 'mysql',
        logging: false, // On désactive les logs SQL en console pour plus de clarté
        define: {
            timestamps: true,
            underscored: true // created_at au lieu de createdAt
        },
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

// Fonction pour tester et lancer la connexion
export const connToDb = async () => {
    try {
        await sequelize.authenticate();
        // Optionnel : await sequelize.sync({ alter: true }); // Met à jour les tables automatiquement
        console.log('✅ Connexion MySQL avec Sequelize établie.');
    } catch (error) {
        console.error('❌ Impossible de se connecter à la base de données:', error);
        throw error; // On propage l'erreur pour bloquer le démarrage de l'app si besoin
    }
};