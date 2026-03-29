export const validate = (schema) => (req, res, next) => {
    try {
        // On valide les données reçues
        schema.parse(req.body);
        next();
    } catch (error) {
        // Si ça échoue, on renvoie une erreur 400 propre
        return res.status(400).json({
            success: false,
            message: "Données invalides",
            errors: error.errors.map(e => ({ field: e.path[0], message: e.message }))
        });
    }
};