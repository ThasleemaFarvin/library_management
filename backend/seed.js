// DEVELOPMENT ONLY: adds sample data. Run manually with `npm run seed`.
const db = require('./config/database');
const Book = require('./models/Book');
const Member = require('./models/Member');
const Loan = require('./models/Loan');
const { today, addDays } = require('./middleware/validate');

const books = [
  ['Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 3],
  ['The Alchemist', 'Paulo Coelho', '9780061122415', 'Fiction', 2],
  ['Sapiens', 'Yuval Noah Harari', '9780062316097', 'History', 2],
  ['Atomic Habits', 'James Clear', '9780735211292', 'Self-help', 4],
].map(([title, author, isbn, category, total_copies]) => Book.create({ title, author, isbn, category, total_copies }));
const members = [['Asha Rao', 'asha@example.com', '9876543210'], ['Ravi Kumar', 'ravi@example.com', '9123456780']]
  .map(([name, email, phone]) => Member.create({ name, email, phone, joined_date: today() }));
Loan.issue(books[0].id, members[0].id, addDays(10));
Loan.issue(books[1].id, members[1].id, addDays(14));
console.log('Seeded 4 books, 2 members, 2 loans.');
db.close();
