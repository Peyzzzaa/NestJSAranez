-- I added civil status, so I can know their life and I also added age to know how old they are
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(200) NOT NULL,
  birthdate DATE NOT NULL,
  age INT AS (TIMESTAMPDIFF(YEAR, birthdate, CURDATE())) STORED,
  civil_status ENUM('single','married','widowed','divorced') NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

 
CREATE TABLE IF NOT EXISTS positions (
  position_id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  position_code VARCHAR(100) NOT NULL,
  position_name VARCHAR(300) NOT NULL,
  id INT NOT NULL,
  FOREIGN KEY (id) REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
