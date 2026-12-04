const db = require('../config/database');
const { today } = require('../middleware/validate');

exports.summary = (req, res) => {
  const one = (sql, ...a) => db.prepare(sql).get(...a);
  const many = (sql, ...a) => db.prepare(sql).all(...a);
  res.json({
    totalBooks: one('SELECT COUNT(*) AS n FROM books').n,
    totalCopies: one('SELECT COALESCE(SUM(total_copies),0) AS n FROM books').n,
    totalMembers: one('SELECT COUNT(*) AS n FROM members').n,
    issued: one('SELECT COUNT(*) AS n FROM loans WHERE return_date IS NULL').n,
    overdue: one('SELECT COUNT(*) AS n FROM loans WHERE return_date IS NULL AND due_date < ?', today()).n,
    recent: many(`SELECT l.id, l.issue_date, l.due_date, l.return_date, b.title AS book_title, m.name AS member_name
      FROM loans l JOIN books b ON b.id = l.book_id JOIN members m ON m.id = l.member_id ORDER BY l.id DESC LIMIT 8`),
    borrowedCategories: many(`SELECT b.category, COUNT(*) AS count FROM loans l JOIN books b ON b.id = l.book_id
      GROUP BY b.category ORDER BY count DESC LIMIT 6`),
    booksByCategory: many('SELECT category, SUM(total_copies) AS count FROM books GROUP BY category ORDER BY count DESC'),
    loansPerMonth: many('SELECT substr(issue_date,1,7) AS month, COUNT(*) AS count FROM loans GROUP BY month ORDER BY month'),
    dailyIssues: many('SELECT issue_date AS date, COUNT(*) AS count FROM loans GROUP BY issue_date ORDER BY issue_date DESC LIMIT 30').reverse(),
  });
};
