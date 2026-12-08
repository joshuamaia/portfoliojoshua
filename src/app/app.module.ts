import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { TopoComponent } from './topo/topo.component';
import { RodapeComponent } from './rodape/rodape.component';
import { SharedModule } from './shared/shared.module';
import { MenuModule } from './menu/menu.module';
import { A11yPanelComponent } from './a11y/a11y-panel.component';
import { ReadingGuideComponent } from './a11y/reading-guide.component';

@NgModule({
  declarations: [AppComponent, TopoComponent, RodapeComponent],
  imports: [BrowserModule, AppRoutingModule, SharedModule, MenuModule, A11yPanelComponent, ReadingGuideComponent],
  exports: [SharedModule],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
