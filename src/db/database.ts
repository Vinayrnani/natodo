import Dexie, { type Table } from 'dexie';
import type { Todo, List, Category, Subtask } from './types';

export class TodoDatabase extends Dexie {
  todos!: Table<Todo>;
  lists!: Table<List>;
  categories!: Table<Category>;
  subtasks!: Table<Subtask>;

  constructor() {
    super('TodoDatabase');
    this.version(1).stores({
      todos: '++id, title, listId, categoryId, priority, dueDate, completed, createdAt, recurringPattern',
      lists: '++id, name, order',
      categories: '++id, name, color, order',
      subtasks: '++id, todoId, title, completed, order'
    });
  }
}

export const db = new TodoDatabase();
