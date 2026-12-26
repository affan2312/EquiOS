const SessionPass = require("../model/session_pass.model");
const User = require("../model/user.model");
const { parseYear } = require("./points.service");

const VALID_CATEGORIES = ["Children", "Junior", "Open"];

const getAgeFromDob = (dob, year) => {
  const birthYear = parseYear(dob);
  if (birthYear == null) return null;
  return year - birthYear;
};

const httpError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// equios_user.id is stored as varchar in Postgres; compare as string (see event.service).
const findRiderByRiderId = async (riderId) => {
  const id = String(riderId);
  let rider = await User.findOne({ where: { id } });
  if (!rider) {
    rider = await User.findOne({ where: { user_id: id } });
  }
  return rider;
};

const attachRider = async (row) => {
  const plain = row.get ? row.get({ plain: true }) : row;
  const rider = plain.rider_id
    ? await findRiderByRiderId(plain.rider_id)
    : null;
  return {
    ...plain,
    rider: rider
      ? { id: rider.id, name: rider.name, email: rider.email, user_id: rider.user_id }
      : null,
  };
};

const parseCategoryFilter = (query) => {
  const raw = query.category ?? query.age_group;
  if (raw === undefined || raw === "") return null;
  const category = String(raw).trim();
  if (!VALID_CATEGORIES.includes(category)) {
    throw httpError(
      "category must be one of: Children, Junior, Open",
      400
    );
  }
  return category;
};

const create_session_pass_service = async (body) => {
  const { rider_id, point, category } = body;
  if (!rider_id) {
    throw httpError("rider_id is required", 400);
  }
  if (category !== undefined && category !== null && category !== "") {
    if (!VALID_CATEGORIES.includes(String(category).trim())) {
      throw httpError(
        "category must be one of: Children, Junior, Open",
        400
      );
    }
  }
  const rider = await findRiderByRiderId(rider_id);
  if (!rider) {
    throw httpError("Rider not found", 404);
  }
  const row = await SessionPass.create({
    rider_id: rider.id,
    point: point ?? 0,
    category: category ? String(category).trim() : null,
  });
  return attachRider(row);
};

const emptyCategories = () => ({
  Children: { total_points: 0, riders: [] },
  Junior: { total_points: 0, riders: [] },
  Open: { total_points: 0, riders: [] },
});

const emptySessionPassResponse = (year) => ({
  year,
  categories: [
    { category: "Children", total_points: 0, riders: [] },
    { category: "Junior", total_points: 0, riders: [] },
    { category: "Open", total_points: 0, riders: [] },
  ],
});

const get_session_passes_service = async (query = {}) => {
  const requestedYear = query.year ? parseInt(query.year, 10) : null;
  const year =
    requestedYear && !Number.isNaN(requestedYear)
      ? requestedYear
      : new Date().getFullYear();

  const categoryFilter = parseCategoryFilter(query);
  const sessionPassWhere = {};
  if (categoryFilter) {
    sessionPassWhere.category = categoryFilter;
  }
  if (query.rider_id !== undefined && query.rider_id !== "") {
    const filterRider = await findRiderByRiderId(query.rider_id);
    if (!filterRider) {
      return emptySessionPassResponse(year);
    }
    sessionPassWhere.rider_id = filterRider.id;
  }

  const sessionPassRows = await SessionPass.findAll({
    where: sessionPassWhere,
    attributes: ["rider_id", "point", "category"],
  });

  if (sessionPassRows.length === 0) {
    return emptySessionPassResponse(year);
  }

  const pointsByCategoryAndRider = new Map(
    VALID_CATEGORIES.map((cat) => [cat, new Map()])
  );

  for (const row of sessionPassRows) {
    const category = row.category;
    if (!category || !VALID_CATEGORIES.includes(category)) continue;

    const riderId = String(row.rider_id);
    const riderPoints = pointsByCategoryAndRider.get(category);
    riderPoints.set(
      riderId,
      (riderPoints.get(riderId) || 0) + (row.point || 0)
    );
  }

  const categories = emptyCategories();
  const riderIds = new Set();
  for (const riderPoints of pointsByCategoryAndRider.values()) {
    for (const riderId of riderPoints.keys()) {
      riderIds.add(riderId);
    }
  }

  const ridersById = new Map();
  await Promise.all(
    [...riderIds].map(async (riderId) => {
      const rider = await findRiderByRiderId(riderId);
      if (rider) {
        ridersById.set(String(rider.id), rider);
        if (rider.user_id != null) {
          ridersById.set(String(rider.user_id), rider);
        }
      }
    })
  );

  for (const category of VALID_CATEGORIES) {
    const riderPoints = pointsByCategoryAndRider.get(category);
    for (const [riderId, total_points] of riderPoints) {
      const rider =
        ridersById.get(riderId) ?? ridersById.get(String(riderId));
      if (!rider) continue;

      const bucket = categories[category];
      bucket.total_points += total_points;
      const dob = rider.dob ?? null;
      categories[category].riders.push({
        rider_id: rider.id,
        rider_name: rider.name ?? null,
        category,
        total_points,
        dob,
        age: getAgeFromDob(dob, year),
      });
    }
    categories[category].riders.sort((a, b) => b.total_points - a.total_points);
  }

  return {
    year,
    categories: [
      { category: "Children", ...categories.Children },
      { category: "Junior", ...categories.Junior },
      { category: "Open", ...categories.Open },
    ],
  };
};

const get_session_pass_by_id_service = async (id) => {
  if (!id) {
    throw httpError("id is required", 400);
  }
  const row = await SessionPass.findByPk(id);
  if (!row) {
    throw httpError("Session pass not found", 404);
  }
  return attachRider(row);
};

const update_session_pass_service = async (body) => {
  const { id, ...rest } = body;
  if (!id) {
    throw httpError("id is required", 400);
  }
  const row = await SessionPass.findByPk(id);
  if (!row) {
    throw httpError("Session pass not found", 404);
  }
  const allowed = ["point", "category"];
  const payload = {};
  for (const key of allowed) {
    if (rest[key] !== undefined) {
      payload[key] = rest[key];
    }
  }
  if (rest.rider_id !== undefined) {
    const rider = await findRiderByRiderId(rest.rider_id);
    if (!rider) {
      throw httpError("Rider not found", 404);
    }
    payload.rider_id = rider.id;
  }
  await row.update(payload);
  return attachRider(row);
};

const delete_session_pass_service = async ({ id }) => {
  if (!id) {
    throw httpError("id is required", 400);
  }
  const n = await SessionPass.destroy({ where: { id } });
  if (!n) {
    throw httpError("Session pass not found", 404);
  }
  return { deleted: true, id: Number(id) };
};

module.exports = {
  create_session_pass_service,
  get_session_passes_service,
  get_session_pass_by_id_service,
  update_session_pass_service,
  delete_session_pass_service,
};
