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

type NodeStatus struct {
	NodeID      int       `json:"node_id" gorm:"primaryKey"`
	Temperature float64   `json:"temperature"`
	Smoke       float64   `json:"smoke"`
	Flame       bool      `json:"flame"`
	Battery     int       `json:"battery"`
	Status      int       `json:"status"` // 1 = OK, 3 = DEAD
	Timestamp   int64     `json:"timestamp"`
}
