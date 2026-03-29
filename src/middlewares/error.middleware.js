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