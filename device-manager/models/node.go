package models

import (
	"time"
)

type NodeMetadata struct {
	NodeID      int       `json:"node_id" gorm:"primaryKey"`
	Floor       int       `json:"floor"`
	Type        string    `json:"type"` // NORMAL, STAIR
	X           float64   `json:"x"`
	Y           float64   `json:"y"`
	IsActive    bool      `json:"is_active" gorm:"default:true"`
	LastUpdated time.Time `json:"last_updated" gorm:"autoUpdateTime"`
}

// Bảng chứa dữ liệu lịch sử từ Rust ghi vào
type Payload struct {
	Timestamp   int64   `json:"timestamp" gorm:"index"`
	Temperature float64 `json:"temperature"`
	Smoke       float64 `json:"smoke"`
	Flame       bool    `json:"flame"`
	NodeID      int     `json:"node_id" gorm:"index"`
	Battery     int     `json:"battery"`
	Status      int     `json:"status"` // 0=ALIVE, 1=WARNING, 2=FIRE, 3=DEAD
}
