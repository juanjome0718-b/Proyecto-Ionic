import { Component } from '@angular/core';
import { Platform } from '@ionic/angular';
import { DatabaseService } from './services/database.service'; // Asegúrate de importar

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  constructor(
    private platform: Platform,
    private dbService: DatabaseService // Inyecta el servicio
  ) {
    this.initializeApp();
  }

  initializeApp() {
    this.platform.ready().then(() => {
      // Llama a la inicialización de la base de datos
      this.dbService.initDatabase();
      
      // Aquí podrías agregar más código de inicialización
      console.log('Aplicación y Base de Datos inicializadas.');
    });
  }
}
