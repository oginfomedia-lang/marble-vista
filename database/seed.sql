-- Marble Vista Seed Data
-- Run AFTER schema.sql

USE marble_vista;

-- ─────────────────────────────────────────────
-- Roles
-- ─────────────────────────────────────────────
INSERT IGNORE INTO roles (name, description) VALUES
  ('superadmin', 'Full access to all features'),
  ('admin', 'Standard admin access');

-- ─────────────────────────────────────────────
-- Default superadmin user
-- Password: Admin@123  (bcrypt hash below)
-- CHANGE THIS PASSWORD after first login
-- ─────────────────────────────────────────────
INSERT IGNORE INTO users (role_id, name, email, password_hash) VALUES
  (1, 'Super Admin', 'admin@marblevista.com',
   '$2b$12$6lrMb4BaXLfPhelrWqGefOkRYIVj8poG11fp4XOL/fujEFFcmPvre');

-- ─────────────────────────────────────────────
-- Categories
-- ─────────────────────────────────────────────
INSERT IGNORE INTO categories (name, slug, description, sort_order) VALUES
  ('Marble',          'marble',          'Natural marble stones for flooring and walls', 1),
  ('Granite',         'granite',         'Durable granite for countertops and floors',   2),
  ('Vitrified Tiles', 'vitrified-tiles', 'High-gloss vitrified tiles for modern spaces', 3),
  ('Ceramic Tiles',   'ceramic-tiles',   'Classic ceramic tiles for all surfaces',       4),
  ('Porcelain Tiles', 'porcelain-tiles', 'Premium porcelain tiles for luxury interiors', 5),
  ('Wall Tiles',      'wall-tiles',      'Decorative tiles designed for wall surfaces',  6),
  ('Floor Tiles',     'floor-tiles',     'Heavy-duty tiles for floor applications',      7),
  ('Natural Stone',   'natural-stone',   'Handpicked natural stones from quarries',      8);
