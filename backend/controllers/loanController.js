const Loan = require('../models/Loan');
const Book = require('../models/Book');
const Member = require('../models/Member');
const { parseId, isDate, today, addDays } = require('../middleware/validate');

const MAX_LOANS = 3;

exports.getAll = (req, res) => {
  const { status } = req.query;
  const list = Loan.all();
  res.json(status ? list.filter((l) => l.status === status) : list);
};
exports.getOverdue = (req, res) => res.json(Loan.all().filter((l) => l.status === 'overdue'));

exports.issue = (req, res) => {
  const bookId = Number(req.body.book_id), memberId = Number(req.body.member_id);
  const due = req.body.due_date || addDays(14);
  if (!Number.isInteger(bookId) || !Number.isInteger(memberId)) return res.status(400).json({ error: 'Choose a book and a member.' });
  if (!isDate(due) || due < today()) return res.status(400).json({ error: 'Due date must be today or later.' });
  const book = Book.find(bookId), member = Member.find(memberId);
  if (!book) return res.status(404).json({ error: 'Book not found.' });
  if (!member) return res.status(404).json({ error: 'Member not found.' });
  if (book.available_copies < 1) return res.status(409).json({ error: `No copies of "${book.title}" are available.` });
  if (Loan.memberActiveCount(memberId) >= MAX_LOANS) return res.status(409).json({ error: `${member.name} already holds ${MAX_LOANS} books (the limit).` });
  if (Loan.memberHasBook(memberId, bookId)) return res.status(409).json({ error: `${member.name} already has this book.` });
  res.status(201).json(Loan.issue(bookId, memberId, due));
};

exports.giveBack = (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const loan = Loan.find(id);
  if (!loan) return res.status(404).json({ error: 'Loan not found.' });
  if (loan.return_date) return res.status(409).json({ error: 'This book was already returned.' });
  res.json(Loan.giveBack(id));
};
