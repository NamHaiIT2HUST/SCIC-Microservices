package db

import (
	"log"
	"os"
	"time"

	"device-manager/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		// Default local DSN
		dsn = "host=localhost user=root password=rootpassword dbname=fireguard_db port=5432 sslmode=disable"
	}

	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database!", err)
	}

	log.Println("Database connection successfully opened")

	// Migrate the schema (Tạo bảng node_metadata và payloads)
	err = database.AutoMigrate(&models.NodeMetadata{}, &models.Payload{})
	if err != nil {
		log.Fatal("Failed to auto migrate database!", err)
	}

	// Seed some initial data if empty
	var count int64
	database.Model(&models.NodeMetadata{}).Count(&count)
	if count == 0 {
		for i := 1; i <= 20; i++ {
			database.Create(&models.NodeMetadata{
				NodeID: i,
				Floor:  1,
				Type:   "NORMAL",
			})
			
			// Ghi 1 bản ghi Payload mẫu
			database.Create(&models.Payload{
				Timestamp:   time.Now().UnixMilli(),
				Temperature: 28.5,
				Smoke:       12.0,
				Flame:       false,
				NodeID:      i,
				Battery:     100,
				Status:      0, // ALIVE
			})
		}
	}

	DB = database
}
