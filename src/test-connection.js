import { EventEmitter } from 'events';
import { connToDb, sequelize } from './config/db.config.js';
import { initAuthEvents } from './modules/auth/auth.events.js';

async function testSystem() {
    console.log("🚀 Démarrage du test système...");

    try {
        // 1. Tester la connexion DB
        await connToDb();
        console.log("✅ Étape 1 : Connexion Database OK.");

        // 2. Tester le Bus d'événements
        const bus = new EventEmitter();
        initAuthEvents(bus); // On initialise tes écouteurs
        
        console.log("📡 Étape 2 : Bus initialisé. Envoi d'un événement de test...");
        
        // On simule ce que ferait ton contrôleur Register
        bus.emit('auth:registered', { 
            email: "helc85.info@gmail.com", 
            firstName: "Développeur" 
        });

        // 3. Vérifier la synchro des modèles (optionnel)
        // Attention : .sync() peut modifier tes tables, à utiliser avec prudence
        // await sequelize.sync({ alter: true });
        // console.log("✅ Étape 3 : Modèles synchronisés avec la DB.");

        console.log("\n✨ Test terminé. Si tu vois '[Bus] Email de bienvenue...' au-dessus, tout est prêt !");
    } catch (error) {
        console.error("❌ Échec du test :", error.message);
    } finally {
        // On ferme la connexion proprement après le test
        await sequelize.close();
    }
}

testSystem();