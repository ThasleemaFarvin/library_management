exports.notFound = (req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
  if (/UNIQUE/i.test(err.message || '')) return res.status(409).json({ error: 'That value already exists.' });
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
};
