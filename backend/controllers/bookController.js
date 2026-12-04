const Book = require('../models/Book');
const { str, parseId, bad } = require('../middleware/validate');

const clean = (b = {}) => ({
  title: str(b.title), author: str(b.author), category: str(b.category),
  isbn: str(b.isbn).replace(/[\s-]/g, '').toUpperCase(), total_copies: Number(b.total_copies),
});
const check = (d) => {
  const e = [];
  if (!d.title) e.push('Title is required.');
  if (!d.author) e.push('Author is required.');
  if (!/^[0-9]{9}[0-9X]$|^[0-9]{13}$/.test(d.isbn)) e.push('ISBN must be 10 or 13 characters.');
  if (!d.category) e.push('Category is required.');
  if (!Number.isInteger(d.total_copies) || d.total_copies < 1) e.push('Total copies must be a whole number of at least 1.');
  return e;
};

exports.getAll = (req, res) => res.json(Book.all());
exports.getOne = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const b = Book.find(id);
  b ? res.json(b) : res.status(404).json({ error: 'Book not found.' });
};
exports.create = (req, res) => {
  const d = clean(req.body), e = check(d);
  if (e.length) return bad(res, e);
  if (Book.findByIsbn(d.isbn)) return res.status(409).json({ error: 'A book with this ISBN already exists.' });
  res.status(201).json(Book.create(d));
};
exports.update = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const cur = Book.find(id);
  if (!cur) return res.status(404).json({ error: 'Book not found.' });
  const d = clean(req.body), e = check(d);
  if (e.length) return bad(res, e);
  const dup = Book.findByIsbn(d.isbn);
  if (dup && dup.id !== id) return res.status(409).json({ error: 'A book with this ISBN already exists.' });
  const onLoan = cur.total_copies - cur.available_copies;
  if (d.total_copies < onLoan) return res.status(409).json({ error: `${onLoan} copies are currently on loan, so total copies cannot be lower than that.` });
  res.json(Book.update(id, d));
};
exports.remove = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  if (!Book.find(id)) return res.status(404).json({ error: 'Book not found.' });
  const n = Book.activeLoans(id);
  if (n) return res.status(409).json({ error: `Cannot delete: ${n} cop${n > 1 ? 'ies are' : 'y is'} currently issued.` });
  Book.remove(id);
  res.json({ message: 'Book deleted.', id });
};
