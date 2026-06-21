const db = require('../db');

const createRestaurant = (req, res) => {
  const { name, location, description } = req.body;
  
  if (!name || !location || !description) {
    return res.status(400).send('Please provide name, location, and description.');
  }

  const query = `INSERT INTO RESTAURANT (NAME, LOCATION, DESCRIPTION) VALUES (?, ?, ?)`;
  
  db.run(query, [name, location, description], function(err) {
    if (err) return res.status(500).send('Database error');
    
    res.status(201).json({
      id: this.lastID,
      name,
      location,
      description
    });
  });
};

const getAllRestaurants = (req, res) => {
  db.all(`SELECT * FROM RESTAURANT`, [], (err, rows) => {
    if (err) return res.status(500).send('Database error');
    res.status(200).json(rows);
  });
};

module.exports = { createRestaurant, getAllRestaurants };