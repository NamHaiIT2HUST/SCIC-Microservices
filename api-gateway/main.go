package main

import (
	"log"
	"os"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/proxy"
	"github.com/joho/godotenv"
)

func main() {
	godotenv.Load()

	app := fiber.New()

	// Setup CORS for React frontend
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowHeaders: "Origin, Content-Type, Accept",
	}))

	deviceManagerURL := os.Getenv("DEVICE_MANAGER_URL")
	if deviceManagerURL == "" {
		deviceManagerURL = "http://localhost:3001"
	}

	api := app.Group("/api")

	// Forward /api/status to device-manager
	api.Get("/status", func(c *fiber.Ctx) error {
		url := deviceManagerURL + "/internal/nodes"
		agent := fiber.Get(url)
		statusCode, body, errs := agent.Bytes()
		
		if len(errs) > 0 {
			// Nếu device-manager sập, trả về mảng rỗng để không bị chết Web
			return c.Status(200).JSON([]interface{}{})
		}
		
		c.Set("Content-Type", "application/json")
		return c.Status(statusCode).Send(body)
	})

	// Mocking other APIs until Rust engine is integrated completely
	api.Get("/fire/status", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"has_fire": false,
			"fire_nodes": []interface{}{},
		})
	})

	api.Get("/evacuate/all", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"paths": []interface{}{},
		})
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("API Gateway running on port %s", port)
	log.Fatal(app.Listen(":" + port))
}
