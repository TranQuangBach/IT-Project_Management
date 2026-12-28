// Ngân sách cưới — API /api/budget
import { USE_MOCK, del, get, post, put } from './http';
import { mockBudget as mock } from './mock/store';
import type { BudgetCategory, Expense } from '../types';

export const budgetService = {
  categories: () => (USE_MOCK ? mock.listBudgetCategories() : get<BudgetCategory[]>('/budget/categories')),
  createCategory: (name: string, planned = 0) =>
    (USE_MOCK ? mock.createBudgetCategory(name, planned) : post<BudgetCategory>('/budget/categories', { name, planned })),
  updateCategory: (id: number, c: Partial<Omit<BudgetCategory, 'id'>>) =>
    (USE_MOCK ? mock.updateBudgetCategory(id, c) : put<BudgetCategory>(`/budget/categories/${id}`, c)),
  removeCategory: (id: number) => (USE_MOCK ? mock.deleteBudgetCategory(id) : del<void>(`/budget/categories/${id}`)),
  expenses: () => (USE_MOCK ? mock.listExpenses() : get<Expense[]>('/budget/expenses')),
  createExpense: (e: Omit<Expense, 'id'>) => (USE_MOCK ? mock.createExpense(e) : post<Expense>('/budget/expenses', e)),
  updateExpense: (id: number, e: Partial<Expense>) => (USE_MOCK ? mock.updateExpense(id, e) : put<Expense>(`/budget/expenses/${id}`, e)),
  removeExpense: (id: number) => (USE_MOCK ? mock.deleteExpense(id) : del<void>(`/budget/expenses/${id}`)),
};
