import { Component, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-legend',
  template: ``,
  styles: []
})
export class LegendComponent implements AfterViewInit {

  ngAfterViewInit(): void {
    const legend = new L.Control({ position: 'bottomright' });
legend.onAdd = () => {
  const div = L.DomUtil.create('div', 'info legend leaflet-control');
  div.innerHTML = `
    <div style="background:#fff;padding:10px 14px;
                border-radius:8px;
                box-shadow:0 2px 6px rgba(0,0,0,0.2);
                font-size:13px;line-height:20px;">
      <div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#d62828;margin-right:8px;"></span> High Alert</div>
      <div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#f4c430;margin-right:8px;"></span> Warning</div>
      <div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#ff7f11;margin-right:8px;"></span> Moderate</div>
      <div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#2a9d8f;margin-right:8px;"></span> Safe</div>
    </div>
  `;
  return div;
};


    // ✅ Safely add legend only if map exists
    const map = (window as any).leafletMap;
    if (map) {
      legend.addTo(map);
    } else {
      console.error('Leaflet map not found! Make sure MapComponent is loaded before LegendComponent.');
    }
  }
}
