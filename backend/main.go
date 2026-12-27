package main

import (
	"fmt"
	"log"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
)

type Booking struct {
	ID            string `json:"id"`
	Date          string `json:"date"`
	Time          string `json:"time"`
	Court         string `json:"court"`
	Name          string `json:"name"`
	Phone         string `json:"phone"`
	PaymentMethod string `json:"paymentMethod"`
	Price         int    `json:"price"`
	Status        string `json:"status"`
	CreatedAt     string `json:"createdAt"`
}

var (
	bookings []Booking
	mu       sync.Mutex
)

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
		AllowMethods: "GET,POST,PATCH,OPTIONS",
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

	app.Get("/api/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"ok": true})
	})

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
		if strings.TrimSpace(payload.Name) == "" || strings.TrimSpace(payload.Phone) == "" {
			return c.Status(400).JSON(fiber.Map{"message": "name dan phone wajib diisi"})
		}

		mu.Lock()
		for _, b := range bookings {
			if b.Date == payload.Date && b.Time == payload.Time && b.Court == payload.Court && b.Status != "Cancelled" {
				mu.Unlock()
				return c.Status(409).JSON(fiber.Map{"message": "Slot sudah dibooking"})
			}
		}
		payload.ID = fmt.Sprintf("BOOK-%d", time.Now().UnixNano())
		payload.Status = "Lunas"
		payload.CreatedAt = time.Now().Format(time.RFC3339)
		bookings = append([]Booking{*payload}, bookings...)
		data := *payload
		mu.Unlock()

		return c.JSON(fiber.Map{
			"message": "Booking confirmed",
			"data":    data,
		})
	})

	app.Get("/api/bookings", func(c *fiber.Ctx) error {
		q := strings.ToLower(strings.TrimSpace(c.Query("q")))
		mu.Lock()
		out := make([]Booking, 0, len(bookings))
		for _, b := range bookings {
			if q == "" ||
				strings.Contains(strings.ToLower(b.ID), q) ||
				strings.Contains(strings.ToLower(b.Phone), q) ||
				strings.Contains(strings.ToLower(b.Name), q) {
				out = append(out, b)
			}
		}
		mu.Unlock()
		return c.JSON(fiber.Map{"data": out})
	})

	app.Patch("/api/bookings/:id/status", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Status string `json:"status"`
		}
		if err := c.BodyParser(&body); err != nil {
			return c.Status(400).JSON(fiber.Map{"message": "Invalid request body"})
		}
		status := strings.TrimSpace(body.Status)
		if status != "Pending" && status != "Lunas" && status != "Check-in" && status != "Cancelled" {
			return c.Status(400).JSON(fiber.Map{"message": "Status tidak valid"})
		}
		mu.Lock()
		for i := range bookings {
			if bookings[i].ID == id {
				bookings[i].Status = status
				updated := bookings[i]
				mu.Unlock()
				return c.JSON(fiber.Map{"data": updated})
			}
		}
		mu.Unlock()
		return c.Status(404).JSON(fiber.Map{"message": "Booking tidak ditemukan"})
	})

	port := getenv("PORT", "8080")
	log.Printf("Server running on port %s (allowed origins: %s)\n", port, allowedOrigins)
	log.Fatal(app.Listen(":" + port))
}
