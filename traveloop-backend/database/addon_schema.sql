-- Traveloop Add-On Schema
-- Run this in MySQL Workbench AFTER the main schema.sql

USE traveloop;

-- Global activities catalog (different from trip stop activities)
CREATE TABLE IF NOT EXISTS activity_catalog (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  type ENUM('sightseeing','food_tour','adventure','culture','shopping') NOT NULL,
  cost DECIMAL(10,2) DEFAULT 0,
  duration VARCHAR(50),
  city VARCHAR(100),
  image_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trip-activity join table
CREATE TABLE IF NOT EXISTS trip_activity_catalog (
  id INT AUTO_INCREMENT PRIMARY KEY,
  trip_id INT NOT NULL,
  activity_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
  FOREIGN KEY (activity_id) REFERENCES activity_catalog(id) ON DELETE CASCADE
);

-- Add is_active to users if not exists
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- Seed sample catalog activities
INSERT INTO activity_catalog (name, description, type, cost, duration, city, image_url) VALUES
('Eiffel Tower Visit', 'Iconic iron tower with panoramic city views', 'sightseeing', 25, '2-4hr', 'Paris', 'https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=400&q=80'),
('Tokyo Food Tour', 'Street food walk through Shibuya and Shinjuku', 'food_tour', 45, 'Half Day', 'Tokyo', 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&q=80'),
('Bali Rafting', 'White water rafting through rice terraces', 'adventure', 35, 'Half Day', 'Bali', 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?w=400&q=80'),
('Colosseum Tour', 'Guided tour of ancient Roman amphitheatre', 'culture', 20, '<2hr', 'Rome', 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&q=80'),
('Bangkok Night Market', 'Shopping and street food at Chatuchak', 'shopping', 10, '2-4hr', 'Bangkok', 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=400&q=80'),
('Louvre Museum', 'World famous art museum in Paris', 'culture', 17, '2-4hr', 'Paris', 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400&q=80'),
('Santorini Sunset', 'Watch the famous sunset from Oia village', 'sightseeing', 0, '<2hr', 'Santorini', 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80'),
('Barcelona Tapas Tour', 'Guided tapas and wine tasting tour', 'food_tour', 55, 'Half Day', 'Barcelona', 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&q=80'),
('Dubai Desert Safari', 'Dune bashing and camel riding in the desert', 'adventure', 75, 'Full Day', 'Dubai', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=80'),
('Amsterdam Canal Cruise', 'Scenic boat tour through historic canals', 'sightseeing', 18, '<2hr', 'Amsterdam', 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=400&q=80');
