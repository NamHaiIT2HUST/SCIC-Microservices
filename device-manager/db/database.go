package db

import (
	"log"
	"os"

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

	// Migrate the schema
	err = database.AutoMigrate(&models.NodeMetadata{}, &models.NodeStatus{})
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
			database.Create(&models.NodeStatus{
				NodeID:      i,
				Temperature: 25.0,
				Smoke:       15.0,
				Flame:       false,
				Battery:     100,
				Status:      1,
				Timestamp:   0,
			})
		}
	}

	DB = database
}
