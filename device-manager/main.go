package main

import (
	"log"
	"os"

	"device-manager/db"
	"device-manager/models"

	"github.com/gofiber/fiber/v2"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env if it exists
	godotenv.Load()

	// Connect Database
	db.ConnectDB()

	// Setup Fiber App
	app := fiber.New()

	// Internal APIs
	internal := app.Group("/internal")

	// Get all nodes metadata and status
	internal.Get("/nodes", func(c *fiber.Ctx) error {
		var metadata []models.NodeMetadata
		if err := db.DB.Find(&metadata).Error; err != nil {
			return c.Status(500).JSON(fiber.Map{"error": err.Error()})
		}

		var statuses []models.NodeStatus
		if err := db.DB.Find(&statuses).Error; err != nil {
			return c.Status(500).JSON(fiber.Map{"error": err.Error()})
		}

		// Combine them or just return statuses for now (as the frontend only reads status)
		// Usually we'd map them together, but let's just return the statuses
		return c.JSON(statuses)
	})

	// Get a single node
	internal.Get("/nodes/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var status models.NodeStatus
		if err := db.DB.First(&status, id).Error; err != nil {
			return c.Status(404).JSON(fiber.Map{"error": "Node not found"})
		}
		return c.JSON(status)
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "3001"
	}

	log.Printf("Device Manager running on port %s", port)
	log.Fatal(app.Listen(":" + port))
}
