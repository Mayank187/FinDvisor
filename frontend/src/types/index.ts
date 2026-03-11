// Accounts
export interface Account {
  id: number;
  name: string;
  type: string;
  institution?: string;
  opening_balance: number;
  current_balance: number;
  notes?: string;
  include_in_net_worth: boolean;
  created_at: string;
}
export interface AccountCreate {
  name: string;
  type: string;
  institution?: string;
  opening_balance?: number;
  notes?: string;
  include_in_net_worth?: boolean;
}

// Transactions
export interface Transaction {
  id: number;
  date: string;
  amount: number;
  type: string;
  category_id?: number;
  account_id: number;
  to_account_id?: number;
  description?: string;
  merchant?: string;
  payment_method?: string;
  tags?: string;
  is_recurring: boolean;
  notes?: string;
  created_at: string;
  category_name?: string;
  account_name?: string;
}
export interface TransactionCreate {
  date: string;
  amount: number;
  type: string;
  category_id?: number;
  account_id: number;
  to_account_id?: number;
  description?: string;
  merchant?: string;
  payment_method?: string;
  tags?: string;
  is_recurring?: boolean;
  notes?: string;
}
export interface TransactionFilters {
  category_id?: number;
  account_id?: number;
  type?: string;
  payment_method?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
  is_recurring?: boolean;
  page?: number;
  limit?: number;
}

// Categories
export interface Category {
  id: number;
  name: string;
  type: string;
  icon?: string;
  color?: string;
  parent_id?: number;
  is_system: boolean;
}

// Budgets
export interface Budget {
  id: number;
  category_id: number;
  month: string;
  amount: number;
  spent: number;
  rollover: boolean;
  alert_threshold: number;
  category_name?: string;
  remaining?: number;
  percent_used?: number;
}
export interface BudgetCreate {
  category_id: number;
  month: string;
  amount: number;
  rollover?: boolean;
  alert_threshold?: number;
}
export interface BudgetSummary {
  month: string;
  total_budget: number;
  total_spent: number;
  remaining: number;
  budgets: Budget[];
}

// Goals
export interface Goal {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date?: string;
  monthly_contribution: number;
  priority: string;
  status: string;
  notes?: string;
  percent_complete?: number;
  months_remaining?: number;
  on_track?: boolean;
}
export interface GoalCreate {
  name: string;
  target_amount: number;
  current_amount?: number;
  target_date?: string;
  monthly_contribution?: number;
  priority?: string;
  notes?: string;
}

// Subscriptions
export interface Subscription {
  id: number;
  name: string;
  amount: number;
  frequency: string;
  category_id?: number;
  account_id?: number;
  next_due_date?: string;
  autopay: boolean;
  active: boolean;
  notes?: string;
  yearly_cost?: number;
  category_name?: string;
}
export interface SubscriptionCreate {
  name: string;
  amount: number;
  frequency: string;
  category_id?: number;
  account_id?: number;
  next_due_date?: string;
  autopay?: boolean;
  notes?: string;
}

// Investments
export interface Investment {
  id: number;
  name: string;
  type: string;
  invested_amount: number;
  current_value: number;
  monthly_contribution: number;
  goal_id?: number;
  notes?: string;
  return_percent?: number;
  goal_name?: string;
}
export interface InvestmentCreate {
  name: string;
  type: string;
  invested_amount?: number;
  current_value?: number;
  monthly_contribution?: number;
  goal_id?: number;
  notes?: string;
}
export interface InvestmentSummary {
  total_invested: number;
  total_current_value: number;
  total_return_percent: number;
  allocation: { type: string; value: number; percent: number }[];
}

// Liabilities
export interface Liability {
  id: number;
  name: string;
  type: string;
  principal: number;
  interest_rate: number;
  tenure_months: number;
  emi: number;
  start_date?: string;
  due_date?: string;
  outstanding_balance: number;
  account_id?: number;
  notes?: string;
  total_interest?: number;
  remaining_months?: number;
}
export interface LiabilityCreate {
  name: string;
  type: string;
  principal: number;
  interest_rate: number;
  tenure_months: number;
  emi: number;
  start_date?: string;
  due_date?: string;
  outstanding_balance: number;
  account_id?: number;
  notes?: string;
}

// Dashboard
export interface DashboardData {
  total_balance: number;
  month_income: number;
  month_expenses: number;
  month_savings: number;
  savings_rate: number;
  budget_used: number;
  budget_total: number;
  top_categories: { name: string; amount: number; percent: number }[];
  upcoming_bills: Subscription[];
  goal_progress: Goal[];
  net_worth: number;
  monthly_burn: number;
  ai_summary?: string;
}

// Chat
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
export interface ChatResponse {
  reply: string;
  session_id: string;
  suggestions?: string[];
}
export interface ChatSession {
  id: string;
  title: string;
  created_at: string;
}

// Reports
export interface IncomeVsExpense {
  month: string;
  income: number;
  expense: number;
  savings: number;
}
export interface CategorySpending {
  name: string;
  amount: number;
  percent: number;
}
export interface FinancialHealthScore {
  score: number;
  sub_scores: Record<string, number>;
  interpretation: string;
  improvements: string[];
}

// Insights
export interface Insight {
  id: number;
  type: string;
  title: string;
  content: string;
  severity: string;
  is_read: boolean;
  created_at: string;
}

// Paginated
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
