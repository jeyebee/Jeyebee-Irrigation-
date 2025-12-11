import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

interface Plant {
  id: number;
  name: string;
  soilMoisture: number;
  soilPH: number;
  lastWatered: number;
}

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
})
export class Tab2Page implements OnInit {
  plants: Plant[] = [
    {
      id: 1,
      name: "Tomatoes",
      soilMoisture: 45,
      soilPH: 6.2,
      lastWatered: Date.now() - 120000 // 2 minutes ago
    },
    {
      id: 2,
      name: "Carrots",
      soilMoisture: 38,
      soilPH: 6.8,
      lastWatered: Date.now() - 180000 // 3 minutes ago
    },
    {
      id: 3,
      name: "Lettuce",
      soilMoisture: 52,
      soilPH: 6.1,
      lastWatered: Date.now() - 240000 // 4 minutes ago
    },
    {
      id: 4,
      name: "Peppers",
      soilMoisture: 41,
      soilPH: 6.5,
      lastWatered: Date.now() - 300000 // 5 minutes ago
    },
    {
      id: 5,
      name: "Cucumbers",
      soilMoisture: 47,
      soilPH: 6.3,
      lastWatered: Date.now() - 360000 // 6 minutes ago
    },
    {
      id: 6,
      name: "Spinach",
      soilMoisture: 55,
      soilPH: 6.7,
      lastWatered: Date.now() - 420000 // 7 minutes ago
    }
  ];

  // Dark mode and refresh properties
  isDarkMode = false;
  isRefreshing = false;

  constructor() {}

  ngOnInit() {
    // Load dark mode from localStorage
    const darkMode = localStorage.getItem('darkMode');
    this.isDarkMode = darkMode === 'enabled' || document.body.classList.contains('dark');
    document.body.classList.toggle('dark', this.isDarkMode);
    this.startDataSimulation();
  }

  minutesSince(timestamp: number): number {
    const diffMs = Date.now() - timestamp;
    return Math.floor(diffMs / 60000);
  }

  waterPlant(id: number) {
    const plant = this.plants.find(p => p.id === id);
    if (!plant) return;

    // Increase moisture by 15%, max 100%
    plant.soilMoisture = Math.min(plant.soilMoisture + 15, 100);
    plant.lastWatered = Date.now();
    
    // Slight pH change when watering
    const phChange = (Math.random() * 0.2) - 0.1;
    plant.soilPH = Math.min(Math.max(plant.soilPH + phChange, 5.5), 7.5);
  }

  waterAllPlants() {
    this.plants.forEach(plant => {
      this.waterPlant(plant.id);
    });
  }

  getMoistureColor(moisture: number): string {
    if (moisture < 30) return 'danger';
    if (moisture < 50) return 'warning';
    return 'success';
  }

  getMoistureIcon(moisture: number): string {
    if (moisture < 30) return 'alert-circle';
    if (moisture < 50) return 'warning';
    return 'checkmark-circle';
  }

  getPHColor(ph: number): string {
    if (ph < 6.0 || ph > 7.0) return 'warning';
    return 'success';
  }

  private startDataSimulation() {
    // Simulate moisture decrease over time
    setInterval(() => {
      this.plants.forEach(plant => {
        // Decrease moisture by 0.5-1.5% every minute
        const decrease = 0.5 + Math.random();
        plant.soilMoisture = Math.max(plant.soilMoisture - decrease, 0);
        
        // Slight pH fluctuation
        const phChange = (Math.random() * 0.1) - 0.05;
        plant.soilPH = Math.min(Math.max(plant.soilPH + phChange, 5.5), 7.5);
      });
    }, 60000); // Every minute
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    document.body.classList.toggle('dark', this.isDarkMode);
    // Save to localStorage for persistence
    localStorage.setItem('darkMode', this.isDarkMode ? 'enabled' : 'disabled');
  }

  refreshPlants() {
    this.isRefreshing = true;
    
    // Simulate refresh with updated plant data
    setTimeout(() => {
      this.plants.forEach(plant => {
        // Slightly randomize moisture and pH values to simulate real updates
        const moistureChange = (Math.random() * 10) - 5; // -5 to +5
        const phChange = (Math.random() * 0.4) - 0.2; // -0.2 to +0.2
        
        plant.soilMoisture = Math.max(0, Math.min(100, plant.soilMoisture + moistureChange));
        plant.soilPH = Math.max(5.5, Math.min(7.5, plant.soilPH + phChange));
      });
      
      this.isRefreshing = false;
    }, 1000); // 1 second refresh simulation
  }
}
