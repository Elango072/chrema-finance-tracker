/*
# Add Goals, Rewards, and Bills Tables

## 1. New Tables

### goals
- `id` (uuid, primary key)
- `title` (text, not null) - Goal name
- `target_amount` (decimal, not null) - Target amount to achieve
- `current_amount` (decimal, default 0) - Current progress
- `deadline` (date) - Target completion date
- `category` (text) - Goal category (savings, debt_reduction, etc.)
- `status` (text, default 'active') - active, completed, failed
- `created_at` (timestamptz)
- `completed_at` (timestamptz)

### rewards
- `id` (uuid, primary key)
- `goal_id` (uuid, references goals) - Associated goal
- `title` (text, not null) - Reward name
- `description` (text) - Reward description
- `icon` (text) - Emoji or icon identifier
- `earned_at` (timestamptz, default now())

### bills
- `id` (uuid, primary key)
- `name` (text, not null) - Bill name
- `amount` (decimal, not null) - Bill amount
- `due_date` (date, not null) - Next due date
- `category` (text, not null) - Bill category
- `recurring` (boolean, default false) - Is it recurring
- `frequency` (text) - monthly, quarterly, yearly
- `reminder_days` (integer, default 3) - Days before to remind
- `is_paid` (boolean, default false) - Payment status
- `notes` (text) - Additional notes
- `created_at` (timestamptz)

## 2. Security
- No RLS enabled (public access for simplicity)
- All users can manage their own data

## 3. Indexes
- Index on goals status for filtering
- Index on bills due_date for reminder queries
- Index on bills is_paid for filtering
*/

-- Goals table
CREATE TABLE IF NOT EXISTS goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  target_amount DECIMAL(10,2) NOT NULL,
  current_amount DECIMAL(10,2) DEFAULT 0,
  deadline DATE,
  category TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed')),
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_goals_deadline ON goals(deadline);

-- Rewards table
CREATE TABLE IF NOT EXISTS rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID REFERENCES goals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '🏆',
  earned_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_rewards_goal_id ON rewards(goal_id);
CREATE INDEX idx_rewards_earned_at ON rewards(earned_at DESC);

-- Bills table
CREATE TABLE IF NOT EXISTS bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE NOT NULL,
  category TEXT NOT NULL,
  recurring BOOLEAN DEFAULT false,
  frequency TEXT CHECK (frequency IN ('monthly', 'quarterly', 'yearly', 'one-time')),
  reminder_days INTEGER DEFAULT 3,
  is_paid BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_bills_due_date ON bills(due_date);
CREATE INDEX idx_bills_is_paid ON bills(is_paid);
CREATE INDEX idx_bills_category ON bills(category);