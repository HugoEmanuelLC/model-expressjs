src/
├── config/             # Config DB, variables d'env, constantes
├── modules/
│   └── auth/           # Ton module réutilisable
│       ├── auth.routes.js
│       ├── auth.controller.js
│       ├── auth.service.js      <-- La logique métier (Sequelize)
│       ├── auth.middleware.js   <-- Protections (JWT, etc.)
│       └── auth.events.js       <-- Ton fameux "Bus" d'événements
├── models/             # Modèles Sequelize (User, Company)
└── app.js


### catchAsync et bus
´´´JS

// src/middlewares/error.middleware.js
export const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Erreur de duplication Sequelize (ex: Email déjà existant)
    if (err.name === 'SequelizeUniqueConstraintError') {
        error.message = "Cette information (email ou nom) est déjà utilisée.";
        error.status = 400;
    }

    // Erreur de validation Sequelize (ex: Email mal formaté)
    if (err.name === 'SequelizeValidationError') {
        error.message = err.errors.map(e => e.message).join(', ');
        error.status = 400;
    }

    // Erreur de Token JWT
    if (err.name === 'JsonWebTokenError') {
        error.message = "Session invalide, veuillez vous reconnecter.";
        error.status = 401;
    }

    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Une erreur interne est survenue."
    });
};


// src/app.js
// avant les routes
app.set('bus', bus); // On le rend accessible via req.app.get('bus')

// apres les routes
app.use(errorHandler);


// src/utils/catchAsync.js
export const catchAsync = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next); // Envoie l'erreur directement au middleware global
    };
};


// src/modules/auth/auth.controller.js
<!-- Histoire d'eviter un gros bloc try{}catch(){} et le stop imediat du script avec -->
export const register = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;
    const user = await AuthService.registerUser(email, password);

    req.app.get('bus').emit('auth:registered', user);

    res.status(201).json({
        success: true,
        message: "Utilisateur créé avec succès",
        data: user
    });
});


// src/modules/auth/auth.events.js
// bus events
// On définit les écouteurs pour le module Auth
export const initAuthEvents = (bus) => {
    
    // Écouteur pour l'inscription
    bus.on('auth:registered', async (user) => {
        try {
            console.log(`[Bus] Préparation de l'email de bienvenue pour : ${user.email}`);
            
            // Simulation d'envoi d'email (ex: Nodemailer)
            // await EmailService.sendVerificationEmail(user.email, user.id);
            
            console.log(`[Bus] Email envoyé avec succès à ${user.email}`);
        } catch (error) {
            // Important : on logge l'erreur ici pour ne pas faire crash le serveur principal
            console.error(`[Bus Error] Échec de l'email pour ${user.email}:`, error.message);
        }
    });

    // Écouteur pour le login (Utile pour la sécurité des clients)
    bus.on('auth:login-success', (data) => {
        const timestamp = new Date().toISOString();
        console.log(`[Security Log] User ${data.userId} connecté à ${timestamp}`);
    });

    // Dès qu'un utilisateur est inscrit, le bus déclenche l'envoi d'email
    bus.on('auth:registered', async (user) => {
        try {
            await EmailService.sendWelcomeEmail(user.email, user.firstName || 'Client');
            console.log(`📧 Email de bienvenue envoyé à : ${user.email}`);
        } catch (error) {
            console.error("❌ Erreur envoi email (Bus):", error.message);
        }
    });
};

´´´