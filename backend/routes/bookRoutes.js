const r = require('express').Router();
const c = require('../controllers/bookController');
r.get('/', c.getAll); r.post('/', c.create);
r.get('/:id', c.getOne); r.put('/:id', c.update); r.delete('/:id', c.remove);
module.exports = r;
