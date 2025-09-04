import { Component, OnInit, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import { RiverDataService } from '../services/river-data.service';
import { Subscription, interval } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { LegendComponent } from '../legend/legend.component';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone: true,
  imports: [CommonModule, LegendComponent]
})
export class MapComponent implements OnInit, OnDestroy {
  private map!: L.Map;
  private geojsonLayer?: L.GeoJSON;
  private pollSub?: Subscription;

private refreshHandler = (event?: Event) => this.loadData();
manualRefresh(): void {
  window.dispatchEvent(new Event('ffd-refresh'));
}
 


  // 🌊 Example dataset of flood-prone cities
  private floodCities: {
    name: string;
    coords: [number, number]; // force tuple type
    status: string;
    cause: string;
  }[] = [
    { name: 'Lahore', coords: [31.5204, 74.3587], status: 'High Alert', cause: 'Heavy Rainfall & River Overflow' },
    { name: 'Karachi', coords: [24.8607, 67.0011], status: 'Moderate', cause: 'Urban Flooding (Monsoon)' },
    { name: 'Multan', coords: [30.1575, 71.5249], status: 'Moderate', cause: 'Chenab River Overflow' },
    { name: 'Hyderabad', coords: [25.3960, 68.3578], status: 'Warning', cause: 'Indus River Rising' },
    { name: 'Sukkur', coords: [27.7139, 68.8354], status: 'High Alert', cause: 'Indus River Flood' },
    { name: 'Muzaffargarh', coords: [30.0703, 71.1933], status: 'High Alert', cause: 'Chenab & Indus Rivers' },
    { name: 'Rawalpindi', coords: [33.5651, 73.0169], status: 'Warning', cause: 'Nullah Lai Overflow' },
    { name: 'Peshawar', coords: [34.0151, 71.5249], status: 'Moderate', cause: 'Kabul River Flooding' },
    { name: 'Dera Ghazi Khan', coords: [30.0561, 70.6348], status: 'High Alert', cause: 'Hill Torrents & Indus River' },
    { name: 'Quetta', coords: [30.1798, 66.9750], status: 'Safe', cause: 'Low Flood Risk (Mountain Region)' },
    { name: 'Head Marala', coords: [32.6722, 74.4944], status: 'Warning', cause: 'Chenab River Rising' },
    { name: 'Head Khanki', coords: [32.3886, 73.9778], status: 'High Alert', cause: 'Chenab River Overflow' },
    { name: 'Head Qadirabad', coords: [32.3231, 73.6989], status: 'Moderate', cause: 'Chenab River Flood Risk' }
  ];

  constructor(private riverService: RiverDataService) {}

  ngOnInit(): void {
    this.initMap();
    this.loadData();

    // Poll every 3 minutes
    this.pollSub = interval(180000)
      .pipe(switchMap(() => this.riverService.getRiverData()))
      .subscribe({
        next: data => this.updateGeoJson(data),
        error: err => console.error(err)
      });

    window.addEventListener('ffd-refresh', this.refreshHandler);
  }

  ngOnDestroy(): void {
    if (this.pollSub) this.pollSub.unsubscribe();
    if (this.map) this.map.remove();
    window.removeEventListener('ffd-refresh', this.refreshHandler);
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [30.3753, 69.3451],
      zoom: 6
    });

    // ✅ Make map globally accessible so LegendComponent can attach
    (window as any).leafletMap = this.map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    // 🟢 Add city markers after map is ready
    this.addCityMarkers();
  }

  private loadData(): void {
    this.riverService.getRiverData().subscribe({
      next: data => {
        this.updateGeoJson(data);
        try {
          const layer = L.geoJSON(data as any);
          if (layer.getBounds().isValid()) this.map.fitBounds(layer.getBounds());
        } catch (e) {
          console.error('Error fitting bounds:', e);
        }
      },
      error: err => console.error(err)
    });
  }

  private styleFeature(feature: any): L.PathOptions {
    const status = (feature?.properties?.status || '').toLowerCase();
    if (status === 'flood' || status === 'danger') return { color: '#d62828', weight: 4 };
    if (status === 'alert' || status === 'warning') return { color: '#f4c430', weight: 3 };
    return { color: '#2a9d8f', weight: 2 };
  }

  private onEachFeature(feature: any, layer: L.Layer) {
    if ((feature as any)?.properties) {
      const props = (feature as any).properties;
      let html = '<div style="font-size:13px">';
      if (props.name) html += `<strong>${props.name}</strong><br/>`;
      if (props.status) html += `Status: ${props.status}<br/>`;
      if (props.last_updated) html += `Updated: ${props.last_updated}<br/>`;
      html += '</div>';
      (layer as L.Layer).bindPopup?.(html);
    }
  }

  private updateGeoJson(data: any): void {
    if (!data || !this.map) return;

    if (this.geojsonLayer) {
      this.geojsonLayer.clearLayers();
      this.geojsonLayer.addData(data as any);
    } else {
      this.geojsonLayer = L.geoJSON(data as any, {
        style: f => this.styleFeature(f),
        onEachFeature: (f, l) => this.onEachFeature(f, l)
      }).addTo(this.map);
    }
  }

  // 🟢 Add city markers with flood status
  private addCityMarkers(): void {
    if (!this.map) return;

    this.floodCities.forEach(city => {
      const color =
        city.status === 'High Alert' ? 'red' :
        city.status === 'Moderate' ? 'orange' : 'green';

      const marker = L.circleMarker(city.coords, {
        radius: 10,
        color: color,
        fillColor: color,
        fillOpacity: 0.7
      }).addTo(this.map);

      marker.bindPopup(`
        <div style="font-size:13px">
          <strong>${city.name}</strong><br/>
          Status: ${city.status}<br/>
          Cause: ${city.cause}
        </div>
      `);
    });
  }
}
