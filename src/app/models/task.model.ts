// src/app/models/task.model.ts
export interface Task {
  id?: number;
  title: string;
  description: string;
  category: string;
  priority: 'baja' | 'media' | 'alta';
  is_completed: number;
  image_url?: string;
}
export interface Task {
  id?: number; // opcional, para cuando guardes en BD
  title: string; // título de la tarea
  description: string; // descripción o detalles
  category: string; // categoría (hogar, trabajo, etc.)
  priority: 'baja' | 'media' | 'alta'; // nivel de prioridad
  is_completed: number; // 0 = pendiente, 1 = completada
  image_url?: string; // opcional, si tiene imagen
}