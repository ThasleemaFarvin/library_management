const db = require('../config/database');
const { today } = require('../middleware/validate');

const Loan = {
  all: () => db.prepare(`SELECT l.*, b.title AS book_title, m.name AS member_name,
      CASE WHEN l.return_date IS NOT NULL THEN 'returned' WHEN l.due_date < ? THEN 'overdue' ELSE 'active' END AS status
    FROM loans l JOIN books b ON b.id = l.book_id JOIN members m ON m.id = l.member_id ORDER BY l.id DESC`).all(today()),
  find: (id) => db.prepare('SELECT * FROM loans WHERE id = ?').get(id),
  memberActiveCount: (memberId) => db.prepare('SELECT COUNT(*) AS n FROM loans WHERE member_id = ? AND return_date IS NULL').get(memberId).n,
  memberHasBook: (memberId, bookId) => !!db.prepare('SELECT 1 FROM loans WHERE member_id = ? AND book_id = ? AND return_date IS NULL').get(memberId, bookId),
  issue: (bookId, memberId, due) => db.transaction(() => {
    const r = db.prepare('INSERT INTO loans (book_id, member_id, issue_date, due_date) VALUES (?, ?, ?, ?)').run(bookId, memberId, today(), due);
    db.prepare('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?').run(bookId);
    return Loan.find(r.lastInsertRowid);
  })(),
  giveBack: (id) => db.transaction(() => {
    const loan = Loan.find(id);
    db.prepare('UPDATE loans SET return_date = ? WHERE id = ?').run(today(), id);
    db.prepare('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?').run(loan.book_id);
    return Loan.find(id);
  })(),
};
module.exports = Loan;
