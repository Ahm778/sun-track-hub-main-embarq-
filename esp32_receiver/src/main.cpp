#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Configuration WiFi
const char* ssid = "ahmedd";
const char* password = "012345678910";
const char* serverURL = "http://10.239.213.157:3001/api/solar";

// Variables globales
uint32_t message_count = 0;
bool wifi_connected = false;

// Structure pour données capteurs
struct SensorData {
  String sec;
  float x, y, z;
  int temperature;
  int humidity;
  bool dht_available;
  int ldr_north;
  int ldr_south; 
  int ldr_east;   // 0 = non connecté
  int ldr_west;   // 0 = non connecté
  int servo_roll;
  int servo_pitch;
  int servo_position;
};

SensorData current_data;

void connectToWiFi() {
  Serial.print("📡 Connexion WiFi à ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(1000);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    wifi_connected = true;
    Serial.println("\n✅ WiFi connecté!");
    Serial.print("📶 IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ Échec connexion WiFi");
    wifi_connected = false;
  }
}

void sendServoCommandToSTM32(int roll, int pitch) {
  String command = "SERVO:SET:" + String(roll) + ":" + String(pitch) + "\r\n";
  Serial2.print(command);
  
  Serial.print("📤 Envoi STM32: ");
  Serial.print(command);
  
  delay(50);
}

void sendDirectCommandToSTM32(const String& command) {
  String fullCommand = command + "\r\n";
  Serial2.print(fullCommand);
  
  Serial.print("🎯 Commande STM32: ");
  Serial.println(fullCommand);
  
  delay(50);
}

// Fonction pour interpréter les valeurs LDR
String interpretLDRValue(int ldr_value) {
  if (ldr_value < 500) return "TRÈS SOMBRE";
  else if (ldr_value < 1500) return "SOMBRE";
  else if (ldr_value < 2500) return "MI-OMBRE";
  else if (ldr_value < 3500) return "LUMINEUX";
  else return "TRÈS LUMINEUX";
}

void sendToServer(const SensorData& data) {
  if (!wifi_connected || WiFi.status() != WL_CONNECTED) {
    return;
  }

  HTTPClient http;
  http.begin(serverURL);
  http.addHeader("Content-Type", "application/json");
  
  DynamicJsonDocument doc(1024);
  
  doc["timestamp"] = data.sec;
  doc["accel_x"] = data.x;
  doc["accel_y"] = data.y; 
  doc["accel_z"] = data.z;
  
  if (data.dht_available) {
    doc["temperature"] = data.temperature;
    doc["humidity"] = data.humidity;
  } else {
    doc["temperature"] = nullptr;
    doc["humidity"] = nullptr;
  }
  
  // SEULEMENT 2 LDR PHYSIQUES
  doc["ldr_north"] = data.ldr_north;
  doc["ldr_south"] = data.ldr_south;
  doc["ldr_east"] = nullptr;  // Explicitement null
  doc["ldr_west"] = nullptr;  // Explicitement null
  
  doc["servo_mode"] = 1;
  doc["servo_roll"] = data.servo_roll;
  doc["servo_pitch"] = data.servo_pitch;
  
  // Données solaires null
  doc["latitude"] = nullptr;
  doc["longitude"] = nullptr;
  doc["altitude"] = nullptr;
  doc["azimuth"] = nullptr;
  doc["efficiency"] = nullptr;
  doc["irradiance"] = nullptr;
  doc["powerOutput"] = nullptr;
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  Serial.println("🌐 ENVOI DONNÉES:");
  Serial.print("   💡 LDR PHYSIQUES - North:");
  Serial.print(data.ldr_north);
  Serial.print(" (");
  Serial.print(interpretLDRValue(data.ldr_north));
  Serial.print(") South:");
  Serial.print(data.ldr_south);
  Serial.print(" (");
  Serial.print(interpretLDRValue(data.ldr_south));
  Serial.println(")");
  Serial.println("   ⚠️  LDR East/West: NON CONNECTÉS");
  Serial.print("   🎯 Servo - Roll:");
  Serial.print(data.servo_roll);
  Serial.print("° Pitch:");
  Serial.print(data.servo_pitch);
  Serial.println("°");
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    Serial.print("✅ Serveur: ");
    Serial.println(httpResponseCode);
  } else {
    Serial.print("❌ Erreur HTTP: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
  Serial.println("----------------------------------------");
}

void setup() {
  Serial.begin(115200);
  Serial2.begin(9600, SERIAL_8N1, 16, 17); // RX=16, TX=17
  
  pinMode(2, OUTPUT);
  
  // Initialiser les données
  current_data.servo_roll = 0;
  current_data.servo_pitch = 0;
  current_data.servo_position = 1500;
  current_data.ldr_north = 0;
  current_data.ldr_south = 0;
  current_data.ldr_east = 0;
  current_data.ldr_west = 0;

  delay(2000);
  Serial.println("================================================");
  Serial.println("      SYSTÈME SOLAIRE - 2 LDR PHYSIQUES");
  Serial.println("================================================");
  Serial.println("💡 LDR CONNECTÉS: North(PA4) et South(PA5) SEULEMENT");
  Serial.println("💡 LDR NON CONNECTÉS: East et West");
  Serial.println("📡 Transmission: ESP32 → STM32 (UART)");
  Serial.println("================================================");
  
  // Connexion WiFi
  connectToWiFi();
  
  // Test communication STM32
  delay(1000);
  sendDirectCommandToSTM32("STATUS");
  delay(1000);
  sendDirectCommandToSTM32("LDR_TEST");
}

void loop() {
  // LED heartbeat
  static unsigned long last_led = 0;
  if(millis() - last_led > 500) {
    digitalWrite(2, !digitalRead(2));
    last_led = millis();
  }
  
  // Reconnexion WiFi si perdue
  if (!wifi_connected && millis() % 30000 == 0) {
    Serial.println("🔄 Tentative reconnexion WiFi...");
    connectToWiFi();
  }
  
  // Réception données STM32
  if(Serial2.available()) {
    String data = Serial2.readStringUntil('\n');
    data.trim();
    
    if(data.length() > 0) {
      message_count++;
      
      // Afficher toutes les données reçues du STM32
      Serial.print("📥 STM32: ");
      Serial.println(data);
      
      if(data.startsWith("SEC")) {
        // Parser les données - FORMAT AVEC 2 LDR SEULEMENT
        int space1 = data.indexOf(' ');
        int space2 = data.indexOf(' ', space1 + 1);
        int space3 = data.indexOf(' ', space2 + 1);
        int space4 = data.indexOf(' ', space3 + 1);
        int space5 = data.indexOf(' ', space4 + 1);
        int space6 = data.indexOf(' ', space5 + 1);
        int space7 = data.indexOf(' ', space6 + 1);
        int space8 = data.indexOf(' ', space7 + 1);
        int space9 = data.indexOf(' ', space8 + 1);
        int space10 = data.indexOf(' ', space9 + 1);
        int space11 = data.indexOf(' ', space10 + 1);
        
        if(space11 != -1) {
          // Données de base
          current_data.sec = data.substring(space1 + 1, space2);
          String x_str = data.substring(space2 + 1, space3);
          String y_str = data.substring(space3 + 1, space4);
          String z_str = data.substring(space4 + 1, space5);
          String tmp_str = data.substring(space5 + 1, space6);
          String hum_str = data.substring(space6 + 1, space7);
          String ldr_n_str = data.substring(space7 + 1, space8);
          String ldr_s_str = data.substring(space8 + 1, space9);
          String ldr_e_str = data.substring(space9 + 1, space10);
          String ldr_w_str = data.substring(space10 + 1, space11);
          String servo_str = data.substring(space11 + 1);
          
          current_data.x = x_str.toFloat();
          current_data.y = y_str.toFloat();
          current_data.z = z_str.toFloat();
          current_data.temperature = tmp_str.toInt();
          current_data.humidity = hum_str.toInt();
          current_data.dht_available = (tmp_str != "NA");
          
          // SEULEMENT 2 LDR PHYSIQUES
          current_data.ldr_north = ldr_n_str.toInt();
          current_data.ldr_south = ldr_s_str.toInt();
          current_data.ldr_east = ldr_e_str.toInt();   // Doit être 0
          current_data.ldr_west = ldr_w_str.toInt();   // Doit être 0
          
          // Parser données servo "SERVO:ROLL:PITCH:POSITION"
          if(servo_str.startsWith("SERVO:")) {
            int colon1 = servo_str.indexOf(':');
            int colon2 = servo_str.indexOf(':', colon1 + 1);
            int colon3 = servo_str.indexOf(':', colon2 + 1);
            
            if(colon3 != -1) {
              String roll_str = servo_str.substring(colon1 + 1, colon2);
              String pitch_str = servo_str.substring(colon2 + 1, colon3);
              String pos_str = servo_str.substring(colon3 + 1);
              
              current_data.servo_roll = roll_str.toInt();
              current_data.servo_pitch = pitch_str.toInt();
              current_data.servo_position = pos_str.toInt();
              
              Serial.print("🎯 Servo - Roll:");
              Serial.print(current_data.servo_roll);
              Serial.print("° Pitch:");
              Serial.print(current_data.servo_pitch);
              Serial.print("° Pos:");
              Serial.print(current_data.servo_position);
              Serial.println("μs");
            }
          }
          
          // Affichage des LDR PHYSIQUES seulement
          Serial.print("💡 LDR PHYSIQUES - North:");
          Serial.print(current_data.ldr_north);
          Serial.print(" (");
          Serial.print(interpretLDRValue(current_data.ldr_north));
          Serial.print(") South:");
          Serial.print(current_data.ldr_south);
          Serial.print(" (");
          Serial.print(interpretLDRValue(current_data.ldr_south));
          Serial.println(")");
          
          // Vérification LDR non connectés
          if(current_data.ldr_east > 0 || current_data.ldr_west > 0) {
            Serial.println("⚠️  ATTENTION: LDR East/West devraient être 0");
          }
          
          // Envoyer au serveur toutes les 5 secondes
          static unsigned long last_wifi_send = 0;
          if(millis() - last_wifi_send >= 5000) {
            sendToServer(current_data);
            last_wifi_send = millis();
          }
        }
      }
      else if(data.startsWith("ACK:")) {
        Serial.println("✅ STM32: " + data);
      }
      else if(data.startsWith("STATUS:")) {
        Serial.println("📊 STM32: " + data);
      }
      else if(data.startsWith("LDR:")) {
        Serial.println("🔆 STM32 LDR: " + data);
      }
      else if(data.startsWith("LDR_PHYSIQUE:")) {
        Serial.println("🔧 " + data);
      }
      else if(data.startsWith("LDR_TEST:")) {
        Serial.println("🧪 " + data);
      }
    }
  }
  
  // Gestion des commandes manuelles
  if(Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    if(command.startsWith("set ")) {
      int space1 = command.indexOf(' ');
      int space2 = command.indexOf(' ', space1 + 1);
      if(space2 != -1) {
        int roll = command.substring(space1 + 1, space2).toInt();
        int pitch = command.substring(space2 + 1).toInt();
        
        // Limiter les valeurs
        roll = constrain(roll, -90, 90);
        pitch = constrain(pitch, -90, 90);
        
        Serial.print("🎯 Commande servo: Roll=");
        Serial.print(roll);
        Serial.print("°, Pitch=");
        Serial.println(pitch);
        
        sendServoCommandToSTM32(roll, pitch);
      }
    }
    else if(command == "reset") {
      Serial.println("🎯 Servo reset à position neutre");
      sendServoCommandToSTM32(0, 0);
    }
    else if(command == "status") {
      sendDirectCommandToSTM32("STATUS");
    }
    else if(command == "ledtest") {
      sendDirectCommandToSTM32("LED:TEST");
    }
    else if(command == "angles") {
      sendDirectCommandToSTM32("GET_ANGLES");
    }
    else if(command == "ldr") {
      sendDirectCommandToSTM32("GET_LDR");
    }
    else if(command == "ldrtest") {
      sendDirectCommandToSTM32("LDR_TEST");
    }
    else if(command.startsWith("cmd ")) {
      String stmCommand = command.substring(4);
      sendDirectCommandToSTM32(stmCommand);
    }
    else if(command == "0") {
      sendServoCommandToSTM32(0, 0);
      Serial.println("🎯 Position 0°");
    }
    else if(command == "45") {
      sendServoCommandToSTM32(0, 45);
      Serial.println("🎯 Position 45°");
    }
    else if(command == "90") {
      sendServoCommandToSTM32(0, 90);
      Serial.println("🎯 Position 90°");
    }
    else if(command == "-45") {
      sendServoCommandToSTM32(0, -45);
      Serial.println("🎯 Position -45°");
    }
    else if(command == "-90") {
      sendServoCommandToSTM32(0, -90);
      Serial.println("🎯 Position -90°");
    }
  }
  
  delay(10);
}