const bcrypt = require('bcryptjs');
const db = require('../db');

const createAdmin = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send('Please provide email and password.');
  }

  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).send('Error hashing password.');

    const query = `INSERT INTO ADMIN (EMAIL, PASSWORD) VALUES (?, ?)`;

    db.run(query, [email, hashedPassword], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).send('Email already exists.');
        }
        return res.status(500).send('Database error.');
      }

      res.status(201).json({
        status: 'success',
        message: 'Admin created successfully',
        id: this.lastID
      });
    });
  });
};

const getAllReservations = (req, res) => {
  db.all(`SELECT * FROM CONNECTION`, [], (err, rows) => {
    if (err) return res.status(500).send('Database error');
    res.status(200).json(rows);
  });
};

const updateReservationStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) return res.status(400).send('Please provide a status.');

  db.run(`UPDATE CONNECTION SET STATUS = ? WHERE ID = ?`, [status, id], function(err) {
    if (err) return res.status(500).send('Database error');
    res.status(200).json({ message: 'Reservation status updated successfully' });
  });
};

module.exports = { createAdmin, getAllReservations, updateReservationStatus };