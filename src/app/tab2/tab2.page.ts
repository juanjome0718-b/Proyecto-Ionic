import { Component, OnInit } from '@angular/core';
import { Task } from '../models/task.model';
import { DatabaseService } from '../services/database.service';
import { ToastController } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss']
})
export class Tab2Page implements OnInit {

  newTask: Task = this.createEmptyTask();

  // 1. MEJORA: Capitalizar todas las categorías (trabajo -> Trabajo)
  readonly categories: Task['category'][] = ['Trabajo', 'Estudios', 'Hogar', 'Personal', 'Otros'];
  readonly priorities: Task['priority'][] = ['baja', 'media', 'alta'];

  constructor(
    private readonly dbService: DatabaseService,
    private readonly toastController: ToastController
  ) {}

  ngOnInit(): void {
    this.dbService.getDatabaseState().subscribe(rdy => {
      if (rdy) console.log('✅ Base de datos lista en Tab2Page');
    });
  }

  /** Crea una nueva tarea vacía, inicializando los valores por defecto */
  private createEmptyTask(): Task {
    return {
      title: '',
      description: '',
      category: 'Hogar', // 2. MEJORA: 'Hogar' con H mayúscula para consistencia
      priority: 'media',
      is_completed: 0,
      image_url: '' // Inicializado como string vacío para el ngModel
    };
  }

  /** Selecciona una imagen con la cámara o galería (Capacitor) */
  async selectImage(): Promise<void> {
    try {
      const image: Photo = await Camera.getPhoto({
        quality: 85,
        resultType: CameraResultType.Uri,
        source: CameraSource.Prompt // Muestra el diálogo para elegir Galería/Cámara
      });

      if (!image.webPath) throw new Error('No se obtuvo ruta de imagen.');

      // Asignamos la ruta web para la previsualización en el navegador/app
      this.newTask.image_url = image.webPath; 
      this.presentToast('Imagen seleccionada correctamente.', 'light');
    } catch (error) {
      console.error('⚠️ Error al seleccionar imagen:', error);
      this.presentToast('No se pudo acceder a la cámara o galería.', 'danger');
    }
  }

  /** Guarda la tarea actual en la base de datos */
  async saveTask(): Promise<void> {
    const { title } = this.newTask;

    if (!title.trim()) {
      this.presentToast('El título es obligatorio.', 'danger');
      return;
    }

    try {
      await this.dbService.addTask(this.newTask);
      this.presentToast('Tarea guardada con éxito.', 'success');
      // Reinicia el formulario
      this.newTask = this.createEmptyTask();
    } catch (error) {
      console.error('⚠️ Error al guardar tarea:', error);
      this.presentToast('Error al guardar la tarea. Revisa la consola.', 'danger');
    }
  }

  /** Muestra un toast con el mensaje y color indicados */
  private async presentToast(message: string, color: 'success' | 'danger' | 'light' | 'warning'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color
    });
    toast.present();
  }
}
