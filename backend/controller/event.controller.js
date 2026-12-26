const catchAsync = require("../helper/catchAsync");
const { get_eventByClubId_service, create_event_service, get_eventCategoryByEventId_service, create_eventCategory_service, create_eventResult_service, get_eventResultByEventId_service, get_eventResultByHorseId_service, get_eventResultByRiderId_service, get_RiderResultByRiderId_service, get_userStats_service, getAllEvents_service, get_calendar_service, create_calendar_service, update_event_service, update_calendar_service, update_eventCategory_service, update_eventResult_service, delete_eventCategory_service, delete_eventResult_service, delete_event_service, delete_calendar_service, global_search_service, get_eventResultByRiderId_without_analysis_service } = require("../service/event.service");
const get_eventByClubId = catchAsync(async (req) => {
    const events = await get_eventByClubId_service(req.query);
    return events;
});

const create_event = catchAsync(async (req) => {
    const event = await create_event_service(req.body);
    return event;
});

const get_eventCategoryByEventId = catchAsync(async (req) => {
    const eventCategory = await get_eventCategoryByEventId_service(req.query);
    return eventCategory;
});

const update_event = catchAsync(async (req) => {
    const event = await update_event_service(req.body);
    return event;
});

const delete_event = catchAsync(async (req) => {
    const event = await delete_event_service(req.query);
    return event;
});

const create_eventCategory = catchAsync(async (req) => {
    const eventCategory = await create_eventCategory_service(req.body);
    return eventCategory;
});

const update_eventCategory = catchAsync(async (req) => {
    const eventCategory = await update_eventCategory_service(req.body);
    return eventCategory;
});

const delete_eventCategory = catchAsync(async (req) => {
    const eventCategory = await delete_eventCategory_service(req.query);
    return eventCategory;
});

const create_eventResult = catchAsync(async (req) => {
    const eventResult = await create_eventResult_service(req.body);
    return eventResult;
});

const update_eventResult = catchAsync(async (req) => {
    const eventResult = await update_eventResult_service(req.body);
    return eventResult;
});

const delete_eventResult = catchAsync(async (req) => {
    const eventResult = await delete_eventResult_service(req.query);
    return eventResult;
});

const get_eventResultByEventId = catchAsync(async (req) => {
    const eventResult = await get_eventResultByEventId_service(req.query);
    return eventResult;
});

const get_eventResultByRiderId_without_analysis = catchAsync(async (req) => {
    const eventResult = await get_eventResultByRiderId_without_analysis_service(req.query);
    return eventResult;
});

const get_eventResultByHorseId = catchAsync(async (req) => {
    const eventResult = await get_eventResultByHorseId_service(req.query);
    return eventResult;
});

const get_userStats = catchAsync(async (req) => {
    const userStats = await get_userStats_service(req.query);
    return userStats;
});

const getAllEvents = catchAsync(async (req) => {
    const events = await getAllEvents_service(req.query);
    return events;
});

const get_calendar = catchAsync(async (req) => {
    const calendar = await get_calendar_service(req.query);
    return calendar;
});

const create_calendar = catchAsync(async (req) => {
    const calendar = await create_calendar_service(req.body);
    return calendar;
});

const update_calendar = catchAsync (async (req) => {
    const calendar = await update_calendar_service(req.body);
    return calendar;
});

const delete_calendar = catchAsync(async (req) => {
    const calendar = await delete_calendar_service(req.query);
    return calendar;
});

const global_search = catchAsync(async (req) => {
    const search = await global_search_service(req.query.search);
    return search;
});

module.exports = {
    get_eventByClubId,
    create_event,
    get_eventCategoryByEventId,
    create_eventCategory,
    create_eventResult,
    get_eventResultByEventId,
    get_eventResultByHorseId,
    get_userStats,
    getAllEvents,
    get_calendar,
    create_calendar,
    update_event,
    update_eventCategory,
    update_calendar,
    update_eventResult,
    delete_eventCategory,
    delete_eventResult,
    delete_event,
    delete_calendar,
    global_search,
    get_eventResultByRiderId_without_analysis
}