import express from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import db from "../db.js";
import transporter from "../config/mailer.js";

const router = express.Router();
// Create a session for an authenticated user
function createUserSession(req, userId) {
    return new Promise((resolve, reject) => {

        // Generate a fresh session ID
        req.session.regenerate((error) => {
            if (error) {
                return reject(error);
            }

            // Associate the session with the user
            req.session.userId = userId;

            // Save the session to MySQL
            req.session.save((error) => {
                if (error) {
                    return reject(error);
                }

                resolve();
            });
        });
    });
}
router.post("/signup", async (req, res) => {

    try {

        const { name, email, password } = req.body;

        // Backend validation
        if (!name?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                message: "All required fields must be completed."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        // Check if email already exists
        const [existingUser] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Generate verification token
        const verificationToken = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        // Save user in database
        const [userResult] = await db.execute(
            `INSERT INTO users
            (name, email, password_hash)
            VALUES (?, ?, ?)`,
            [name.trim(), email.trim().toLowerCase(), hashedPassword]
        );

        const userId = userResult.insertId;

        // Save verification token
        await db.execute(
            `INSERT INTO email_verifications
            (user_id, token_hash, expires_at)
            VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 HOUR))`,
            [userId, tokenHash]
        );

        // Create activation link
        const activationLink =
            `http://localhost:5000/api/auth/verify-email?token=${verificationToken}`;

        // Send activation email
        const info = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Activate your NoteApp account",

    html: `
        <h2>Welcome to NoteApp!</h2>
        <p>Thank you for registering.</p>
        <a href="${activationLink}">
            Activate My Account
        </a>
        <p>This link will expire in one hour.</p>
    `
});


        return res.status(201).json({
            message: "We've sent an activation link to your email address. Please check your inbox."
        });

    } catch (error) {

        console.error("Signup error:", error);

        return res.status(500).json({
            message: "Something went wrong. Please try again."
        });

    }

});
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        // Validate input
        if (!email?.trim() || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const [users] = await db.execute(
            `SELECT id, name, email, password_hash, email_verified
             FROM users
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        // Check password
        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Check email verification
        if (!user.email_verified) {
            return res.status(403).json({
                message: "Please activate your email before logging in."
            });
        }

        // Create authenticated session
        await createUserSession(req, user.id);

        return res.status(200).json({
            message: "Login successful.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        console.error("Login error:", error);

        return res.status(500).json({
            message: "Something went wrong. Please try again."
        });

    }

});
router.get("/verify-email", async (req, res) => {

    try {

        const { token } = req.query;

        if (!token) {
            return res.status(400).send("Invalid activation link.");
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const [records] = await db.execute(
            `SELECT user_id
             FROM email_verifications
             WHERE token_hash = ?
             AND used_at IS NULL
             AND expires_at > UTC_TIMESTAMP()`,
            [tokenHash]
        );

        if (records.length === 0) {
            return res.status(400).send(
                "This activation link is invalid or expired."
            );
        }

        const userId = records[0].user_id;

        // Activate the user
        await db.execute(
            "UPDATE users SET email_verified = TRUE WHERE id = ?",
            [userId]
        );

        // Mark token as used
        await db.execute(
            "UPDATE email_verifications SET used_at = UTC_TIMESTAMP() WHERE token_hash = ?",
            [tokenHash]
        );
        // Automatically log in the user
        await createUserSession(req, userId);
        // Redirect to React activation page
        return res.redirect(
            "http://localhost:5173/account-activated"
        );

    } catch (error) {

        console.error(error);

        return res.status(500).send(
            "Unable to activate your account."
        );

    }

});
router.get("/me", async (req, res) => {

    try {

        // Check whether a session exists
        if (!req.session.userId) {
            return res.status(200).json({
                authenticated: false
            });
        }

        // Find the logged-in user
        const [users] = await db.execute(
            `SELECT id, name, email
             FROM users
             WHERE id = ? AND email_verified = TRUE`,
            [req.session.userId]
        );

        if (users.length === 0) {
            return res.status(200).json({
                authenticated: false
            });
        }

        return res.status(200).json({
            authenticated: true,
            user: users[0]
        });

    } catch (error) {

        console.error("Authentication check error:", error);

        return res.status(500).json({
            message: "Unable to check authentication."
        });

    }

});
router.post("/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.error("Logout error:", error);

            return res.status(500).json({
                message: "Unable to sign out."
            });
        }

        res.clearCookie("noteapp.sid", {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            message: "Successfully signed out."
        });

    });

});
export default router;