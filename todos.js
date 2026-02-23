import { Router } from "express";
import pool from "../db.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { description, completed = false } = req.body;
    
    if (!description || description.trim() === '') {
      return res.status(400).json({ error: "Description is required" });
    }

    const newTodo = await pool.query(
      "INSERT INTO todo (description, completed) VALUES ($1, $2) RETURNING *",
      [description.trim(), completed]
    );

    res.status(201).json(newTodo.rows[0]);
  } catch (err) {
    console.error("Error creating todo:", err.message);
    res.status(500).json({ error: "Server error while creating todo" });
  }
});


router.get("/", async (req, res) => {
  try {
    const allTodos = await pool.query(
      "SELECT * FROM todo ORDER BY todo_id DESC"
    );
    res.json(allTodos.rows);
  } catch (err) {
    console.error("Error fetching todos:", err.message);
    res.status(500).json({ error: "Server error while fetching todos" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { description, completed } = req.body;
    
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid todo ID" });
    }

    const updateTodo = await pool.query(
      "UPDATE todo SET description = $1, completed = $2 WHERE todo_id = $3 RETURNING *",
      [description, completed, id]
    );
    
    if (updateTodo.rows.length === 0) {
      return res.status(404).json({ error: "Todo not found" });
    }
    
    res.json(updateTodo.rows[0]);
  } catch (err) {
    console.error("Error updating todo:", err.message);
    res.status(500).json({ error: "Server error while updating todo" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid todo ID" });
    }

    const deleteTodo = await pool.query(
      "DELETE FROM todo WHERE todo_id = $1 RETURNING *",
      [id]
    );
    
    
    if (deleteTodo.rows.length === 0) {
      return res.status(404).json({ error: "Todo not found" });
    }
    
    res.json({ 
      message: "Todo deleted successfully", 
      deletedTodo: deleteTodo.rows[0] 
    });
  } catch (err) {
    console.error("Error deleting todo:", err.message);
    res.status(500).json({ error: "Server error while deleting todo" });
  }
});

export default router;