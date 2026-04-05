-- create database animac_DB;
-- use animac_DB;
-- USERS
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  is_admin BOOLEAN DEFAULT FALSE
);

-- MAIN ANIME INFO
CREATE TABLE animes (
  id SERIAL PRIMARY KEY,
  mal_id INTEGER UNIQUE,
  title VARCHAR(255) NOT NULL,
  synopsis TEXT,
  status VARCHAR(50),
  rating VARCHAR(50),
  score DECIMAL(3,2),
  rank INTEGER,
  popularity INTEGER,
  members INTEGER,
  favorites INTEGER,
  season VARCHAR(20),
  year INTEGER,
  trailer_url TEXT,
  cover_image TEXT,
  studio TEXT,
  source VARCHAR(100),
  episodes INTEGER,
  duration VARCHAR(50),
  aired_from TIMESTAMP,
  aired_to TIMESTAMP
);

-- GENRES
CREATE TABLE genres (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE
);

-- THEMES
CREATE TABLE themes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE
);

-- DEMOGRAPHICS
CREATE TABLE demographics (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE
);

-- MANY-TO-MANY RELATIONSHIPS
CREATE TABLE anime_genres (
  anime_id INTEGER NOT NULL,
  genre_id INTEGER NOT NULL,
  PRIMARY KEY (anime_id, genre_id),
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
);

CREATE TABLE anime_themes (
  anime_id INTEGER NOT NULL,
  theme_id INTEGER NOT NULL,
  PRIMARY KEY (anime_id, theme_id),
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  FOREIGN KEY (theme_id) REFERENCES themes(id) ON DELETE CASCADE
);

CREATE TABLE anime_demographics (
  anime_id INTEGER NOT NULL,
  demographic_id INTEGER NOT NULL,
  PRIMARY KEY (anime_id, demographic_id),
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  FOREIGN KEY (demographic_id) REFERENCES demographics(id) ON DELETE CASCADE
);

-- USER LIBRARY
CREATE TABLE user_library (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  anime_id INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'planned',
  personal_rating DECIMAL(3,1),
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, anime_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

-- REVIEWS
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  anime_id INTEGER NOT NULL,
  rating DECIMAL(3,1) NOT NULL CHECK (rating >= 0 AND rating <= 10),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

-- RECOMMENDATIONS
CREATE TABLE recommendations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  anime_id INTEGER NOT NULL,
  reason TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);
