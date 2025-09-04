import { Component } from '@angular/core';
import { MapComponent } from './map/map.component';

@Component({
  selector: 'app-root',
  imports: [MapComponent],
  template: `
    <div class="app-shell">
      <header class="app-header">
        <h1>FFD-style River State Map</h1>
        <button class="refresh-btn" (click)="onRefresh()">Refresh</button>
      </header>
      <main class="app-main">
        <app-map></app-map>
      </main>
    </div>
  `,
  styles: [
    `:host{display:block;height:100vh}
    .app-header{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#0b5;color:#fff}
    .refresh-btn{padding:6px 10px;border-radius:6px;border:none;background:#fff;color:#000;cursor:pointer}
    .app-main{height:calc(100vh - 56px)}`
  ]
})
export class AppComponent {
  onRefresh() {
    window.dispatchEvent(new CustomEvent('ffd-refresh'));
  }
}
