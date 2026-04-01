const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/gardens — ดึงรายการสวนทั้งหมด
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM gardens ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gardens/:id — ดึงสวนตาม ID
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM gardens WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'ไม่พบสวนนี้' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gardens — เพิ่มสวนใหม่
router.post('/', async (req, res) => {
  const { name, area_rai, tree_count } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO gardens (name, area_rai, tree_count) VALUES ($1, $2, $3) RETURNING *',
      [name, area_rai, tree_count]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/gardens/:id — แก้ไขข้อมูลสวน
router.put('/:id', async (req, res) => {
  const { name, area_rai, tree_count } = req.body;
  try {
    const result = await pool.query(
      'UPDATE gardens SET name=$1, area_rai=$2, tree_count=$3 WHERE id=$4 RETURNING *',
      [name, area_rai, tree_count, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'ไม่พบสวนนี้' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/gardens/:id — ลบสวน
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM gardens WHERE id=$1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'ไม่พบสวนนี้' });
    res.json({ message: 'ลบสำเร็จ', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;