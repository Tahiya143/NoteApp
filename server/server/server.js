
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import authRoutes from "./routes/authRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";

dotenv.config();

const app = express();

// CORS configuration
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// MySQL session store
const MySQLStore = MySQLStoreFactory(session);

const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    createDatabaseTable: true,
    schema: {
        tableName: "sessions"
    }
});

// Session configuration
app.use(session({
    name: "noteapp.sid",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false, // Local HTTP development
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000
    }
}));

// Authentication routes
app.use("/api/auth", authRoutes);
// Notes routes
app.use("/api/notes", notesRoutes);
app.listen(5000, () => {
    console.log("Server running on port 5000");
});
