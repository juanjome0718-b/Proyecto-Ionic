import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Platform } from '@ionic/angular';
import { BehaviorSubject, Observable } from 'rxjs';

// ===============================================
// 1. INTERFAZ ACTUALIZADA (AÑADIMOS image_url)
// ===============================================
export interface Task {
  id?: number;
  title: string;
  description?: string | null;
  category?: string | null;
  priority: string;
  is_completed?: number;
  created_at?: string;
  image_url?: string | null; // <-- NUEVO CAMPO PARA ALMACENAR LA URI/RUTA DE LA IMAGEN
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private sqlite: SQLiteConnection = new SQLiteConnection(CapacitorSQLite);
  private db!: SQLiteDBConnection;
  private isDbReady: BehaviorSubject<boolean> = new BehaviorSubject(false);

  constructor(private platform: Platform) {
    this.platform.ready().then(() => {
      this.initDatabase();
    });
  }

  // === ESTADO DE LA BASE DE DATOS ===
  getDatabaseState(): Observable<boolean> {
    return this.isDbReady.asObservable();
  }

  async initDatabase() {
    try {
      this.db = await this.sqlite.createConnection('todo_app_db', false, 'no-encryption', 1, false);
      await this.db.open();

      // ===============================================
      // 2. ACTUALIZACIÓN: AÑADIR image_url a la tabla
      // ===============================================
      const createTableSQL = `
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          category TEXT,
          priority TEXT NOT NULL,
          is_completed INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          image_url TEXT  -- <-- NUEVA COLUMNA DE IMAGEN
        );
      `;

      await this.db.execute(createTableSQL);
      console.log('Tabla tasks creada o ya existente.');
      this.isDbReady.next(true);
    } catch (error) {
      console.error('Error al inicializar la base de datos:', error);
    }
  }

  // ------------------------------------------------------------------
  // === OPERACIONES CRUD ===
  // ------------------------------------------------------------------

  // === 1. LECTURA (R) - CON FILTROS ===
  // (Esta función no necesita cambios)
  async getTasks(categoryFilter?: string, priorityFilter?: string): Promise<Task[]> {
    let sql = 'SELECT * FROM tasks ';
    const values: any[] = [];
    const whereClauses: string[] = [];

    if (categoryFilter && categoryFilter !== 'all') {
      whereClauses.push('category = ?');
      values.push(categoryFilter);
    }

    if (priorityFilter && priorityFilter !== 'all') {
      whereClauses.push('priority = ?');
      values.push(priorityFilter);
    }

    if (whereClauses.length > 0) {
      sql += 'WHERE ' + whereClauses.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC';
    
    const result = await this.db.query(sql, values);
    
    // Aseguramos que el tipo de retorno sea Task[]
    return (result.values as Task[]) || []; 
  }

  // ===============================================
  // 3. CREACIÓN (C): AÑADIR image_url
  // ===============================================
  async addTask(task: Task): Promise<any> {
    const sql = `
      INSERT INTO tasks (title, description, category, priority, is_completed, image_url) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const values = [
      task.title,
      task.description || null,
      task.category || null,
      task.priority,
      task.is_completed || 0,
      task.image_url || null // <-- AÑADIDO image_url
    ];

    return this.db.run(sql, values);
  }

  // ===============================================
  // 4. ACTUALIZACIÓN (U): AÑADIR image_url
  // ===============================================
  async updateTask(task: Task): Promise<any> {
    const sql = `
      UPDATE tasks 
      SET title = ?, description = ?, category = ?, priority = ?, is_completed = ?, image_url = ?
      WHERE id = ?
    `;
    const values = [
      task.title,
      task.description || null,
      task.category || null,
      task.priority,
      task.is_completed || 0,
      task.image_url || null, // <-- AÑADIDO image_url
      task.id 
    ];

    return this.db.run(sql, values);
  }

  // === 5. ELIMINACIÓN (D) ===
  // (Esta función no necesita cambios)
  async deleteTask(id: number): Promise<any> {
    const sql = `DELETE FROM tasks WHERE id = ?`;
    const values = [id];
    
    return this.db.run(sql, values);
  }
}