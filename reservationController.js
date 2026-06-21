const db = require('../db');

const createReservation = (req, res) => {
  const { restaurant_id, date, time, guests } = req.body;
  const user_id = req.user.id;

  if (!restaurant_id || !date || !time || !guests) {
    return res.status(400).send('Please provide restaurant_id, date, time, and guests.');
  }

  const query = `INSERT INTO CONNECTION (USER_ID, RESTAURANT_ID, DATE, TIME, GUESTS) VALUES (?, ?, ?, ?, ?)`;

  db.run(query, [user_id, restaurant_id, date, time, guests], function(err) {
    if (err) return res.status(500).send('Database error');
    
    res.status(201).json({
      id: this.lastID,
      user_id,
      restaurant_id,
      date,
      time,
      guests,
      status: 'pending'
    });
  });
};

const getUserReservations = (req, res) => {
  const user_id = req.user.id;

  db.all(`SELECT * FROM CONNECTION WHERE USER_ID = ?`, [user_id], (err, rows) => {
    if (err) return res.status(500).send('Database error');
    res.status(200).json(rows);
  });
};

module.exports = { createReservation, getUserReservations };