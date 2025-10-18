import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Chart, registerables } from 'chart.js';  // Remove ChartConfiguration if unused

Chart.register(...registerables);
interface SensorData {
  moisture: number;
  rain: string;
  temp: number;
  humidity: number;
  ph: number;
}

interface Analysis {
  decision: string;
  condition: string;
  lastIrrigation: string;
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
})
export class Tab1Page implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('pieChart', { static: false }) pieChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barChart', { static: false }) barChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lineChart', { static: false }) lineChartRef!: ElementRef<HTMLCanvasElement>;

  sensorData: SensorData = {
    moisture: 0,
    rain: '--',
    temp: 0,
    humidity: 0,
    ph: 0
  };

  analysis: Analysis = {
    decision: 'Waiting for data...',
    condition: '--',
    lastIrrigation: 'Never'
  };

  irrigationStatus = 'Standby';
  isDarkMode = false;
  autoRefresh = false;
  isLoading = false;

  private pieChart?: Chart<'pie', number[], string>;
  private barChart?: Chart<'bar', number[], string>;
  private lineChart?: Chart<'line', number[], string>;
  private autoRefreshInterval?: any;
  private soilMoistureHistory: number[] = [];
  private maxHistoryPoints = 10;
  private lastIrrigationTime: Date | null = null;

  constructor() {}

  ngOnInit() {
    // Load dark mode from localStorage
    const darkMode = localStorage.getItem('darkMode');
    this.isDarkMode = darkMode === 'enabled' || document.body.classList.contains('dark');
    document.body.classList.toggle('dark', this.isDarkMode);
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.createCharts();
      this.simulateData();
    }, 100);
  }

  ngOnDestroy() {
    if (this.autoRefreshInterval) {
      clearInterval(this.autoRefreshInterval);
    }
    this.destroyCharts();
  }

  createCharts() {
    if (!this.pieChartRef || !this.barChartRef || !this.lineChartRef) return;

    // Pie Chart
    this.pieChart = new Chart(this.pieChartRef.nativeElement, {
      type: 'pie',
      data: {
        labels: ['Dry Soil', 'Optimal Moisture', 'Wet Soil'],
        datasets: [{
          label: 'Soil Moisture Distribution',
          data: [0, 0, 0],
          backgroundColor: ['#f87171', '#34d399', '#60a5fa'],
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' },
        },
      },
    });

    // Bar Chart
    this.barChart = new Chart(this.barChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: ['Temperature (°C)', 'Humidity (%)', 'Soil pH'],
        datasets: [{
          label: 'Current Values',
          data: [0, 0, 0],
          backgroundColor: ['#fbbf24', '#3b82f6', '#a78bfa'],
        }],
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true },  // Correct for v3
        },
        plugins: {
          legend: { display: false },
        },
      },
    });

    // Line Chart
    this.lineChart = new Chart(this.lineChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Soil Moisture Over Time (%)',
          data: [],
          fill: false,
          borderColor: '#34d399',
          backgroundColor: '#34d399',
          tension: 0.3,  // Correct for v3
        }],
      },
      options: {
        responsive: true,
        scales: {
          y: { min: 0, max: 100 },  // Correct for v3
        },
        plugins: {
          legend: { position: 'top' },
        },
      },
    });
  }

  destroyCharts() {
    if (this.pieChart) this.pieChart.destroy();
    if (this.barChart) this.barChart.destroy();
    if (this.lineChart) this.lineChart.destroy();
  }

  updateCharts(soil: number, temp: number, humidity: number, ph: number) {
    if (!this.pieChart || !this.barChart || !this.lineChart) return;

    // Update pie chart
    let dry = soil < 40 ? soil : 0;
    let optimal = soil >= 40 && soil <= 70 ? soil : 0;
    let wet = soil > 70 ? soil : 0;

    let total = dry + optimal + wet;
    if (total === 0) {
      dry = 33;
      optimal = 34;
      wet = 33;
    } else {
      dry = (dry / total) * 100;
      optimal = (optimal / total) * 100;
      wet = (wet / total) * 100;
    }

    this.pieChart.data.datasets[0]!.data = [dry, optimal, wet];  // Add ! for non-null assertion
    this.pieChart.update();

    // Update bar chart
    this.barChart.data.datasets[0]!.data = [temp, humidity, ph];  // Add !
    this.barChart.update();

    // Update line chart
    this.soilMoistureHistory.push(soil);
    if (this.soilMoistureHistory.length > this.maxHistoryPoints) {
      this.soilMoistureHistory.shift();
    }

    const now = new Date();
    const timeLabels = this.soilMoistureHistory.map((_, index) => {
      const time = new Date(now.getTime() - (this.soilMoistureHistory.length - 1 - index) * 60000);
      return time.toLocaleTimeString('en-US', { hour12: false });
    });

    this.lineChart.data.labels = timeLabels;
    this.lineChart.data.datasets[0]!.data = this.soilMoistureHistory;  // Add !
    this.lineChart.update();
  }

  simulateData() {
    this.isLoading = true;
    
    setTimeout(() => {
      const moisture = Math.floor(Math.random() * 100);
      const temp = Math.floor(Math.random() * 20) + 15;
      const humidity = Math.floor(Math.random() * 40) + 40;
      const ph = (Math.random() * 2 + 6).toFixed(1);
      const rain = Math.random() > 0.7 ? 'Expected' : 'None';

      this.sensorData = {
        moisture,
        rain,
        temp,
        humidity,
        ph: parseFloat(ph)
      };

      this.updateAnalysis();
      this.updateCharts(moisture, temp, humidity, parseFloat(ph));
      this.isLoading = false;
    }, 1000);
  }

  updateAnalysis() {
    const { moisture, rain, temp } = this.sensorData;
    
    let decision = '';
    let condition = '';
    let status = '';

    if (moisture < 30) {
      decision = 'Start irrigation immediately';
      condition = 'Soil is too dry';
      status = 'Watering';
      this.lastIrrigationTime = new Date();
    } else if (moisture > 75) {
      decision = 'Stop irrigation';
      condition = 'Soil is too wet';
      status = 'Standby (Too Wet)';
    } else if (rain === 'Expected') {
      decision = 'Delay irrigation (rain expected)';
      condition = 'Weather conditions favorable';
      status = 'Standby (Rain Expected)';
    } else if (moisture >= 40 && moisture <= 70) {
      decision = 'Maintain current conditions';
      condition = 'Optimal soil moisture';
      status = 'Optimal';
    } else {
      decision = 'Monitor closely';
      condition = 'Borderline conditions';
      status = 'Standby';
    }

    this.analysis = {
      decision,
      condition,
      lastIrrigation: this.lastIrrigationTime ? this.lastIrrigationTime.toLocaleString() : 'Never'
    };

    this.irrigationStatus = status;
  }

  refreshData() {
    this.simulateData();
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    document.body.classList.toggle('dark', this.isDarkMode);
    // Save to localStorage for persistence
    localStorage.setItem('darkMode', this.isDarkMode ? 'enabled' : 'disabled');
  }

  toggleAutoRefresh() {
    this.autoRefresh = !this.autoRefresh;
    
    if (this.autoRefresh) {
      this.autoRefreshInterval = setInterval(() => {
        this.simulateData();
      }, 10000);
    } else {
      if (this.autoRefreshInterval) {
        clearInterval(this.autoRefreshInterval);
      }
    }
  }

  getCardClass(type: string): string {
    switch (type) {
      case 'moisture':
        if (this.sensorData.moisture < 30) return 'status-watering';
        if (this.sensorData.moisture > 70) return 'status-too-wet';
        if (this.sensorData.moisture >= 40 && this.sensorData.moisture <= 70) return 'status-optimal';
        return 'status-standby';
      case 'status':
        if (this.irrigationStatus.includes('Watering')) return 'status-watering';
        if (this.irrigationStatus.includes('Optimal')) return 'status-optimal';
        if (this.irrigationStatus.includes('Too Wet')) return 'status-too-wet';
        return 'status-standby';
      default:
        return '';
    }
  }
}