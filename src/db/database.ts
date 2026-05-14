import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  const database = await SQLite.openDatabaseAsync('mastery.db');
  await database.execAsync(CREATE_TABLES);
  db = database;
  return database;
}

export async function executeQuery<T>(
  sql: string,
  params: any[] = []
): Promise<T[]> {
  const database = await getDatabase();
  const result = await database.getAllAsync<T>(sql, params);
  return result;
}

export async function executeRun(
  sql: string,
  params: any[] = []
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(sql, params);
}

export async function executeBulk(sql: string): Promise<void> {
  const database = await getDatabase();
  await database.execAsync(sql);
}
