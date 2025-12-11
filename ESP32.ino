// Smart Irrigation System - ESP32 with Web Communication
// Converted from Arduino with added HTTP server capabilities

#include <WiFi.h>
#include <WebServer.h>
#include <ArduinoJson.h>

// WiFi Configuration - UPDATE THESE VALUES
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Sensor and Actuator Pins
int sensor_pin = 36;    // Soil moisture sensor (ESP32 GPIO 36/A0)
int moisture;           // Stores moisture percentage
int pump_pin = 2;      // Relay/Pump control pin (ESP32 GPIO 2)

// Web Server
WebServer server(80);

// System variables
bool pump_override = false;
unsigned long last_sensor_read = 0;
const unsigned long sensor_interval = 1000; // 1 second

void setup() {
  pinMode(pump_pin, OUTPUT);
  Serial.begin(115200);  // ESP32 uses higher baud rate
  
  // Seed random generator for simulated moisture values
  randomSeed(micros());

  Serial.println("Smart Irrigation System Starting...");
  Serial.println("Initializing WiFi and Web Server...");
  
  // Initialize WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi...");
  }
  
  Serial.println("WiFi connected!");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
  
  // Setup web server routes
  setupWebServer();
  
  // Start server
  server.begin();
  Serial.println("HTTP server started");
  
  delay(2000);
}

void setupWebServer() {
  // Enable CORS for all requests
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  
  // API Routes
  server.on("/api/sensors", HTTP_GET, handleSensorData);
  server.on("/api/data", HTTP_POST, handleDataPost);
  server.on("/api/data", HTTP_OPTIONS, handleOptions);
  server.onNotFound(handleNotFound);
}

void loop() {
  server.handleClient();
  
  // Read sensors at regular intervals
  if (millis() - last_sensor_read > sensor_interval) {
    readSensors();
    controlPump();
    last_sensor_read = millis();
  }
  
  delay(10); // Small delay to prevent watchdog issues
}

void readSensors() {
  // For now, generate a random soil moisture percentage (0–100)
  moisture = random(0, 101);

  // Display moisture value (same as original)
  Serial.print("Moisture: ");
  Serial.print(moisture);
  Serial.println("%");
}

void controlPump() {
  // Automatic Pump Control (same logic as original)
  int threshold = 30;   // Pump turns ON when soil moisture < 30%
  
  if (!pump_override) {  // Only auto-control if not overridden
    if (moisture < threshold) {
      digitalWrite(pump_pin, HIGH);    // Turn pump ON
      Serial.println("Pump Status: ON (Soil is Dry)");
    } 
    else {
      digitalWrite(pump_pin, LOW);     // Turn pump OFF
      Serial.println("Pump Status: OFF (Soil is Wet)");
    }
  }
  
  Serial.println("--------------------------");
}

// API Endpoints
void handleSensorData() {
  StaticJsonDocument<200> doc;
  doc["moisture"] = moisture;
  doc["timestamp"] = millis();
  
  String response;
  serializeJson(doc, response);
  
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", response);
}

void handleDataPost() {
  if (server.hasArg("plain")) {
    String body = server.arg("plain");
    StaticJsonDocument<200> doc;
    DeserializationError error = deserializeJson(doc, body);
    
    if (!error) {
      // Process received data
      if (doc.containsKey("moisture")) {
        moisture = doc["moisture"];
        Serial.print("Received moisture via POST: ");
        Serial.print(moisture);
        Serial.println("%");
      }
      
      // Send back current sensor data
      StaticJsonDocument<200> response;
      response["moisture"] = moisture;
      response["timestamp"] = millis();
      response["status"] = "success";
      
      String resp;
      serializeJson(response, resp);
      
      server.sendHeader("Access-Control-Allow-Origin", "*");
      server.send(200, "application/json", resp);
      return;
    }
  }
  
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(400, "application/json", "{\"error\":\"Invalid POST request\"}");
}

void handleOptions() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  server.send(200, "text/plain", "");
}

void handleNotFound() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(404, "application/json", "{\"error\":\"Endpoint not found\"}");
}