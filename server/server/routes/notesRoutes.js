import express from "express";
import db from "../db.js";
import requireAuth from "../middlewars/requireAuths.js";

const router = express.Router();

router.post("/", requireAuth, async (req, res) => {
    try {
        const { title, content } = req.body;

        // Validate the title
        if (!title?.trim()) {
            return res.status(400).json({
                message: "Note title is required."
            });
        }

        // Save the note in MySQL
        const [result] = await db.execute(
            `INSERT INTO notes (user_id, title, content)
             VALUES (?, ?, ?)`,
            [
                req.userId,
                title.trim(),
                content ?? null
            ]
        );

        return res.status(201).json({
            message: "Note created successfully.",
            noteId: result.insertId
        });

    } catch (error) {
        console.error("Create note error:", error);

        return res.status(500).json({
            message: "Unable to create note."
        });
    }
});

router.get("/", requireAuth, async (req, res) => {
    try {

        const [notes] = await db.execute(
            `SELECT id, title, content, created_at, updated_at
             FROM notes
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.userId]
        );

        return res.status(200).json({
            message: "Notes retrieved successfully.",
            notes: notes
        });

    } catch (error) {
        console.error("Get notes error:", error);

        return res.status(500).json({
            message: "Unable to retrieve notes."
        });
    }
});


router.put("/:id", requireAuth, async (req, res) => {
    try {
        const noteId = req.params.id;

        const { title, content } = req.body;

        // Validate the title
        if (!title?.trim()) {
            return res.status(400).json({
                message: "Note title is required."
            });
        }

        // Update only the note belonging to this user
        const [result] = await db.execute(
            `UPDATE notes
             SET title = ?, content = ?
             WHERE id = ? AND user_id = ?`,
            [
                title.trim(),
                content ?? null,
                noteId,
                req.userId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Note not found."
            });
        }

        return res.status(200).json({
            message: "Note updated successfully."
        });

    } catch (error) {
        console.error("Update note error:", error);

        return res.status(500).json({
            message: "Unable to update note."
        });
    }
});

router.delete("/:id", requireAuth, async (req, res) => {
    try {
        const noteId = req.params.id;

        const [result] = await db.execute(
            `DELETE FROM notes
             WHERE id = ? AND user_id = ?`,
            [
                noteId,
                req.userId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Note not found."
            });
        }

        return res.status(200).json({
            message: "Note deleted successfully."
        });

    } catch (error) {
        console.error("Delete note error:", error);

        return res.status(500).json({
            message: "Unable to delete note."
        });
    }
});





export default router;
