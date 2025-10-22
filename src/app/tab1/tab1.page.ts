import { Component, OnInit } from '@angular/core';
import { DatabaseService, Task } from '../services/database.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { Platform, AlertController, ToastController, ModalController } from '@ionic/angular'; 
import { EditTaskModalPage } from '../pages/edit-task-modal/edit-task-modal.page'; 

@Component({
 selector: 'app-tab1',
 templateUrl: 'tab1.page.html',
 styleUrls: ['tab1.page.scss']
})
export class Tab1Page implements OnInit {

  // Usamos el BehaviorSubject como la fuente de datos
 tasks = new BehaviorSubject<Task[]>([]);
 tasks$: Observable<Task[]> = this.tasks.asObservable(); // Exponemos como Observable

 categories = ['trabajo', 'estudios', 'hogar', 'personal', 'otros'];
 priorities: ('baja' | 'media' | 'alta')[] = ['baja', 'media', 'alta'];

 selectedCategoryFilter: string = 'all';
 selectedPriorityFilter: 'all' | 'baja' | 'media' | 'alta' = 'all';

 constructor(
  private dbService: DatabaseService,
  private platform: Platform,
  private alertController: AlertController, 
  private toastController: ToastController,
  private modalCtrl: ModalController
 ) {}

 ngOnInit() {
  this.dbService.getDatabaseState().subscribe(rdy => {
      if (rdy) {
        this.loadTasks();
      }
    });

    // Recarga las tareas si la app vuelve de segundo plano
    this.platform.resume.subscribe(() => {
      this.loadTasks();
    });
  }

  // === OPERACIÓN DE LECTURA (R) y Recarga ===
  async loadTasks(event?: any) {
    try {
      const data = await this.dbService.getTasks(
        this.selectedCategoryFilter, 
        this.selectedPriorityFilter
      );
      this.tasks.next(data); // Actualiza el BehaviorSubject

      // Detiene la animación de 'Pull to Refresh'
      if (event) {
        event.target.complete();
      }
    } catch (error) {
      console.error('Error al cargar las tareas:', error);
      if (event) { event.target.complete(); }
    }
  }

  doRefresh(event: any) {
    this.loadTasks(event);
  }

  filterTasks() {
    this.loadTasks();
  }
  
  // === TOGGLE DE ESTADO (Completar/Pendiente) ===
  async toggleTaskStatus(task: Task) { 
    task.is_completed = (task.is_completed === 1) ? 0 : 1; 

    try {
      await this.dbService.updateTask(task);
      this.presentToast(`Tarea "${task.title}" marcada como ${task.is_completed === 1 ? '¡Completada!' : 'pendiente'}.`, 'success');
      // No es necesario loadTasks() aquí si el servicio DB emite un cambio. 
      // Pero si no lo hace reactivamente, mantenemos loadTasks() para forzar la actualización:
      this.loadTasks();
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      this.presentToast('Error al actualizar el estado.', 'danger');
      // Revertir el estado si la DB falla
      task.is_completed = (task.is_completed === 1) ? 0 : 1;
    }
  }

  // === ELIMINAR TAREA (D) ===
  async deleteTask(task: Task) {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Estás seguro de que deseas eliminar la tarea: <strong>${task.title}</strong>?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: async () => {
            try {
              if (task.id) {
                await this.dbService.deleteTask(task.id);
                this.presentToast(`Tarea "${task.title}" eliminada.`, 'warning');
                this.loadTasks(); // Recarga
              }
            } catch (error) {
              console.error('Error al eliminar tarea:', error);
              this.presentToast('Error al eliminar la tarea.', 'danger');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  // === EDITAR TAREA (U) - MODAL COMPLETO ===
  async editTask(task: Task) {
    const modal = await this.modalCtrl.create({
      component: EditTaskModalPage,
      componentProps: {
        task: task 
      }
    });
    await modal.present();

    // Cuando el modal se cierra, verifica si se guardaron cambios
    const { role } = await modal.onWillDismiss();

    if (role === 'confirm') {
      this.loadTasks(); // Recarga la lista para mostrar la tarea actualizada
    }
  }

  // === FUNCIONES DE UTILIDAD ===

  // Asigna colores a la prioridad para las insignias (badges) en el HTML
  getPriorityColor(priority: 'baja' | 'media' | 'alta'): string {
    switch (priority) {
      case 'alta':
        return 'danger'; 
      case 'media':
        return 'warning'; 
      case 'baja':
        return 'success'; 
      default:
        return 'medium';
    }
  }

  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      color: color
    });
    toast.present();
  }
}