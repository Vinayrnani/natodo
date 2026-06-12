export interface Todo {
  id?: number;
  title: string;
  notes?: string;
  listId: number;
  categoryId?: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: Date;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  recurringPattern?: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'weekdays' | 'custom';
  recurringInterval?: number;
  reminderAt?: Date;
  order: number;
}

export interface List {
  id?: number;
  name: string;
  order: number;
}

export interface Category {
  id?: number;
  name: string;
  color: string;
  order: number;
}

export interface Subtask {
  id?: number;
  todoId: number;
  title: string;
  completed: boolean;
  order: number;
}
