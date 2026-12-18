CREATE DATABASE IF NOT EXISTS mailflow;

USE mailflow;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS emails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    scheduled_at DATETIME(3) NOT NULL,
    sent_at DATETIME(3),
    status ENUM(
        'scheduled',
        'processing',
        'sent',
        'failed'
    ) DEFAULT 'scheduled',
    error_message TEXT,
    preview_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_status_schedule (status, scheduled_at),
    INDEX idx_user_status (user_id, status)
);