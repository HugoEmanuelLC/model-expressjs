import { transporter } from '../../config/mail.config.js';

export const sendWelcomeEmail = async (email, userName) => {
    const mailOptions = {
        from: `"Mon App Pro" <${process.env.MAIL_USER}>`,
        to: email,
        subject: "Bienvenue à bord ! 🚀",
        html: `
            <h1>Bonjour ${userName},</h1>
            <p>Ton compte a été créé avec succès sur notre plateforme.</p>
            <p>Tu peux maintenant te connecter et explorer tes outils.</p>
        `
    };

    return await transporter.sendMail(mailOptions);
};

export const sendVerificationEmail = async (email, token) => {
    const url = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
    
    return await transporter.sendMail({
        from: `"Sécurité App" <${process.env.MAIL_USER}>`,
        to: email,
        subject: "Vérifie ton adresse email",
        html: `<p>Clique ici pour valider ton compte : <a href="${url}">${url}</a></p>`
    });
};