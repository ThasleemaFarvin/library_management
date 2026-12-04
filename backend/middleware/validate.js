const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

exports.today = () => fmt(new Date());
exports.addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return fmt(d); };
exports.isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s));
exports.str = (v) => String(v == null ? '' : v).trim().replace(/\s+/g, ' ');
exports.parseId = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) { res.status(400).json({ error: 'Invalid id.' }); return null; }
  return id;
};
exports.bad = (res, errors) => res.status(400).json({ error: errors.join(' '), details: errors });
