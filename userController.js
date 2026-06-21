const db = require('../db');

const getAllUsers = (req, res) => {
  db.all(`SELECT ID, NAME, EMAIL FROM USER`, [], (err, rows) => {
    if (err) return res.status(500).send('Database error');
    res.status(200).json(rows);
  });
};

const getUser = (req, res) => {
  const { id } = req.params;
  
  db.get(`SELECT ID, NAME, EMAIL FROM USER WHERE ID = ?`, [id], (err, row) => {
    if (err) return res.status(500).send('Database error');
    if (!row) return res.status(404).send('User not found');
    res.status(200).json(row);
  });
};

module.exports = { getAllUsers, getUser };