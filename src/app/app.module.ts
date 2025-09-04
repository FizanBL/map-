import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

import { AppComponent } from './app.component';
import { MapComponent } from './map/map.component';
import { LegendComponent } from './legend/legend.component';

@NgModule({
imports: [
    BrowserModule,
    AppComponent,    
    MapComponent,     
    LegendComponent   
  ],
})
export class AppModule {}
