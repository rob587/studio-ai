// backend/routes/materials.js
import express from "express";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Tutte le route materials richiedono auth
router.use(requireAuth);

// POST /api/materials  → crea un materiale
router.post("/", async (req, res) => {
  const { title, text } = req.body;

  if (!title || !text) {
    return res.status(400).json({ error: "title e text sono obbligatori" });
  }
  if (text.trim().length < 50) {
    return res
      .status(400)
      .json({ error: "Il testo deve avere almeno 50 caratteri" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO materials (user_id, title, extracted_text) VALUES (?, ?, ?)",
      [req.user.id, title, text],
    );

    const [rows] = await pool.query(
      "SELECT id, title, created_at FROM materials WHERE id = ?",
      [result.insertId],
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Create material error:", err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// GET /api/materials  → lista materiali dell'utente
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, title, created_at FROM materials WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id],
    );
    res.json(rows);
  } catch (err) {
    console.error("List materials error:", err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// GET /api/materials/:id  → dettaglio (con testo)
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, title, extracted_text, created_at FROM materials WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id],
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Materiale non trovato" });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error("Get material error:", err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// DELETE /api/materials/:id
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM materials WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Materiale non trovato" });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("Delete material error:", err);
    res.status(500).json({ error: "Errore del server" });
  }
});

export default router;
