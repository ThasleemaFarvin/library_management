const r = require('express').Router();
const c = require('../controllers/loanController');
r.get('/overdue', c.getOverdue); // static route before any '/:id'
r.get('/', c.getAll);
r.post('/', c.issue);
r.put('/:id/return', c.giveBack);
module.exports = r;
