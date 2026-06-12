import { addDays, addWeeks, addMonths, addYears, isWeekend, getDaysInMonth } from 'date-fns';
import type { Todo } from '@/db/types';
import { db } from '@/db/database';

export type RecurringPattern = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'weekdays' | 'custom';

export function calculateNextDueDate(currentDueDate: Date, pattern: RecurringPattern, interval: number = 1): Date {
  const date = new Date(currentDueDate);

  switch (pattern) {
    case 'daily':
      return addDays(date, interval);

    case 'weekly':
      return addWeeks(date, interval);

    case 'monthly': {
      const next = addMonths(date, interval);
      // Handle month-end: if original was last day, keep it last day
      const daysInMonth = getDaysInMonth(next);
      if (date.getDate() > daysInMonth) {
        next.setDate(daysInMonth);
      }
      return next;
    }

    case 'yearly':
      return addYears(date, interval);

    case 'weekdays': {
      let nextDate = addDays(date, 1);
      while (isWeekend(nextDate)) {
        nextDate = addDays(nextDate, 1);
      }
      return nextDate;
    }

    case 'custom':
      return addDays(date, interval);

    default:
      return addDays(date, 1);
  }
}

export async function handleRecurringTodoCompletion(todo: Todo): Promise<void> {
  if (!todo.recurringPattern || !todo.dueDate) return;

  const nextDueDate = calculateNextDueDate(
    todo.dueDate,
    todo.recurringPattern,
    todo.recurringInterval ?? 1,
  );

  // Create next occurrence
  await db.todos.add({
    title: todo.title,
    notes: todo.notes,
    listId: todo.listId,
    categoryId: todo.categoryId,
    priority: todo.priority,
    dueDate: nextDueDate,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    recurringPattern: todo.recurringPattern,
    recurringInterval: todo.recurringInterval,
    order: todo.order,
  });
}
