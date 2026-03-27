-- =====================================
-- STRAYHAVEN DATABASE
-- =====================================

DROP DATABASE IF EXISTS strayhaven;
CREATE DATABASE strayhaven;
USE strayhaven;

-- =====================================
-- USERS
-- =====================================

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin','volunteer','vet') DEFAULT 'user',
  phone VARCHAR(30),
  profile_photo VARCHAR(500),
  account_status ENUM('active','blocked') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- SHELTERS
-- =====================================

CREATE TABLE shelters (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(190) NOT NULL,
  shelter_type ENUM('shelter','clinic','hospital') DEFAULT 'shelter',
  address VARCHAR(255) NOT NULL,
  city VARCHAR(120),
  phone VARCHAR(30),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- ANIMALS
-- =====================================

CREATE TABLE animals (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120),
  species ENUM('dog','cat','other') DEFAULT 'other',
  breed VARCHAR(120),
  sex ENUM('male','female','unknown') DEFAULT 'unknown',
  approx_age_months INT,
  color VARCHAR(120),
  condition_status VARCHAR(120),
  rescue_status ENUM('reported','rescued','in_treatment','adopted','sheltered') DEFAULT 'reported',
  is_available_for_adoption BOOLEAN DEFAULT TRUE,
  shelter_id BIGINT,
  photo_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (shelter_id)
  REFERENCES shelters(id)
  ON DELETE SET NULL
);

-- =====================================
-- RESCUE REPORTS
-- =====================================

CREATE TABLE rescue_reports (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  reporter_id BIGINT NOT NULL,
  animal_id BIGINT,
  assigned_volunteer BIGINT,
  urgency ENUM('low','medium','high','emergency') DEFAULT 'medium',
  description TEXT,
  location_text VARCHAR(255),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  photo_url VARCHAR(500),
  report_status ENUM('new','dispatched','rescued','closed') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (reporter_id)
  REFERENCES users(id)
  ON DELETE CASCADE,

  FOREIGN KEY (animal_id)
  REFERENCES animals(id)
  ON DELETE SET NULL,

  FOREIGN KEY (assigned_volunteer)
  REFERENCES users(id)
  ON DELETE SET NULL
);

-- =====================================
-- VETS DIRECTORY
-- =====================================

CREATE TABLE vets (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(190) NOT NULL,
  vet_type ENUM('vet_clinic','clinic','hospital','other') DEFAULT 'vet_clinic',
  address VARCHAR(255) NOT NULL,
  city VARCHAR(120),
  phone VARCHAR(30),
  email VARCHAR(190),
  website VARCHAR(255),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- MEDICAL RECORDS
-- =====================================

CREATE TABLE medical_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  animal_id BIGINT NOT NULL,
  vet_user_id BIGINT,
  diagnosis TEXT,
  treatment TEXT,
  medications TEXT,
  report_file_url VARCHAR(500),
  visit_date DATE,
  next_followup_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (animal_id)
  REFERENCES animals(id)
  ON DELETE CASCADE,

  FOREIGN KEY (vet_user_id)
  REFERENCES users(id)
  ON DELETE SET NULL
);

-- =====================================
-- ADOPTION REQUESTS
-- =====================================

CREATE TABLE adoptions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  animal_id BIGINT NOT NULL,
  message TEXT,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(user_id, animal_id),

  FOREIGN KEY (user_id)
  REFERENCES users(id)
  ON DELETE CASCADE,

  FOREIGN KEY (animal_id)
  REFERENCES animals(id)
  ON DELETE CASCADE
);

-- =====================================
-- DONATIONS
-- =====================================

CREATE TABLE donations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  animal_id BIGINT,
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(60) NOT NULL,
  reference_code VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id)
  REFERENCES users(id)
  ON DELETE CASCADE,

  FOREIGN KEY (animal_id)
  REFERENCES animals(id)
  ON DELETE SET NULL
);

-- =====================================
-- VOLUNTEER TASKS
-- =====================================

CREATE TABLE volunteer_tasks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(190) NOT NULL,
  description TEXT,
  location_text VARCHAR(255),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  task_status ENUM('open','assigned','completed','cancelled') DEFAULT 'open',
  assigned_to BIGINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (assigned_to)
  REFERENCES users(id)
  ON DELETE SET NULL
);

-- =====================================
-- INDEXES FOR PERFORMANCE
-- =====================================

CREATE INDEX idx_animals_species
ON animals(species);

CREATE INDEX idx_animals_status
ON animals(rescue_status);

CREATE INDEX idx_rescue_location
ON rescue_reports(latitude, longitude);

CREATE INDEX idx_vets_city
ON vets(city);