const db = require('../config/database');

const Book = {
  all: () => db.prepare('SELECT * FROM books ORDER BY title COLLATE NOCASE').all(),
  find: (id) => db.prepare('SELECT * FROM books WHERE id = ?').get(id),
  findByIsbn: (isbn) => db.prepare('SELECT * FROM books WHERE isbn = ?').get(isbn),
  create: (b) => Book.find(db.prepare(
    'INSERT INTO books (title, author, isbn, category, total_copies, available_copies) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(b.title, b.author, b.isbn, b.category, b.total_copies, b.total_copies).lastInsertRowid),
  // Keeps the number of copies currently on loan unchanged when the total changes.
  update: (id, b) => {
    const cur = Book.find(id);
    const available = b.total_copies - (cur.total_copies - cur.available_copies);
    db.prepare('UPDATE books SET title=?, author=?, isbn=?, category=?, total_copies=?, available_copies=? WHERE id=?')
      .run(b.title, b.author, b.isbn, b.category, b.total_copies, available, id);
    return Book.find(id);
  },
  activeLoans: (id) => db.prepare('SELECT COUNT(*) AS n FROM loans WHERE book_id = ? AND return_date IS NULL').get(id).n,
  remove: (id) => db.transaction(() => {
    db.prepare('DELETE FROM loans WHERE book_id = ?').run(id); // only returned loans remain at this point
    db.prepare('DELETE FROM books WHERE id = ?').run(id);
  })(),
};
module.exports = Book;
