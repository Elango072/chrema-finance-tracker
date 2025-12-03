/*
# Create Transactions Table for Personal Finance Tracker

## 1. Plain English Explanation
This migration creates a single table to store all financial transactions (both income and expenses).
Each transaction has a type (income or expense), category, amount, date, and optional description.
The table is designed to be public and accessible to all users without authentication requirements.

## 2. Table List & Column Descriptions

### `transactions` table
- `id` (uuid, primary key): Unique identifier for each transaction
- `type` (transaction_type enum): Either 'income' or 'expense'
- `category` (text): Category of the transaction (e.g., 'Salary', 'Food & Dining', 'Transportation')
- `amount` (numeric): Transaction amount (positive number)
- `date` (date): Date of the transaction
- `description` (text, optional): Additional notes about the transaction
- `created_at` (timestamptz): Timestamp when the record was created

## 3. Security Changes
- No RLS (Row Level Security) enabled - this is a public application
- All users can read, create, update, and delete transactions
- No authentication required

## 4. Notes
- Using ENUM type for transaction type to ensure data integrity
- Amount is stored as numeric for precise financial calculations
- Transactions are ordered by date (most recent first) by default
*/

CREATE TYPE transaction_type AS ENUM ('income', 'expense');

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type transaction_type NOT NULL,
  category text NOT NULL,
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  date date NOT NULL DEFAULT CURRENT_DATE,
  description text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category ON transactions(category);