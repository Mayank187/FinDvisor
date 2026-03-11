import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  accountsApi, transactionsApi, categoriesApi, budgetsApi, goalsApi,
  subscriptionsApi, investmentsApi, liabilitiesApi, dashboardApi,
  reportsApi, insightsApi, healthApi,
} from '@/api/client';
import type {
  AccountCreate, TransactionCreate, TransactionFilters,
  BudgetCreate, GoalCreate, SubscriptionCreate,
  InvestmentCreate, LiabilityCreate,
} from '@/types';

// Dashboard
export function useDashboard(month?: string) {
  return useQuery({ queryKey: ['dashboard', month], queryFn: () => dashboardApi.get(month) });
}

// Accounts
export function useAccounts() {
  return useQuery({ queryKey: ['accounts'], queryFn: accountsApi.list });
}
export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: AccountCreate) => accountsApi.create(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['accounts'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}
export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<AccountCreate> }) => accountsApi.update(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['accounts'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}
export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => accountsApi.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['accounts'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}

// Transactions
export function useTransactions(filters?: TransactionFilters) {
  return useQuery({ queryKey: ['transactions', filters], queryFn: () => transactionsApi.list(filters) });
}
export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: TransactionCreate) => transactionsApi.create(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['transactions'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); qc.invalidateQueries({ queryKey: ['budgets'] }); } });
}
export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<TransactionCreate> }) => transactionsApi.update(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['transactions'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); qc.invalidateQueries({ queryKey: ['budgets'] }); } });
}
export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => transactionsApi.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['transactions'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); qc.invalidateQueries({ queryKey: ['budgets'] }); } });
}

// Categories
export function useCategories(type?: string) {
  return useQuery({ queryKey: ['categories', type], queryFn: () => categoriesApi.list(type) });
}

// Budgets
export function useBudgets(month?: string) {
  return useQuery({ queryKey: ['budgets', month], queryFn: () => budgetsApi.list(month) });
}
export function useBudgetSummary(month?: string) {
  return useQuery({ queryKey: ['budgets', 'summary', month], queryFn: () => budgetsApi.summary(month) });
}
export function useCreateBudget() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: BudgetCreate) => budgetsApi.create(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['budgets'] }); } });
}
export function useUpdateBudget() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<BudgetCreate> }) => budgetsApi.update(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['budgets'] }); } });
}
export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => budgetsApi.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['budgets'] }); } });
}

// Goals
export function useGoals() {
  return useQuery({ queryKey: ['goals'], queryFn: goalsApi.list });
}
export function useCreateGoal() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: GoalCreate) => goalsApi.create(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}
export function useUpdateGoal() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<GoalCreate> }) => goalsApi.update(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}
export function useDeleteGoal() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => goalsApi.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}

// Subscriptions
export function useSubscriptions() {
  return useQuery({ queryKey: ['subscriptions'], queryFn: subscriptionsApi.list });
}
export function useCreateSubscription() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: SubscriptionCreate) => subscriptionsApi.create(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['subscriptions'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}
export function useUpdateSubscription() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<SubscriptionCreate> }) => subscriptionsApi.update(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['subscriptions'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}
export function useDeleteSubscription() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => subscriptionsApi.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['subscriptions'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } });
}

// Investments
export function useInvestments() {
  return useQuery({ queryKey: ['investments'], queryFn: investmentsApi.list });
}
export function useInvestmentSummary() {
  return useQuery({ queryKey: ['investments', 'summary'], queryFn: investmentsApi.summary });
}
export function useCreateInvestment() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: InvestmentCreate) => investmentsApi.create(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['investments'] }); } });
}
export function useUpdateInvestment() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<InvestmentCreate> }) => investmentsApi.update(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['investments'] }); } });
}
export function useDeleteInvestment() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => investmentsApi.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['investments'] }); } });
}

// Liabilities
export function useLiabilities() {
  return useQuery({ queryKey: ['liabilities'], queryFn: liabilitiesApi.list });
}
export function useCreateLiability() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: LiabilityCreate) => liabilitiesApi.create(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['liabilities'] }); } });
}
export function useUpdateLiability() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<LiabilityCreate> }) => liabilitiesApi.update(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['liabilities'] }); } });
}
export function useDeleteLiability() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => liabilitiesApi.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['liabilities'] }); } });
}

// Insights
export function useInsights() {
  return useQuery({ queryKey: ['insights'], queryFn: insightsApi.list });
}
export function useGenerateInsights() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: () => insightsApi.generate(), onSuccess: () => { qc.invalidateQueries({ queryKey: ['insights'] }); } });
}
export function useMarkInsightRead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => insightsApi.markRead(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['insights'] }); } });
}

// Health
export function useFinancialScore() {
  return useQuery({ queryKey: ['financial-score'], queryFn: healthApi.financialScore });
}

// Reports
export function useIncomeVsExpense(months?: number) {
  return useQuery({ queryKey: ['reports', 'income-vs-expense', months], queryFn: () => reportsApi.incomeVsExpense(months) });
}
export function useCategoryTrends(months?: number) {
  return useQuery({ queryKey: ['reports', 'category-trends', months], queryFn: () => reportsApi.categoryTrends(months) });
}
export function useSpendingReport(period?: string) {
  return useQuery({ queryKey: ['reports', 'spending', period], queryFn: () => reportsApi.spending(period) });
}
export function useSavingsRate(months?: number) {
  return useQuery({ queryKey: ['reports', 'savings-rate', months], queryFn: () => reportsApi.savingsRate(months) });
}
