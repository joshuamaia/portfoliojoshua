import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HomeRoutingModule } from './home-routing.module';
import { HomepageComponent } from './homepage/homepage.component';
import { SharedModule } from '../shared/shared.module';
import { ProjectCardComponent } from '../projetos/project-card.component';

@NgModule({
  declarations: [HomepageComponent],
  imports: [CommonModule, HomeRoutingModule, SharedModule, ProjectCardComponent],
})
export class HomeModule {}
