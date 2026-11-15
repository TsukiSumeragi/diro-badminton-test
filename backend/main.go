package main

import (
	"fmt"
	"os"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
)

type Booking struct {
	ID     string `json:"id"`
	Date   string `json:"date"`
	Time   string `json:"time"`
	Court  string `json:"court"`
	Status string `json:"status"` // "Paid"
}

var bookings []Booking

func main() {
	app := fiber.New()

	// 1. Setup CORS agar Frontend bisa akses
	allowedOrigins := os.Getenv("ALLOWED_ORIGINS")
	if allowedOrigins == "" {
		allowedOrigins = "http://localhost:3000"
	}
	app.Use(cors.New(cors.Config{
		AllowOrigins: allowedOrigins,
		AllowHeaders: "Origin, Content-Type, Accept",
	}))

	// 2. API Get Availability (Mock Data)
	app.Get("/api/slots", func(c *fiber.Ctx) error {
		// Ceritanya mengembalikan slot yang tersedia
		return c.JSON(fiber.Map{
			"courts": []string{"Court A (Premium)", "Court B (Standard)", "Court C (Economy)"},
			"times":  []string{"09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "19:00", "20:00"},
		})
	})

	// 3. API Create Booking + Payment Sim
	app.Post("/api/book", func(c *fiber.Ctx) error {
		payload := new(Booking)
		if err := c.BodyParser(payload); err != nil {
			return c.Status(400).SendString(err.Error())
		}

		// Simulasi simpan ke database
		payload.ID = fmt.Sprintf("BOOK-%d", time.Now().Unix())
		payload.Status = "PAID" // Anggap payment gateway sukses
		bookings = append(bookings, *payload)

		return c.JSON(fiber.Map{
			"message": "Payment successful & Booking confirmed",
			"data":    payload,
		})
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	fmt.Printf("Server running on port %s (allowed origins: %s)\n", port, allowedOrigins)
	app.Listen(":" + port)
}