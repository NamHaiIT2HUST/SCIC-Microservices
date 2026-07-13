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
	godotenv.Load()
	db.ConnectDB()

	app := fiber.New()
	internal := app.Group("/internal")

	// Get latest payload for all nodes
	internal.Get("/nodes", func(c *fiber.Ctx) error {
		latestPayloads := []models.Payload{}
		
		// Dùng Raw SQL để lấy bản ghi mới nhất của từng node
		query := `
			SELECT DISTINCT ON (node_id) *
			FROM payloads
			ORDER BY node_id, timestamp DESC
		`
		if err := db.DB.Raw(query).Scan(&latestPayloads).Error; err != nil {
			return c.Status(500).JSON(fiber.Map{"error": err.Error()})
		}

		if latestPayloads == nil {
			latestPayloads = []models.Payload{}
		}

		return c.JSON(latestPayloads)
	})

	internal.Get("/nodes/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var payload models.Payload
		// Lấy bản ghi mới nhất của node ID
		if err := db.DB.Where("node_id = ?", id).Order("timestamp desc").First(&payload).Error; err != nil {
			return c.Status(404).JSON(fiber.Map{"error": "Node not found"})
		}
		return c.JSON(payload)
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "3001"
	}

	log.Printf("Device Manager running on port %s", port)
	log.Fatal(app.Listen(":" + port))
}
