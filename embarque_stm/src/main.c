#include "stm32f4xx.h"
#include <stdio.h>
#include <string.h>
#include <stdlib.h>

// Définition des pins
#define I2C_SCL_PIN    GPIO_PIN_8   // PB8 - I2C1_SCL
#define I2C_SDA_PIN    GPIO_PIN_9   // PB9 - I2C1_SDA  
#define DHT11_PIN      GPIO_PIN_0   // PC0 - DHT11 Data
#define DHT11_PORT     GPIOC
#define UART_TX_PIN    GPIO_PIN_2   // PA2 - UART2_TX
#define UART_RX_PIN    GPIO_PIN_3   // PA3 - UART2_RX
#define SERVO_PIN      GPIO_PIN_1   // PA1 - Servo SG90

// LEDs pour feedback
#define LED1_PIN       GPIO_PIN_12  // PD12 - LED feedback commande
#define LED2_PIN       GPIO_PIN_13  // PD13 - LED feedback commande  
#define LED3_PIN       GPIO_PIN_14  // PD14 - LED feedback commande
#define LED4_PIN       GPIO_PIN_15  // PD15 - LED feedback commande

// Pins LDR
#define LDR_NORTH_PIN  GPIO_PIN_4   // PA4 - ADC1_IN4
#define LDR_SOUTH_PIN  GPIO_PIN_5   // PA5 - ADC1_IN5
#define LDR_PORT       GPIOA

// Adresse I2C de l'ADXL345
#define ADXL345_ADDRESS 0x53 << 1

// Registres ADXL345
#define ADXL345_REG_DEVID          0x00
#define ADXL345_REG_POWER_CTL      0x2D
#define ADXL345_REG_DATA_FORMAT    0x31
#define ADXL345_REG_DATAX0         0x32
#define ADXL345_REG_DATAX1         0x33
#define ADXL345_REG_DATAY0         0x34
#define ADXL345_REG_DATAY1         0x35
#define ADXL345_REG_DATAZ0         0x36
#define ADXL345_REG_DATAZ1         0x37

// Variables pour données capteurs
int16_t accel_x, accel_y, accel_z;
float accel_x_g, accel_y_g, accel_z_g;
float offset_x = 0.0f, offset_y = 0.0f, offset_z = 0.0f;

uint8_t dht11_humidity = 0;
uint8_t dht11_temperature = 0;

// Variables LDR - SEULEMENT 2 PHYSIQUES
uint16_t ldr_north_value = 0;
uint16_t ldr_south_value = 0;
uint16_t ldr_east_value = 0;    // 0 = non connecté
uint16_t ldr_west_value = 0;    // 0 = non connecté

// Variables servo
uint16_t servo_position = 1500; // Position neutre (1.5ms)
int16_t target_roll = 0;        // Roll cible
int16_t target_pitch = 0;       // Pitch cible

// Buffer pour réception UART
uint8_t uart_rx_buffer[64];
uint8_t uart_rx_index = 0;

uint32_t system_counter = 0;
uint32_t led_feedback_timer = 0;
uint8_t led_feedback_active = 0;

// ==================== FONCTIONS DELAY ====================
void delay_ms(uint32_t ms) {
    for(volatile uint32_t i = 0; i < ms * 2000; i++);
}

void delay_us(uint32_t us) {
    for(volatile uint32_t i = 0; i < us * 2; i++);
}

// ==================== INITIALISATION ADC POUR LDR ====================
void ADC_Init(void) {
    // Activation horloge GPIOA et ADC1
    RCC->AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
    RCC->APB2ENR |= RCC_APB2ENR_ADC1EN;
    
    // Configuration PA4 et PA5 en mode analogique
    GPIOA->MODER |= GPIO_MODER_MODER4 | GPIO_MODER_MODER5;
    
    // Configuration ADC1
    ADC1->CR2 = 0;
    ADC1->CR1 = 0;
    
    // 12-bit resolution
    ADC1->CR1 &= ~ADC_CR1_RES;
    
    // Single conversion mode
    ADC1->CR1 &= ~ADC_CR1_SCAN;
    
    // Enable ADC
    ADC1->CR2 |= ADC_CR2_ADON;
    delay_ms(1);
    
    // Configuration du sample time
    ADC1->SMPR2 = 0; // Default sampling time
    
    delay_ms(10);
}

uint16_t ADC_Read(uint8_t channel) {
    // Configuration du canal
    ADC1->SQR3 = channel & 0x1F;
    
    // Démarrer la conversion
    ADC1->CR2 |= ADC_CR2_SWSTART;
    
    // Attendre la fin de conversion
    uint32_t timeout = 100000;
    while(!(ADC1->SR & ADC_SR_EOC) && timeout--);
    
    if(timeout == 0) return 0;
    
    return ADC1->DR;
}

// Lecture LDR - SEULEMENT 2 LDR PHYSIQUES
void LDR_Read(void) {
    // Lecture LDR North (PA4 - Channel 4)
    uint16_t raw_north = ADC_Read(4);
    delay_ms(2);
    
    // Lecture LDR South (PA5 - Channel 5)  
    uint16_t raw_south = ADC_Read(5);
    delay_ms(2);
    
    // INVERSION DES VALEURS pour comportement normal
    ldr_north_value = 4095 - raw_north;
    ldr_south_value = 4095 - raw_south;
    
    // LDR East et West = 0 (NON CONNECTÉS PHYSIQUEMENT)
    ldr_east_value = 0;
    ldr_west_value = 0;
    
    // Debug des valeurs LDR réelles seulement
    char ldr_debug[80];
    sprintf(ldr_debug, "LDR_PHYSIQUE: North=%d South=%d", 
            ldr_north_value, ldr_south_value);
    UART2_SendString(ldr_debug);
    UART2_SendString("\r\n");
}

// ==================== LED FEEDBACK ====================
void LED_Init(void) {
    // Activation horloge GPIOD
    RCC->AHB1ENR |= RCC_AHB1ENR_GPIODEN;
    
    // Configuration PD12, PD13, PD14, PD15 en sortie
    GPIOD->MODER &= ~(GPIO_MODER_MODER12 | GPIO_MODER_MODER13 | GPIO_MODER_MODER14 | GPIO_MODER_MODER15);
    GPIOD->MODER |= (GPIO_MODER_MODER12_0 | GPIO_MODER_MODER13_0 | GPIO_MODER_MODER14_0 | GPIO_MODER_MODER15_0);
    
    // Configuration en push-pull
    GPIOD->OTYPER &= ~(GPIO_OTYPER_OT_12 | GPIO_OTYPER_OT_13 | GPIO_OTYPER_OT_14 | GPIO_OTYPER_OT_15);
    
    // LEDs éteintes au départ
    GPIOD->BSRR = (uint32_t)(LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN) << 16;
}

void LED_Feedback_Start(void) {
    led_feedback_active = 1;
    led_feedback_timer = 0;
    
    // Allumer toutes les LEDs
    GPIOD->BSRR = LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN;
}

void LED_Feedback_Stop(void) {
    led_feedback_active = 0;
    // Éteindre toutes les LEDs
    GPIOD->BSRR = (uint32_t)(LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN) << 16;
}

void LED_Feedback_Update(void) {
    if(led_feedback_active) {
        led_feedback_timer++;
        
        // Clignotement rapide pendant 1 seconde (20 cycles de 50ms)
        if(led_feedback_timer < 20) {
            if(led_feedback_timer % 2 == 0) {
                // Allumer
                GPIOD->BSRR = LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN;
            } else {
                // Éteindre
                GPIOD->BSRR = (uint32_t)(LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN) << 16;
            }
        } else {
            LED_Feedback_Stop();
        }
    }
}

// ==================== SERVOMOTEUR SG90 ====================
void Servo_Init(void) {
    // Activation horloge GPIOA
    RCC->AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
    
    // Configuration PA1 en sortie
    GPIOA->MODER &= ~GPIO_MODER_MODER1;
    GPIOA->MODER |= GPIO_MODER_MODER1_0;
    
    // Configuration en push-pull, haute vitesse
    GPIOA->OTYPER &= ~GPIO_OTYPER_OT_1;
    GPIOA->OSPEEDR |= GPIO_OSPEEDR_OSPEED1;
}

void Servo_SetPosition(uint16_t pulse_width_us) {
    // Limiter la plage du servo
    if(pulse_width_us < 500) pulse_width_us = 500;
    if(pulse_width_us > 2500) pulse_width_us = 2500;
    
    // Impulsion HIGH
    GPIOA->BSRR = SERVO_PIN;
    delay_us(pulse_width_us);
    
    // Impulsion LOW (période totale 20ms)
    GPIOA->BSRR = (uint32_t)SERVO_PIN << 16;
    delay_us(20000 - pulse_width_us);
}

// Convertir angle (-90° à +90°) en pulse width (500-2500μs)
uint16_t angle_to_pulse(int16_t angle) {
    return (uint16_t)(1500 + (angle * 1000 / 90));
}

// ==================== UART ====================
void UART2_Init(void) {
    RCC->AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
    RCC->APB1ENR |= RCC_APB1ENR_USART2EN;
    
    // Configuration TX (PA2) et RX (PA3)
    GPIOA->MODER &= ~(GPIO_MODER_MODER2 | GPIO_MODER_MODER3);
    GPIOA->MODER |= (2 << GPIO_MODER_MODER2_Pos) | (2 << GPIO_MODER_MODER3_Pos);
    GPIOA->AFR[0] |= (7 << (2 * 4)) | (7 << (3 * 4));
    
    USART2->BRR = 16000000 / 9600;
    USART2->CR1 = USART_CR1_TE | USART_CR1_RE | USART_CR1_RXNEIE | USART_CR1_UE;
    
    // Activation interruption RX
    NVIC_EnableIRQ(USART2_IRQn);
    NVIC_SetPriority(USART2_IRQn, 0);
}

void UART2_SendString(const char* str) {
    while(*str) {
        uint32_t timeout = 100000;
        while(!(USART2->SR & USART_SR_TXE) && timeout--);
        if(timeout > 0) USART2->DR = *str++;
    }
}

// Interruption UART pour réception
void USART2_IRQHandler(void) {
    if(USART2->SR & USART_SR_RXNE) {
        uint8_t data = USART2->DR;
        
        if(data == '\n' || data == '\r') {
            if(uart_rx_index > 0) {
                uart_rx_buffer[uart_rx_index] = '\0';
                process_command((char*)uart_rx_buffer);
                uart_rx_index = 0;
            }
        } else if(uart_rx_index < sizeof(uart_rx_buffer) - 1) {
            uart_rx_buffer[uart_rx_index++] = data;
        }
    }
}

// ==================== FONCTIONS UTILITAIRES PERSONNALISÉES ====================
int my_atoi(const char* str) {
    int result = 0;
    int sign = 1;
    
    if(*str == '-') {
        sign = -1;
        str++;
    }
    
    while(*str >= '0' && *str <= '9') {
        result = result * 10 + (*str - '0');
        str++;
    }
    
    return sign * result;
}

char* my_strchr(const char* str, int c) {
    while(*str) {
        if(*str == c) return (char*)str;
        str++;
    }
    return 0;
}

int my_strncmp(const char* s1, const char* s2, int n) {
    while(n-- && *s1 && (*s1 == *s2)) {
        s1++;
        s2++;
    }
    return (n < 0) ? 0 : (*s1 - *s2);
}

int my_strcmp(const char* s1, const char* s2) {
    while(*s1 && (*s1 == *s2)) {
        s1++;
        s2++;
    }
    return *s1 - *s2;
}

// Traitement des commandes reçues
void process_command(char* command) {
    char response[64];
    
    LED_Feedback_Start();
    
    if(my_strncmp(command, "SERVO:SET:", 10) == 0) {
        char* roll_str = command + 10;
        char* pitch_str = my_strchr(roll_str, ':');
        if(pitch_str) {
            *pitch_str = '\0';
            pitch_str++;
            
            target_roll = my_atoi(roll_str);
            target_pitch = my_atoi(pitch_str);
            
            if(target_roll < -90) target_roll = -90;
            if(target_roll > 90) target_roll = 90;
            if(target_pitch < -90) target_pitch = -90;
            if(target_pitch > 90) target_pitch = 90;
            
            servo_position = angle_to_pulse(target_pitch);
            
            sprintf(response, "ACK:SERVO:SET:%d:%d", target_roll, target_pitch);
            UART2_SendString(response);
            UART2_SendString("\r\n");
        }
    }
    else if(my_strncmp(command, "SERVO:POS:", 10) == 0) {
        char* pos_str = command + 10;
        int16_t angle = my_atoi(pos_str);
        
        if(angle < -90) angle = -90;
        if(angle > 90) angle = 90;
        
        servo_position = angle_to_pulse(angle);
        target_pitch = angle;
        
        sprintf(response, "ACK:SERVO:POS:%d", angle);
        UART2_SendString(response);
        UART2_SendString("\r\n");
    }
    else if(my_strcmp(command, "SERVO:RESET") == 0) {
        servo_position = 1500;
        target_roll = 0;
        target_pitch = 0;
        
        UART2_SendString("ACK:SERVO:RESET\r\n");
    }
    else if(my_strcmp(command, "LED:TEST") == 0) {
        UART2_SendString("ACK:LED:TEST_START\r\n");
        for(int i = 0; i < 10; i++) {
            GPIOD->ODR ^= (LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN);
            delay_ms(100);
        }
        GPIOD->BSRR = (uint32_t)(LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN) << 16;
        UART2_SendString("ACK:LED:TEST_OK\r\n");
    }
    else if(my_strcmp(command, "STATUS") == 0) {
        sprintf(response, "STATUS:ROLL=%d PITCH=%d POS=%duS LDR_N=%d LDR_S=%d", 
                target_roll, target_pitch, servo_position, ldr_north_value, ldr_south_value);
        UART2_SendString(response);
        UART2_SendString("\r\n");
    }
    else if(my_strcmp(command, "GET_ANGLES") == 0) {
        sprintf(response, "ANGLES:ROLL:%d:PITCH:%d", target_roll, target_pitch);
        UART2_SendString(response);
        UART2_SendString("\r\n");
    }
    else if(my_strcmp(command, "GET_LDR") == 0) {
        sprintf(response, "LDR:North:%d South:%d East:NC West:NC", 
                ldr_north_value, ldr_south_value);
        UART2_SendString(response);
        UART2_SendString("\r\n");
    }
    else if(my_strcmp(command, "LDR_TEST") == 0) {
        // Test spécial LDR avec lecture immédiate
        LDR_Read();
        sprintf(response, "LDR_TEST:North:%d South:%d", ldr_north_value, ldr_south_value);
        UART2_SendString(response);
        UART2_SendString("\r\n");
    }
    else {
        sprintf(response, "ERROR:UNKNOWN_CMD:%s", command);
        UART2_SendString(response);
        UART2_SendString("\r\n");
    }
}

// ==================== I2C pour ADXL345 ====================
void I2C1_Init(void) {
    RCC->AHB1ENR |= RCC_AHB1ENR_GPIOBEN;
    RCC->APB1ENR |= RCC_APB1ENR_I2C1EN;
    
    GPIOB->MODER &= ~(GPIO_MODER_MODER8 | GPIO_MODER_MODER9);
    GPIOB->MODER |= (2 << GPIO_MODER_MODER8_Pos) | (2 << GPIO_MODER_MODER9_Pos);
    GPIOB->AFR[1] |= (4 << ((8-8) * 4)) | (4 << ((9-8) * 4));
    GPIOB->OTYPER |= GPIO_OTYPER_OT_8 | GPIO_OTYPER_OT_9;
    GPIOB->PUPDR &= ~(GPIO_PUPDR_PUPDR8 | GPIO_PUPDR_PUPDR9);
    GPIOB->PUPDR |= (1 << (8 * 2)) | (1 << (9 * 2));
    
    RCC->APB1RSTR |= RCC_APB1RSTR_I2C1RST;
    RCC->APB1RSTR &= ~RCC_APB1RSTR_I2C1RST;
    
    I2C1->CR1 &= ~I2C_CR1_PE;
    I2C1->CR2 = 16;
    I2C1->CCR = 80;
    I2C1->TRISE = 17;
    I2C1->CR1 |= I2C_CR1_PE;
}

void I2C1_Write(uint8_t dev_addr, uint8_t reg_addr, uint8_t data) {
    while(I2C1->SR2 & I2C_SR2_BUSY);
    I2C1->CR1 |= I2C_CR1_START;
    while(!(I2C1->SR1 & I2C_SR1_SB));
    I2C1->DR = dev_addr & ~0x01;
    while(!(I2C1->SR1 & I2C_SR1_ADDR));
    (void)I2C1->SR2;
    I2C1->DR = reg_addr;
    while(!(I2C1->SR1 & I2C_SR1_TXE));
    I2C1->DR = data;
    while(!(I2C1->SR1 & I2C_SR1_BTF));
    I2C1->CR1 |= I2C_CR1_STOP;
}

uint8_t I2C1_Read(uint8_t dev_addr, uint8_t reg_addr) {
    uint8_t data = 0;
    while(I2C1->SR2 & I2C_SR2_BUSY);
    I2C1->CR1 |= I2C_CR1_START;
    while(!(I2C1->SR1 & I2C_SR1_SB));
    I2C1->DR = dev_addr & ~0x01;
    while(!(I2C1->SR1 & I2C_SR1_ADDR));
    (void)I2C1->SR2;
    I2C1->DR = reg_addr;
    while(!(I2C1->SR1 & I2C_SR1_TXE));
    I2C1->CR1 |= I2C_CR1_START;
    while(!(I2C1->SR1 & I2C_SR1_SB));
    I2C1->DR = dev_addr | 0x01;
    while(!(I2C1->SR1 & I2C_SR1_ADDR));
    (void)I2C1->SR2;
    while(!(I2C1->SR1 & I2C_SR1_RXNE));
    data = I2C1->DR;
    I2C1->CR1 |= I2C_CR1_STOP;
    return data;
}

void ADXL345_Init(void) {
    uint8_t devid = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DEVID);
    I2C1_Write(ADXL345_ADDRESS, ADXL345_REG_DATA_FORMAT, 0x0B);
    I2C1_Write(ADXL345_ADDRESS, ADXL345_REG_POWER_CTL, 0x08);
}

void ADXL345_Calibrate(void) {
    float sum_x = 0, sum_y = 0, sum_z = 0;
    const int samples = 50;
    for(int i = 0; i < samples; i++) {
        uint8_t data[6];
        data[0] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAX0);
        data[1] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAX1);
        data[2] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAY0);
        data[3] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAY1);
        data[4] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAZ0);
        data[5] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAZ1);
        sum_x += (int16_t)((data[1] << 8) | data[0]) * 0.004;
        sum_y += (int16_t)((data[3] << 8) | data[2]) * 0.004;
        sum_z += (int16_t)((data[5] << 8) | data[4]) * 0.004;
        delay_ms(20);
    }
    offset_x = sum_x / samples;
    offset_y = sum_y / samples;
    offset_z = (sum_z / samples) - 1.0f;
}

void ADXL345_ReadAcceleration(void) {
    uint8_t data[6];
    data[0] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAX0);
    data[1] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAX1);
    data[2] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAY0);
    data[3] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAY1);
    data[4] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAZ0);
    data[5] = I2C1_Read(ADXL345_ADDRESS, ADXL345_REG_DATAZ1);
    accel_x = (int16_t)((data[1] << 8) | data[0]);
    accel_y = (int16_t)((data[3] << 8) | data[2]);
    accel_z = (int16_t)((data[5] << 8) | data[4]);
    accel_x_g = (accel_x * 0.004) - offset_x;
    accel_y_g = (accel_y * 0.004) - offset_y;
    accel_z_g = (accel_z * 0.004) - offset_z;
}

// ==================== DHT11 ====================
void DHT11_Init(void) {
    RCC->AHB1ENR |= RCC_AHB1ENR_GPIOCEN;
}

uint8_t DHT11_Read(void) {
    uint8_t data[5] = {0, 0, 0, 0, 0};
    
    DHT11_PORT->MODER &= ~GPIO_MODER_MODER0;
    DHT11_PORT->MODER |= GPIO_MODER_MODER0_0;
    
    DHT11_PORT->ODR &= ~DHT11_PIN;
    delay_ms(18);
    
    DHT11_PORT->ODR |= DHT11_PIN;
    delay_us(30);
    
    DHT11_PORT->MODER &= ~GPIO_MODER_MODER0;
    
    uint32_t timeout = 10000;
    while((DHT11_PORT->IDR & DHT11_PIN) && timeout--);
    if(!timeout) return 0;
    
    timeout = 10000;
    while(!(DHT11_PORT->IDR & DHT11_PIN) && timeout--);
    if(!timeout) return 0;
    
    timeout = 10000;
    while((DHT11_PORT->IDR & DHT11_PIN) && timeout--);
    if(!timeout) return 0;
    
    for(int i = 0; i < 40; i++) {
        timeout = 10000;
        while(!(DHT11_PORT->IDR & DHT11_PIN) && timeout--);
        if(!timeout) return 0;
        
        delay_us(40);
        
        if(DHT11_PORT->IDR & DHT11_PIN) {
            data[i/8] |= (1 << (7 - (i % 8)));
            timeout = 10000;
            while((DHT11_PORT->IDR & DHT11_PIN) && timeout--);
            if(!timeout) return 0;
        }
    }
    
    if(data[4] == ((data[0] + data[1] + data[2] + data[3]) & 0xFF)) {
        dht11_humidity = data[0];
        dht11_temperature = data[2];
        return 1;
    }
    
    return 0;
}

void float_to_string(float value, char* buffer) {
    int int_part = (int)value;
    int frac_part = (int)((value - int_part) * 100);
    if(frac_part < 0) frac_part = -frac_part;
    char* p = buffer;
    if(value < 0 && int_part == 0) *p++ = '-';
    if(int_part < 0) { *p++ = '-'; int_part = -int_part; }
    if(int_part >= 10) {
        *p++ = '0' + (int_part / 10);
        *p++ = '0' + (int_part % 10);
    } else {
        *p++ = '0' + int_part;
    }
    *p++ = '.';
    *p++ = '0' + (frac_part / 10);
    *p++ = '0' + (frac_part % 10);
    *p = 0;
}

// ==================== MAIN ====================
int main(void) {
    // Initialisations
    LED_Init();
    Servo_Init();
    ADC_Init();
    I2C1_Init();
    DHT11_Init();
    UART2_Init();
    
    // Test LEDs au démarrage
    for(int i = 0; i < 3; i++) {
        GPIOD->BSRR = LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN;
        delay_ms(200);
        GPIOD->BSRR = (uint32_t)(LED1_PIN | LED2_PIN | LED3_PIN | LED4_PIN) << 16;
        delay_ms(200);
    }
    
    // Initialisation ADXL345
    delay_ms(100);
    ADXL345_Init();
    delay_ms(100);
    ADXL345_Calibrate();
    delay_ms(100);
    
    char buffer[256];
    char x_str[8], y_str[8], z_str[8];
    uint32_t counter = 0;
    uint32_t last_dht_read = 0;
    uint32_t last_ldr_read = 0;
    
    UART2_SendString("========================================\r\n");
    UART2_SendString("SYSTEM:READY:SERVO_CONTROL:2_LDR_PHYSIQUES\r\n");
    UART2_SendString("LDR:PA4(North):PA5(South) SEULEMENT\r\n");
    UART2_SendString("LDR: Obscurité=FAIBLE Lumière=ÉLEVÉE\r\n");
    UART2_SendString("========================================\r\n");
    
    while(1) {
        LED_Feedback_Update();
        Servo_SetPosition(servo_position);
        
        // Lecture LDR toutes les secondes
        if(counter - last_ldr_read >= 5) {
            LDR_Read();
            last_ldr_read = counter;
        }
        
        ADXL345_ReadAcceleration();
        
        uint8_t dht_success = 0;
        if(counter % 10 == 0) {
            dht_success = DHT11_Read();
            last_dht_read = counter;
        }
        
        // Préparation données UART
        float_to_string(accel_x_g, x_str);
        float_to_string(accel_y_g, y_str);
        float_to_string(accel_z_g, z_str);
        
        char* p = buffer;
        
        // Format: "SEC XX X.XX Y.YY Z.ZZ TMP HUM LDR_N LDR_S LDR_E LDR_W SERVO:ROLL:PITCH:POS"
        *p++ = 'S'; *p++ = 'E'; *p++ = 'C'; *p++ = ' ';
        
        // Compteur
        if(counter < 10) {
            *p++ = '0'; *p++ = '0' + counter;
        } else if(counter < 100) {
            *p++ = '0' + (counter / 10);
            *p++ = '0' + (counter % 10);
        } else {
            *p++ = '0' + (counter / 100);
            *p++ = '0' + ((counter % 100) / 10);
            *p++ = '0' + (counter % 10);
        }
        *p++ = ' ';
        
        // Accéléromètre
        const char* src = x_str;
        while(*src) *p++ = *src++;
        *p++ = ' ';
        src = y_str;
        while(*src) *p++ = *src++;
        *p++ = ' ';
        src = z_str;
        while(*src) *p++ = *src++;
        *p++ = ' ';
        
        // DHT11
        if(dht_success) {
            if(dht11_temperature < 10) {
                *p++ = '0'; *p++ = '0' + dht11_temperature;
            } else {
                *p++ = '0' + (dht11_temperature / 10);
                *p++ = '0' + (dht11_temperature % 10);
            }
            *p++ = ' ';
            
            if(dht11_humidity < 10) {
                *p++ = '0'; *p++ = '0' + dht11_humidity;
            } else {
                *p++ = '0' + (dht11_humidity / 10);
                *p++ = '0' + (dht11_humidity % 10);
            }
        } else {
            *p++ = 'N'; *p++ = 'A'; *p++ = ' ';
            *p++ = 'N'; *p++ = 'A';
        }
        *p++ = ' ';
        
        // LDR North (4 digits) - SEUL LDR PHYSIQUE
        if(ldr_north_value < 10) {
            *p++ = '0'; *p++ = '0'; *p++ = '0'; *p++ = '0' + ldr_north_value;
        } else if(ldr_north_value < 100) {
            *p++ = '0'; *p++ = '0'; *p++ = '0' + (ldr_north_value / 10);
            *p++ = '0' + (ldr_north_value % 10);
        } else if(ldr_north_value < 1000) {
            *p++ = '0'; *p++ = '0' + (ldr_north_value / 100);
            *p++ = '0' + ((ldr_north_value % 100) / 10);
            *p++ = '0' + (ldr_north_value % 10);
        } else {
            *p++ = '0' + (ldr_north_value / 1000);
            *p++ = '0' + ((ldr_north_value % 1000) / 100);
            *p++ = '0' + ((ldr_north_value % 100) / 10);
            *p++ = '0' + (ldr_north_value % 10);
        }
        *p++ = ' ';
        
        // LDR South (4 digits) - SEUL LDR PHYSIQUE
        if(ldr_south_value < 10) {
            *p++ = '0'; *p++ = '0'; *p++ = '0'; *p++ = '0' + ldr_south_value;
        } else if(ldr_south_value < 100) {
            *p++ = '0'; *p++ = '0'; *p++ = '0' + (ldr_south_value / 10);
            *p++ = '0' + (ldr_south_value % 10);
        } else if(ldr_south_value < 1000) {
            *p++ = '0'; *p++ = '0' + (ldr_south_value / 100);
            *p++ = '0' + ((ldr_south_value % 100) / 10);
            *p++ = '0' + (ldr_south_value % 10);
        } else {
            *p++ = '0' + (ldr_south_value / 1000);
            *p++ = '0' + ((ldr_south_value % 1000) / 100);
            *p++ = '0' + ((ldr_south_value % 100) / 10);
            *p++ = '0' + (ldr_south_value % 10);
        }
        *p++ = ' ';
        
        // LDR East = 0 (NON CONNECTÉ)
        *p++ = '0'; *p++ = '0'; *p++ = '0'; *p++ = '0';
        *p++ = ' ';
        
        // LDR West = 0 (NON CONNECTÉ)
        *p++ = '0'; *p++ = '0'; *p++ = '0'; *p++ = '0';
        *p++ = ' ';
        
        // Servo
        *p++ = 'S'; *p++ = 'E'; *p++ = 'R'; *p++ = 'V'; *p++ = 'O'; *p++ = ':';
        
        // Roll
        if(target_roll < 0) {
            *p++ = '-';
            *p++ = '0' + (-target_roll / 10);
            *p++ = '0' + (-target_roll % 10);
        } else {
            *p++ = '0' + (target_roll / 10);
            *p++ = '0' + (target_roll % 10);
        }
        *p++ = ':';
        
        // Pitch
        if(target_pitch < 0) {
            *p++ = '-';
            *p++ = '0' + (-target_pitch / 10);
            *p++ = '0' + (-target_pitch % 10);
        } else {
            *p++ = '0' + (target_pitch / 10);
            *p++ = '0' + (target_pitch % 10);
        }
        *p++ = ':';
        
        // Position
        *p++ = '0' + (servo_position / 1000);
        *p++ = '0' + ((servo_position % 1000) / 100);
        *p++ = '0' + ((servo_position % 100) / 10);
        *p++ = '0' + (servo_position % 10);
        
        *p++ = '\r';
        *p++ = '\n';
        *p = 0;
        
        UART2_SendString(buffer);
        
        counter++;
        system_counter++;
        if(counter > 999) counter = 0;
        
        delay_ms(200);
    }
}