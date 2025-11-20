CREATE DATABASE IF NOT EXISTS geocontrol_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'geocontrol_user'@'%' IDENTIFIED BY 'secret';
GRANT ALL PRIVILEGES ON geocontrol_db.* TO 'geocontrol_user'@'%';
FLUSH PRIVILEGES;

USE geocontrol_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL
);

INSERT INTO users (username, password)
VALUES ('geocontrol_user', 'secret')
ON DUPLICATE KEY UPDATE username='geocontrol_user', password='secret';