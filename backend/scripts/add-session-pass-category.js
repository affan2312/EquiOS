/**
 * Adds `category` to equios_session_pass (PostgreSQL).
 *
 * Usage (from repo root):
 *   node scripts/add-session-pass-category.js
 *
 * Optional backfill from rider DOB (same buckets as session_pass.service):
 *   BACKFILL_CATEGORY=1 node scripts/add-session-pass-category.js
 */

const sequelize = require("../helper/database");

const VALID_CATEGORIES = ["Children", "Junior", "Open"];

const getAgeGroup = (age) => {
  if (age <= 12) return "Children";
  if (age <= 18) return "Junior";
  if (age >= 19) return "Open";
  return null;
};

const parseYear = (dob) => {
  if (!dob) return null;
  const y = new Date(dob).getFullYear();
  return Number.isNaN(y) ? null : y;
};

const addCategoryColumn = async () => {
  await sequelize.query(`
    ALTER TABLE equios_session_pass
    ADD COLUMN IF NOT EXISTS category VARCHAR(50);
  `);

  await sequelize.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'equios_session_pass_category_check'
      ) THEN
        ALTER TABLE equios_session_pass
        ADD CONSTRAINT equios_session_pass_category_check
        CHECK (category IS NULL OR category IN ('Children', 'Junior', 'Open'));
      END IF;
    END $$;
  `);
};

const backfillCategoryFromRiderDob = async () => {
  const year = new Date().getFullYear();
  const [rows] = await sequelize.query(`
    SELECT sp.id, u.dob
    FROM equios_session_pass sp
    JOIN equios_user u ON u.id = sp.rider_id
    WHERE sp.category IS NULL AND u.dob IS NOT NULL;
  `);

  for (const row of rows) {
    const birthYear = parseYear(row.dob);
    if (birthYear == null) continue;
    const ageGroup = getAgeGroup(year - birthYear);
    if (!ageGroup || !VALID_CATEGORIES.includes(ageGroup)) continue;
    await sequelize.query(
      `UPDATE equios_session_pass SET category = :category WHERE id = :id`,
      { replacements: { category: ageGroup, id: row.id } }
    );
  }
};

const run = async () => {
  try {
    await sequelize.authenticate();
    console.log("Connected. Adding category column...");
    await addCategoryColumn();

    if (process.env.BACKFILL_CATEGORY === "1") {
      console.log("Backfilling category from rider DOB...");
      await backfillCategoryFromRiderDob();
    }

    console.log("Done. category column is on equios_session_pass.");
  } catch (err) {
    console.error("Migration failed:", err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

run();
