import { db } from '@/db/database';

export async function exportToJSON() {
  const todos = await db.todos.toArray();
  const lists = await db.lists.toArray();
  const categories = await db.categories.toArray();
  const subtasks = await db.subtasks.toArray();

  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    todos,
    lists,
    categories,
    subtasks,
  };

  downloadFile(
    JSON.stringify(data, null, 2),
    `natodo-export-${Date.now()}.json`,
    'application/json'
  );
}

export async function exportToCSV() {
  const todos = await db.todos.toArray();

  const headers = [
    'ID', 'Title', 'Notes', 'Priority', 'Due Date', 'Completed',
    'Created At', 'Updated At', 'List ID', 'Category ID', 'Recurring Pattern'
  ];

  const rows = todos.map(todo => [
    todo.id,
    `"${(todo.title || '').replace(/"/g, '""')}"`,
    `"${(todo.notes || '').replace(/"/g, '""')}"`,
    todo.priority,
    todo.dueDate ? new Date(todo.dueDate).toISOString() : '',
    todo.completed,
    new Date(todo.createdAt).toISOString(),
    new Date(todo.updatedAt).toISOString(),
    todo.listId,
    todo.categoryId || '',
    todo.recurringPattern || '',
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

  downloadFile(csv, `natodo-todos-${Date.now()}.csv`, 'text/csv');
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
