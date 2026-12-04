const db = require('../config/database');

const Member = {
  all: () => db.prepare(`SELECT m.*, (SELECT COUNT(*) FROM loans l WHERE l.member_id = m.id AND l.return_date IS NULL) AS active_loans
    FROM members m ORDER BY m.name COLLATE NOCASE`).all(),
  find: (id) => db.prepare('SELECT * FROM members WHERE id = ?').get(id),
  findByEmail: (email) => db.prepare('SELECT * FROM members WHERE email = ?').get(email),
  create: (m) => Member.find(db.prepare('INSERT INTO members (name, email, phone, joined_date) VALUES (?, ?, ?, ?)')
    .run(m.name, m.email, m.phone, m.joined_date).lastInsertRowid),
  update: (id, m) => {
    db.prepare('UPDATE members SET name=?, email=?, phone=?, joined_date=? WHERE id=?').run(m.name, m.email, m.phone, m.joined_date, id);
    return Member.find(id);
  },
  activeLoans: (id) => db.prepare('SELECT COUNT(*) AS n FROM loans WHERE member_id = ? AND return_date IS NULL').get(id).n,
  loans: (id) => db.prepare(`SELECT l.*, b.title AS book_title FROM loans l JOIN books b ON b.id = l.book_id
    WHERE l.member_id = ? ORDER BY l.id DESC`).all(id),
  remove: (id) => db.transaction(() => {
    db.prepare('DELETE FROM loans WHERE member_id = ?').run(id);
    db.prepare('DELETE FROM members WHERE id = ?').run(id);
  })(),
};
module.exports = Member;
