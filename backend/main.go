package main

import (
	"fmt"
	"log"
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
	Status string `json:"status"`
}

var bookings []Booking

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func main() {
	app := fiber.New()

	allowedOrigins := getenv("ALLOWED_ORIGINS", "http://localhost:3000")
	app.Use(cors.New(cors.Config{
		AllowOrigins: allowedOrigins,
		AllowHeaders: "Origin, Content-Type, Accept",
	}))

	// Database config (ready for real DB integration)
	dbURL := os.Getenv("DATABASE_URL")
	dbHost := os.Getenv("DB_HOST")
	dbName := os.Getenv("DB_NAME")
	if dbURL != "" {
		log.Println("DATABASE_URL terdeteksi (koneksi DB belum diaktifkan pada build ini).")
	} else if dbHost != "" || dbName != "" {
		log.Printf("DB config terdeteksi: host=%s db=%s (koneksi DB belum diaktifkan pada build ini).", dbHost, dbName)
	} else {
		log.Println("DB belum dikonfigurasi, menggunakan penyimpanan in-memory sementara.")
	}

	app.Get("/api/slots", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"courts": []string{"Court 1 (Karpet Vinyl BWF)", "Court 2 (Karpet Vinyl BWF)", "Court 3 (Lantai Parquet Kayu)", "Court 4 (VIP Vinyl + LED Anti-Silau)"},
			"times":  []string{"08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"},
		})
	})

	app.Post("/api/book", func(c *fiber.Ctx) error {
		payload := new(Booking)
		if err := c.BodyParser(payload); err != nil {
			return c.Status(400).JSON(fiber.Map{"message": "Invalid request body"})
		}
		if payload.Date == "" || payload.Time == "" || payload.Court == "" {
			return c.Status(400).JSON(fiber.Map{"message": "date, time, dan court wajib diisi"})
		}

		payload.ID = fmt.Sprintf("BOOK-%d", time.Now().Unix())
		payload.Status = "PAID"
		bookings = append(bookings, *payload)

		return c.JSON(fiber.Map{
			"message": "Booking confirmed",
			"data":    payload,
		})
	})

	port := getenv("PORT", "8080")
	log.Printf("Server running on port %s (allowed origins: %s)\n", port, allowedOrigins)
	log.Fatal(app.Listen(":" + port))
}
