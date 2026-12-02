require('dotenv').config();
const { sequelize } = require('../models');

async function run() {
  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      \`key\` VARCHAR(100) NOT NULL PRIMARY KEY,
      \`value\` TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await sequelize.query(`
    INSERT IGNORE INTO site_settings (\`key\`, \`value\`) VALUES
    ('phone', '+91 98765 43210'),
    ('email', 'info@marblevista.com'),
    ('address', '14, Industrial Area, Sector 7, New Delhi – 110045'),
    ('hours', 'Mon–Sat: 10AM – 7PM'),
    ('whatsapp', ''),
    ('instagram', ''),
    ('facebook', '')
  `);

  console.log('site_settings table created and seeded.');
  process.exit(0);
}

run().catch((e) => { console.error(e.message); process.exit(1); });
