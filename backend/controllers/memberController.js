const Member = require('../models/Member');
const { str, parseId, bad, isDate, today } = require('../middleware/validate');

const clean = (b = {}) => ({
  name: str(b.name), email: str(b.email).toLowerCase(), phone: str(b.phone), joined_date: b.joined_date || today(),
});
const check = (d) => {
  const e = [];
  if (!d.name) e.push('Name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e.push('Enter a valid email address.');
  if (!/^[0-9+()\-\s]{7,15}$/.test(d.phone)) e.push('Enter a valid phone number (7-15 digits).');
  if (!isDate(d.joined_date)) e.push('Joined date must be a valid date.');
  return e;
};

exports.getAll = (req, res) => res.json(Member.all());
exports.getOne = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const m = Member.find(id);
  m ? res.json({ ...m, loans: Member.loans(id) }) : res.status(404).json({ error: 'Member not found.' });
};
exports.create = (req, res) => {
  const d = clean(req.body), e = check(d);
  if (e.length) return bad(res, e);
  if (Member.findByEmail(d.email)) return res.status(409).json({ error: 'A member with this email already exists.' });
  res.status(201).json(Member.create(d));
};
exports.update = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  if (!Member.find(id)) return res.status(404).json({ error: 'Member not found.' });
  const d = clean(req.body), e = check(d);
  if (e.length) return bad(res, e);
  const dup = Member.findByEmail(d.email);
  if (dup && dup.id !== id) return res.status(409).json({ error: 'A member with this email already exists.' });
  res.json(Member.update(id, d));
};
exports.remove = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  if (!Member.find(id)) return res.status(404).json({ error: 'Member not found.' });
  const n = Member.activeLoans(id);
  if (n) return res.status(409).json({ error: `Cannot delete: member still holds ${n} book(s).` });
  Member.remove(id);
  res.json({ message: 'Member deleted.', id });
};
