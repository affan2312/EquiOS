const User = require("../model/user.model");
const Events = require("../model/events.model");
const EventCategory = require("../model/event_category.model");
const EventResult = require("../model/event_result.model");

const { Op } = require("sequelize");

// Points system from the attached image.
// NOTE: Rank index is 1..5 (1st..5th).
const POINTS_BY_AGE_AND_HEIGHT = {
  Children: {
    70: [10, 5, 2, 1, 1],
    80: [14, 9, 6, 4, 3],
    90: [18, 13, 10, 8, 7],
    100: [21, 16, 13, 11, 10],
    105: [25, 20, 17, 15, 14],
  },
  Junior: {
    105: [14, 9, 6, 4, 3],
    110: [18, 13, 10, 8, 7],
    115: [21, 16, 13, 11, 10],
    120: [25, 20, 17, 15, 14],
  },
  Open: {
    120: [16, 11, 8, 6, 5],
    125: [19, 14, 11, 9, 8],
    130: [22, 17, 14, 12, 11],
    135: [25, 20, 17, 15, 14],
  },
};

const FEATURE_CLASS_POINTS = {
  Possession: [30, 25, 22, 20, 19],
  "4 Bar": [30, 25, 22, 20, 19],
  Knockout: [26, 21, 18, 16, 15],
  Relay: [26, 21, 18, 16, 15],
};

const parseYear = (value) => {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.getFullYear();
  }

  const str = String(value);
  const match = str.match(/(\d{4})/);
  if (!match) return null;
  const year = parseInt(match[1], 10);
  return Number.isNaN(year) ? null : year;
};

// Age is based on year comparison (DOB year vs current year), not month-based.
const getAgeGroup = (age) => {
  if (age == null) return null;
  if (age >= 10 && age <= 14) return "Children";
  if (age >= 15 && age <= 18) return "Junior";
  if (age >= 19) return "Open";
  return null;
};

const parseRank = (rank) => {
  if (rank == null) return null;
  const match = String(rank).match(/(\d+)/);
  if (!match) return null;
  const r = parseInt(match[1], 10);
  return Number.isNaN(r) ? null : r;
};

const parseHeightCm = (category) => {
  if (!category) return null;
  const s = String(category).trim().toLowerCase();

  // Examples: "1.10m" => 110, "120 cm" => 120
  const metersMatch = s.match(/(\d+(?:\.\d+)?)\s*m/);
  if (metersMatch) {
    const meters = parseFloat(metersMatch[1]);
    if (!Number.isNaN(meters)) return Math.round(meters * 100);
  }

  const cmMatch = s.match(/(\d+)\s*cm/);
  if (cmMatch) {
    const cm = parseInt(cmMatch[1], 10);
    return Number.isNaN(cm) ? null : cm;
  }

  // Fallback: extract last number (e.g., "120", or "height 120")
  const nums = s.match(/\d+/g);
  if (!nums || nums.length === 0) return null;
  const last = parseInt(nums[nums.length - 1], 10);
  return Number.isNaN(last) ? null : last;
};

const normalizeFeatureClassName = (name) => {
  if (!name) return null;
  const s = String(name).trim().toLowerCase();
  if (s.includes("possession")) return "Possession";
  if (s.includes("4 bar") || s.includes("4bar")) return "4 Bar";
  if (s.includes("knockout")) return "Knockout";
  if (s.includes("relay")) return "Relay";
  return null;
};

const getPointsFor = (ageGroup, heightCm, rankInt) => {
  const row = POINTS_BY_AGE_AND_HEIGHT?.[ageGroup]?.[heightCm];
  if (!row) return 0;
  if (rankInt == null) return 0;
  if (rankInt < 1 || rankInt > row.length) return 0;
  return row[rankInt - 1];
};

const getPointsForResult = (ageGroup, categoryName, rankInt) => {
  // Feature classes are awarded "all categories" (age independent).
  const featureClass = normalizeFeatureClassName(categoryName);
  if (featureClass) {
    const row = FEATURE_CLASS_POINTS[featureClass];
    if (!row) return 0;
    if (rankInt == null || rankInt < 1 || rankInt > row.length) return 0;
    return row[rankInt - 1];
  }

  const heightCm = parseHeightCm(categoryName);
  if (!ageGroup || heightCm == null) return 0;
  return getPointsFor(ageGroup, heightCm, rankInt);
};

const get_points_for_all_users_service = async (query = {}) => {
  const requestedYear = query.year ? parseInt(query.year, 10) : null;

  // Infer scoring year from the latest eligible event, because callers may not pass `year`.
  // This prevents "no results" when the current calendar year differs from event years in DB.
  const eligibleEvents = await Events.findAll({
    where: { as_sessional_pass: true },
  });

  const eventYears = eligibleEvents
    .map((e) => parseYear(e.event_date))
    .filter((y) => y != null);

  const year =
    requestedYear ??
    (eventYears.length ? Math.max(...eventYears) : new Date().getFullYear());

  // Eligible events with session pass for the scoring year.
  const eligibleEventIds = eligibleEvents
    .filter((e) => {
      const eventYear = parseYear(e.event_date);
      return eventYear == null || eventYear === year;
    })
    .map((e) => e.id?.toString())
    .filter(Boolean);

  if (eligibleEventIds.length === 0) {
    return {
      year,
      eligible_riders_count: 0,
      eligible_results_count: 0,
      categories: [
        { category: "Children", total_points: 0, riders: [] },
        { category: "Junior", total_points: 0, riders: [] },
        { category: "Open", total_points: 0, riders: [] },
      ],
    };
  }

  // All riders with active session pass (scored within their age group for the scoring year).
  const riders = await User.findAll({
    where: { as_sessional_pass: true },
    attributes: ["id", "name", "dob", "as_sessional_pass"],
  });

  const riderInfoById = new Map();
  const riderIds = [];
  for (const r of riders) {
    const birthYear = parseYear(r.dob);
    const age = birthYear == null ? null : year - birthYear;
    const age_group = getAgeGroup(age);
    if (!age_group) continue; // Ignore riders outside defined age buckets.
    riderInfoById.set(r.id?.toString(), { age_group, age });
    riderIds.push(r.id);
  }

  if (eligibleEventIds.length === 0 || riderIds.length === 0) {
    return {
      year,
      eligible_riders_count: riderIds.length,
      eligible_results_count: 0,
      categories: [
        { category: "Children", total_points: 0, riders: [] },
        { category: "Junior", total_points: 0, riders: [] },
        { category: "Open", total_points: 0, riders: [] },
      ],
    };
  }

  const eligibleCategories = await EventCategory.findAll({
    where: { event_id: eligibleEventIds },
    attributes: ["id", "event_id", "category"],
  });
  const categoryById = new Map(
    eligibleCategories.map((c) => [c.id?.toString(), c])
  );
  const eligibleCategoryIds = eligibleCategories
    .map((c) => c.id)
    .filter((id) => id != null);

  const results = await EventResult.findAll({
    where: {
      rider_id: { [Op.in]: riderIds },
      category_id: { [Op.in]: eligibleCategoryIds },
    },
  });

  const riderAggregates = new Map();
  for (const r of riders) {
    const info = riderInfoById.get(r.id?.toString());
    if (!info) continue;
    riderAggregates.set(r.id?.toString(), {
      rider_id: r.id,
      rider_name: r.name ?? null,
      dob: r.dob ?? null,
      age: info.age,
      age_group: info.age_group,
      total_points: 0,
      results: [],
    });
  }

  let eligibleResultsCount = 0;
  for (const res of results) {
    const riderIdStr = res.rider_id?.toString();
    const riderAgg = riderAggregates.get(riderIdStr);
    if (!riderAgg) continue;

    const category = categoryById.get(res.category_id?.toString());
    if (!category) continue;

    // Use `order` as placement if available; CSVs often store placement in `Order`
    // (sheet says final placement determines points).
    const placementInt = parseRank(res.rank);
    const points = getPointsForResult(
      riderAgg.age_group,
      category.category,
      placementInt
    );

    eligibleResultsCount += 1;
    riderAgg.total_points += points;
    riderAgg.results.push({
      event_id: category.event_id,
      category_name: category.category,
      rank: res.rank,
      // Backward-compatible key (previously `rank_int`).
      rank_int: placementInt,
      points,
    });
  }

  // Build final age buckets.
  const categories = {
    Children: { total_points: 0, riders: [] },
    Junior: { total_points: 0, riders: [] },
    Open: { total_points: 0, riders: [] },
  };

  for (const riderAgg of riderAggregates.values()) {
    const bucket = categories[riderAgg.age_group];
    if (!bucket) continue;
    bucket.total_points += riderAgg.total_points;
    bucket.riders.push(riderAgg);
  }

  // Sort riders by highest total points.
  for (const key of Object.keys(categories)) {
    categories[key].riders.sort((a, b) => b.total_points - a.total_points);
  }

  return {
    year,
    eligible_riders_count: riderAggregates.size,
    eligible_results_count: eligibleResultsCount,
    categories: [
      { category: "Children", ...categories.Children },
      { category: "Junior", ...categories.Junior },
      { category: "Open", ...categories.Open },
    ],
  };
};

module.exports = {
  get_points_for_all_users_service,
  parseYear,
  getAgeGroup,
};

