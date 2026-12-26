const express = require("express");
const { get_eventByClubId, create_event, get_eventCategoryByEventId, create_eventCategory, create_eventResult, get_eventResultByEventId, get_eventResultByHorseId, get_userStats, getAllEvents, get_calendar, create_calendar, update_event, update_calendar, update_eventCategory, update_eventResult, delete_eventCategory, delete_eventResult, delete_event, delete_calendar, global_search, get_eventResultByRiderId_without_analysis } = require("../controller/event.controller");
const EventRouter = express.Router();

EventRouter.get('/get_eventByClubId', get_eventByClubId);
EventRouter.post('/create_event', create_event);

EventRouter.get('/get_eventCategoryByEventId', get_eventCategoryByEventId);

EventRouter.patch('/update_event', update_event);

EventRouter.delete('/delete_event', delete_event);

EventRouter.post('/create_eventCategory', create_eventCategory);

EventRouter.patch('/update_eventCategory', update_eventCategory);
EventRouter.delete('/delete_eventCategory', delete_eventCategory);



EventRouter.post('/create_eventResult', create_eventResult);

EventRouter.patch('/update_eventResult', update_eventResult);

EventRouter.delete('/delete_eventResult', delete_eventResult);

// EventRouter

EventRouter.get('/get_eventResultByEventId', get_eventResultByEventId);

EventRouter.get('/get_eventResultByRiderId_without_analysis', get_eventResultByRiderId_without_analysis);

EventRouter.get('/get_eventResultByHorseId', get_eventResultByHorseId);

EventRouter.get('/get_userStats', get_userStats);

EventRouter.get('/getAllEvents', getAllEvents);

EventRouter.get('/get_calendar', get_calendar);

EventRouter.post('/create_calendar', create_calendar);

EventRouter.patch('/update_calendar',update_calendar);

EventRouter.delete('/delete_calendar', delete_calendar);


EventRouter.get('/global_search', global_search);

module.exports = EventRouter;
