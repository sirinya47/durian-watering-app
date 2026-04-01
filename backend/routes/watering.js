const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/watering — ดึงบันทึกทั้งหมด
router.get('/', async (req, res) => {
  try {
    const { garden_id, start_date, end_date } = req.query;
    let query = `
      SELECT w.*, g.name as garden_name 
      FROM watering_logs w
      JOIN gardens g ON w.garden_id = g.id
      WHERE 1=1
    `;
    const params = [];

    if (garden_id) {
      params.push(garden_id);
      query += ` AND w.garden_id = $${params.length}`;
    }
    if (start_date) {
      params.push(start_date);
      query += ` AND w.watered_at >= $${params.length}`;
    }
    if (end_date) {
      params.push(end_date);
      query += ` AND w.watered_at <= $${params.length}`;
    }

    query += ' ORDER BY w.watered_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/watering/report — รายงานสรุป
router.get('/report', async (req, res) => {
  try {
    const { period, garden_id } = req.query; // period: week | month | year
    
    let interval;
    let groupFormat;
    if (period === 'week') {
      interval = '7 days';
      groupFormat = 'YYYY-MM-DD';
    } else if (period === 'month') {
      interval = '30 days';
      groupFormat = 'YYYY-MM-DD';
    } else {
      interval = '365 days';
      groupFormat = 'YYYY-MM';
    }

    let query = `
      SELECT 
        TO_CHAR(watered_at, '${groupFormat}') as period,
        COUNT(*) as count,
        SUM(duration_minutes) as total_minutes,
        SUM(water_amount_liters) as total_liters,
        AVG(duration_minutes) as avg_minutes
      FROM watering_logs
      WHERE watered_at >= NOW() - INTERVAL '${interval}'
    `;
    
    const params = [];
    if (garden_id) {
      params.push(garden_id);
      query += ` AND garden_id = $${params.length}`;
    }
    
    query += ` GROUP BY TO_CHAR(watered_at, '${groupFormat}') ORDER BY period DESC`;
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/watering/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT w.*, g.name as garden_name 
       FROM watering_logs w JOIN gardens g ON w.garden_id = g.id
       WHERE w.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'ไม่พบบันทึกนี้' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/watering — เพิ่มบันทึกการให้น้ำ
router.post('/', async (req, res) => {
  const { garden_id, watered_at, duration_minutes, water_amount_liters, method, notes } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO watering_logs 
       (garden_id, watered_at, duration_minutes, water_amount_liters, method, notes)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [garden_id, watered_at || new Date(), duration_minutes, water_amount_liters, method || 'sprinkler', notes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/watering/:id — แก้ไขบันทึก
router.put('/:id', async (req, res) => {
  const { garden_id, watered_at, duration_minutes, water_amount_liters, method, notes } = req.body;
  try {
    const result = await pool.query(
      `UPDATE watering_logs 
       SET garden_id=$1, watered_at=$2, duration_minutes=$3, 
           water_amount_liters=$4, method=$5, notes=$6
       WHERE id=$7 RETURNING *`,
      [garden_id, watered_at, duration_minutes, water_amount_liters, method, notes, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'ไม่พบบันทึกนี้' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/watering/:id — ลบบันทึก
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM watering_logs WHERE id=$1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'ไม่พบบันทึกนี้' });
    res.json({ message: 'ลบสำเร็จ' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;