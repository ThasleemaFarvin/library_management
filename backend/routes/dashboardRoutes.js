const r = require('express').Router();
r.get('/summary', require('../controllers/dashboardController').summary);
module.exports = r;
