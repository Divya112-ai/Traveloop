-- Traveloop Seed Data
-- Run this AFTER schema.sql

USE traveloop;

-- Seed cities
INSERT INTO cities (name, country, region, cost_index, popularity, image_url) VALUES
('Paris', 'France', 'Europe', 3.5, 98, 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=80'),
('Tokyo', 'Japan', 'Asia', 3.2, 95, 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80'),
('Bali', 'Indonesia', 'Asia', 1.5, 90, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80'),
('New York', 'USA', 'North America', 4.5, 92, 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&q=80'),
('Rome', 'Italy', 'Europe', 3.0, 88, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&q=80'),
('Bangkok', 'Thailand', 'Asia', 1.2, 87, 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=400&q=80'),
('Barcelona', 'Spain', 'Europe', 2.8, 85, 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&q=80'),
('Dubai', 'UAE', 'Middle East', 4.0, 89, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=80'),
('London', 'UK', 'Europe', 4.8, 91, 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400&q=80'),
('Amsterdam', 'Netherlands', 'Europe', 3.6, 83, 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=400&q=80');

-- Optional: create a test admin user
-- Password is: admin123  (bcrypt hash below)
-- INSERT INTO users (name, email, password_hash, role) VALUES
-- ('Admin', 'admin@traveloop.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
