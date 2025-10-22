import { IonicModule } from '@ionic/angular';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Tab1Page } from './tab1.page';
import { ExploreContainerComponentModule } from '../explore-container/explore-container.module';

import { Tab1PageRoutingModule } from './tab1-routing.module';

// 1. IMPORTAR el nuevo componente modal
import { EditTaskModalPage } from '../pages/edit-task-modal/edit-task-modal.page';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule, // ✅ Se usa directamente aquí
    ExploreContainerComponentModule,
    Tab1PageRoutingModule
  ],
  // 2. DECLARAR el componente modal junto con Tab1Page
  declarations: [
    Tab1Page,
    EditTaskModalPage // ✅ Añadido correctamente
  ]
})
export class Tab1PageModule {}
