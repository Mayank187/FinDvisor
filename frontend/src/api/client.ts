import type {
  Account, AccountCreate,
  Transaction, TransactionCreate, TransactionFilters,
  Category,
  Budget, BudgetCreate, BudgetSummary,
  Goal, GoalCreate,
  Subscription, SubscriptionCreate,
  Investment, InvestmentCreate, InvestmentSummary,
  Liability, LiabilityCreate,
  DashboardData,
  ChatResponse, ChatSession, ChatMessage,
  IncomeVsExpense, CategorySpending, FinancialHealthScore,
  Insight,
  PaginatedResponse,
} from '@/types';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new ApiError(res.status, body || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

function buildQuery(params: Record<string, unknown>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') sp.append(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export const accountsApi = {
  list: () => request<Account[]>('/api/accounts'),
  create: (data: AccountCreate) => request<Account>('/api/accounts', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<AccountCreate>) => request<Account>(`/api/accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/api/accounts/${id}`, { method: 'DELETE' }),
};

export const transactionsApi = {
  list: (filters?: TransactionFilters) => request<PaginatedResponse<Transaction>>(`/api/transactions${buildQuery(filters || {})}`),
  create: (data: TransactionCreate) => request<Transaction>('/api/transactions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<TransactionCreate>) => request<Transaction>(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/api/transactions/${id}`, { method: 'DELETE' }),
};

export const categoriesApi = {
  list: (type?: string) => request<Category[]>(`/api/categories${type ? `?type=${type}` : ''}`),
};

export const budgetsApi = {
  list: (month?: string) => request<Budget[]>(`/api/budgets${month ? `?month=${month}` : ''}`),
  create: (data: BudgetCreate) => request<Budget>('/api/budgets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<BudgetCreate>) => request<Budget>(`/api/budgets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/api/budgets/${id}`, { method: 'DELETE' }),
  summary: (month?: string) => request<BudgetSummary>(`/api/budgets/summary${month ? `?month=${month}` : ''}`),
};

export const goalsApi = {
  list: () => request<Goal[]>('/api/goals'),
  create: (data: GoalCreate) => request<Goal>('/api/goals', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<GoalCreate>) => request<Goal>(`/api/goals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/api/goals/${id}`, { method: 'DELETE' }),
};

export const subscriptionsApi = {
  list: () => request<Subscription[]>('/api/subscriptions'),
  create: (data: SubscriptionCreate) => request<Subscription>('/api/subscriptions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<SubscriptionCreate>) => request<Subscription>(`/api/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/api/subscriptions/${id}`, { method: 'DELETE' }),
};

export const investmentsApi = {
  list: () => request<Investment[]>('/api/investments'),
  create: (data: InvestmentCreate) => request<Investment>('/api/investments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<InvestmentCreate>) => request<Investment>(`/api/investments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/api/investments/${id}`, { method: 'DELETE' }),
  summary: () => request<InvestmentSummary>('/api/investments/summary'),
};

export const liabilitiesApi = {
  list: () => request<Liability[]>('/api/liabilities'),
  create: (data: LiabilityCreate) => request<Liability>('/api/liabilities', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<LiabilityCreate>) => request<Liability>(`/api/liabilities/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/api/liabilities/${id}`, { method: 'DELETE' }),
};

export const dashboardApi = {
  get: (month?: string) => request<DashboardData>(`/api/dashboard${month ? `?month=${month}` : ''}`),
};

export const reportsApi = {
  spending: (period?: string) => request<CategorySpending[]>(`/api/reports/spending${period ? `?period=${period}` : ''}`),
  incomeVsExpense: (months?: number) => request<IncomeVsExpense[]>(`/api/reports/income-vs-expense${months ? `?months=${months}` : ''}`),
  categoryTrends: (months?: number) => request<Record<string, unknown>[]>(`/api/reports/category-trends${months ? `?months=${months}` : ''}`),
  savingsRate: (months?: number) => request<{ month: string; rate: number }[]>(`/api/reports/savings-rate${months ? `?months=${months}` : ''}`),
};

export const advisorApi = {
  chat: (message: string, session_id?: string) =>
    request<ChatResponse>('/api/advisor/chat', {
      method: 'POST',
      body: JSON.stringify({ message, session_id }),
    }),
  sessions: () => request<ChatSession[]>('/api/advisor/sessions'),
  sessionHistory: (id: string) => request<ChatMessage[]>(`/api/advisor/sessions/${id}`),
};

export const insightsApi = {
  list: () => request<Insight[]>('/api/insights'),
  generate: () => request<Insight[]>('/api/insights/generate', { method: 'POST' }),
  markRead: (id: number) => request<void>(`/api/insights/${id}/read`, { method: 'PUT' }),
};

export const healthApi = {
  check: () => request<{ status: string; ollama: boolean }>('/api/health'),
  financialScore: () => request<FinancialHealthScore>('/api/health/financial-score'),
};
