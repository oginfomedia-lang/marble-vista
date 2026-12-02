-- Marble Vista Database Schema
-- Run this file once in MySQL Workbench against the marble_vista database

USE marble_vista;

-- ─────────────────────────────────────────────
-- 1. roles
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
  id          TINYINT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name        VARCHAR(50)         NOT NULL,
  description VARCHAR(255)        NULL,
  created_at  TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 2. users
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  role_id       TINYINT UNSIGNED  NOT NULL,
  name          VARCHAR(100)      NOT NULL,
  email         VARCHAR(150)      NOT NULL,
  password_hash VARCHAR(255)      NOT NULL,
  is_active     TINYINT(1)        NOT NULL DEFAULT 1,
  last_login    DATETIME          NULL,
  created_at    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role_id (role_id),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 3. categories
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  parent_id   INT UNSIGNED  NULL,
  name        VARCHAR(100)  NOT NULL,
  slug        VARCHAR(120)  NOT NULL,
  description TEXT          NULL,
  image_url   VARCHAR(500)  NULL,
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  sort_order  SMALLINT      NOT NULL DEFAULT 0,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_slug (slug),
  KEY idx_categories_parent (parent_id),
  CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 4. products
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id             INT UNSIGNED                           NOT NULL AUTO_INCREMENT,
  category_id    INT UNSIGNED                           NOT NULL,
  sku            VARCHAR(50)                            NOT NULL,
  name           VARCHAR(200)                           NOT NULL,
  slug           VARCHAR(220)                           NOT NULL,
  description    TEXT                                   NULL,
  price_per_sqft DECIMAL(10,2)                          NOT NULL,
  unit           ENUM('sqft','box','slab','piece')      NOT NULL DEFAULT 'sqft',
  finish         VARCHAR(100)                           NULL,
  material       VARCHAR(100)                           NULL,
  thickness_mm   DECIMAL(5,2)                           NULL,
  length_cm      DECIMAL(7,2)                           NULL,
  width_cm       DECIMAL(7,2)                           NULL,
  texture_url    VARCHAR(500)                           NULL,
  is_active      TINYINT(1)                             NOT NULL DEFAULT 1,
  is_featured    TINYINT(1)                             NOT NULL DEFAULT 0,
  created_at     TIMESTAMP                              NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP                              NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_sku (sku),
  UNIQUE KEY uq_products_slug (slug),
  KEY idx_products_category (category_id),
  KEY idx_products_active (is_active),
  KEY idx_products_featured (is_featured),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 5. product_images
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_images (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  product_id  INT UNSIGNED  NOT NULL,
  image_url   VARCHAR(500)  NOT NULL,
  public_id   VARCHAR(255)  NULL,
  alt_text    VARCHAR(255)  NULL,
  sort_order  SMALLINT      NOT NULL DEFAULT 0,
  is_primary  TINYINT(1)    NOT NULL DEFAULT 0,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_product_images_product (product_id),
  CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 6. inventory
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory (
  id                   INT UNSIGNED                      NOT NULL AUTO_INCREMENT,
  product_id           INT UNSIGNED                      NOT NULL,
  quantity             DECIMAL(10,2)                     NOT NULL DEFAULT 0.00,
  unit                 ENUM('sqft','box','slab','piece') NOT NULL DEFAULT 'sqft',
  low_stock_threshold  DECIMAL(10,2)                     NOT NULL DEFAULT 50.00,
  updated_at           TIMESTAMP                         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_inventory_product (product_id),
  CONSTRAINT fk_inventory_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
  CONSTRAINT chk_inventory_quantity CHECK (quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 7. stock_transactions
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_transactions (
  id               INT UNSIGNED                    NOT NULL AUTO_INCREMENT,
  product_id       INT UNSIGNED                    NOT NULL,
  type             ENUM('add','reduce','adjustment') NOT NULL,
  quantity         DECIMAL(10,2)                   NOT NULL,
  quantity_before  DECIMAL(10,2)                   NOT NULL,
  quantity_after   DECIMAL(10,2)                   NOT NULL,
  notes            TEXT                            NULL,
  created_by       INT UNSIGNED                    NOT NULL,
  created_at       TIMESTAMP                       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_stock_tx_product (product_id),
  KEY idx_stock_tx_created_by (created_by),
  KEY idx_stock_tx_created_at (created_at),
  CONSTRAINT fk_stock_tx_product FOREIGN KEY (product_id) REFERENCES products (id),
  CONSTRAINT fk_stock_tx_user FOREIGN KEY (created_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 8. enquiries
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS enquiries (
  id          INT UNSIGNED                                      NOT NULL AUTO_INCREMENT,
  product_id  INT UNSIGNED                                      NULL,
  name        VARCHAR(100)                                      NOT NULL,
  phone       VARCHAR(20)                                       NOT NULL,
  email       VARCHAR(150)                                      NULL,
  message     TEXT                                              NULL,
  status      ENUM('new','in_progress','resolved','closed')    NOT NULL DEFAULT 'new',
  created_at  TIMESTAMP                                         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP                                         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_enquiries_product (product_id),
  KEY idx_enquiries_status (status),
  KEY idx_enquiries_created_at (created_at),
  CONSTRAINT fk_enquiries_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────
-- 9. enquiry_notes
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS enquiry_notes (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  enquiry_id  INT UNSIGNED  NOT NULL,
  user_id     INT UNSIGNED  NOT NULL,
  note        TEXT          NOT NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_enquiry_notes_enquiry (enquiry_id),
  KEY idx_enquiry_notes_user (user_id),
  CONSTRAINT fk_enquiry_notes_enquiry FOREIGN KEY (enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE,
  CONSTRAINT fk_enquiry_notes_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
