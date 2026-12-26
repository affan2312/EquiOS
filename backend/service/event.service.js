const { Op } = require('sequelize');
const Calendar = require("../model/calendar.model");
const EventCategory = require("../model/event_category.model");
const EventResult = require("../model/event_result.model");
const Events = require("../model/events.model");
const Horse = require("../model/horse.model");
const Rider = require("../model/user.model");
const Club = require("../model/clubs.model");

const get_eventByClubId_service = async (data) => {
    const events = await Events.findAll({
        where: {
            club_id: data.club_id
        }
    });
    return events;
}

const create_event_service = async (data) => {
    const event = await Events.create(data);
    return event;
}

const   get_eventCategoryByEventId_service = async (data) => {
    const eventCategory = await EventCategory.findAll({
        where: { event_id: data.event_id }
    });
    return eventCategory;
}

const update_event_service = async (data) => {
    const event = await Events.update(data, {
        where: { id: data.id }
    });
    return event;
}

const delete_event_service = async (data) => {
    const event = await Events.destroy({ where: { id: data.id } });
    return event;
}

const create_eventCategory_service = async (data) => {
    const eventCategory = await EventCategory.create(data);
    return eventCategory;
}

const update_eventCategory_service = async (data) => {
    const eventCategory = await EventCategory.update(data, {
        where: { id: data.id }
    });
    return eventCategory;
}

const delete_eventCategory_service = async (data) => {
    const eventCategory = await EventCategory.destroy({ where: { id: data.id } });
    return eventCategory;
}

const create_eventResult_service = async (data) => {
    const eventResult = await EventResult.create(data);
    return eventResult;
}

const update_eventResult_service = async (data) => {
    const eventResult = await EventResult.update(data, {
        where: { id: data.id }
    });
    return eventResult;
}

const delete_eventResult_service = async (data) => {
    const eventResult = await EventResult.destroy({ where: { id: data.id } });
    return eventResult;
}

const get_eventResultByEventId_service = async (data) => {
    const parsedCategoryId = parseInt(data.category_id);
    const category = await EventCategory.findOne({ where: { id: parsedCategoryId } });
    const video_url = category ? category.video_url : null;
    const eventResults = await EventResult.findAll({
        where: { category_id: parsedCategoryId }
    });
    
    const enrichedResults = await Promise.all(eventResults.map(async (result) => {
        const horse = result.horse_id ? await Horse.findOne({
            where: { id: result.horse_id.toString() }
        }) : null;
        
        const rider = result.rider_id ? await Rider.findOne({
            where: { id: result.rider_id.toString() }
        }) : null;
      
        return {
            ...result.dataValues,
            horseName: horse ? horse.name : null,
            riderName: rider ? rider.name : null,
            video_url
        };
    }));
    
    return enrichedResults;
}

const get_eventResultByRiderId_without_analysis_service = async (data) => {
    const categoryId = parseInt(data.category_id);
    const eventResult = await EventResult.findAll({
        where: { category_id: categoryId }
    });   
    return eventResult;
}

const get_eventResultByHorseId_service = async (data) => {
    let eventResult = [];
    if (data.horse_id) {
    eventResult = await EventResult.findAll({
        where: { horse_id: data.horse_id }
    });
}
if (data.rider_id) {
    eventResult = await EventResult.findAll({
        where: { rider_id: data.rider_id }
    });
}

    if (eventResult.length > 0) {
        const categoryIds = eventResult
            .filter(result => result.category_id !== null)
            .map(result => result.category_id?.toString());

        const uniqueCategoryIds = [...new Set(categoryIds)];
        const categories = await EventCategory.findAll({
            where: {
                id: uniqueCategoryIds
            }
        });

        const uniqueHorseIds = [
            ...new Set(
                eventResult
                    .map(r => r.horse_id)
                    .filter(horseId => horseId !== null && horseId !== undefined)
                    .map(horseId => horseId?.toString())
            )
        ];
        const uniqueRiderIds = [
            ...new Set(
                eventResult
                    .map(r => r.rider_id)
                    .filter(riderId => riderId !== null && riderId !== undefined)
                    .map(riderId => riderId?.toString())
            )
        ];

        const [horses, riders] = await Promise.all([
            uniqueHorseIds.length
                ? Horse.findAll({ where: { id: uniqueHorseIds } })
                : Promise.resolve([]),
            uniqueRiderIds.length
                ? Rider.findAll({ where: { id: uniqueRiderIds } })
                : Promise.resolve([])
        ]);

        const horseById = new Map(horses.map(h => [h.id?.toString(), h]));
        const riderById = new Map(riders.map(r => [r.id?.toString(), r]));

        // Link category -> event -> event_date
        const eventIds = [
            ...new Set(
                categories
                    .map(c => c.event_id)
                    .filter(eventId => eventId !== null && eventId !== undefined)
                    .map(eventId => eventId?.toString())
            )
        ];
        const events = eventIds.length
            ? await Events.findAll({ where: { id: eventIds } })
            : [];
        const eventDateByEventId = new Map(events.map(e => [e.id?.toString(), e.event_date]));

        const enrichedResults = eventResult.map(result => {
            const category = categories.find(cat => cat.id?.toString() === result.category_id?.toString());
            const eventDate = category
                ? eventDateByEventId.get(category.event_id?.toString())
                : null;

            const horse = result.horse_id ? horseById.get(result.horse_id?.toString()) : null;
            const rider = result.rider_id ? riderById.get(result.rider_id?.toString()) : null;

            return {
                ...result.dataValues,
                categoryName: category ? category.category : null,
                eventType: category ? category.event_type : null,
                eventDate: eventDate ?? null,
                // Keep existing response keys; just populate them from referenced tables.
                rider_name: rider ? rider.name : null,
                horse_name: horse ? horse.name : null
            };
        });

        return enrichedResults;
    // }   
}
    return null;
}

const get_userStats_service = async (data) => {
    const userStats = await EventResult.findAll({
        where: { rider_id: data.rider_id }
    });
    return userStats;
}

const getAllEvents_service = async (data) => {
    const events = await Events.findAll();
    return events;
}

const get_calendar_service = async () => {
    const calendar = await Calendar.findAll();
    return calendar;
}

const create_calendar_service = async (data) => {
    const calendar = await Calendar.create(data);
    return calendar;
}

const update_calendar_service = async (data) => {
    const calendar = await Calendar.update(data, {
        where: { id: data.id }
    });
    return calendar;
}

const delete_calendar_service = async (data) => {
    const calendar = await Calendar.destroy({ where: { id: data.id } });
    return calendar;
}

const global_search_service = async (search) => {
    try {
        // Search in Events table
        const events = await Events.findAll({
            where: {
                event_name: { [Op.like]: `%${search}%` }
            }
        });

        // Search in Users table
        const users = await Rider.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${search}%` } },
                    { email: { [Op.like]: `%${search}%` } },
                    { user_id: { [Op.like]: `%${search}%` } }
                ]
            }
        });

        // Search in Horses table
        const horses = await Horse.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${search}%` } },
                    { breed: { [Op.like]: `%${search}%` } },
                    { horse_id: { [Op.like]: `%${search}%` } }
                ]
            }
        });

        // Search in Clubs table
        const clubs = await Club.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${search}%` } },
                    { location: { [Op.like]: `%${search}%` } },
                    { email: { [Op.like]: `%${search}%` } },
                    { website: { [Op.like]: `%${search}%` } },
                    { about: { [Op.like]: `%${search}%` } }
                ]
            }
        });

        // Search in Event Categories table
        const eventCategories = await EventCategory.findAll({
            where: {
                [Op.or]: [
                    { category: { [Op.like]: `%${search}%` } },
                    { event_type: { [Op.like]: `%${search}%` } }
                ]
            }
        });

        // Return comprehensive results
        return {
            events: events.map(event => ({
                ...event.dataValues,
                type: 'event'
            })),
            users: users.map(user => ({
                ...user.dataValues,
                type: 'user'
            })),
            horses: horses.map(horse => ({
                ...horse.dataValues,
                type: 'horse'
            })),
            clubs: clubs.map(club => ({
                ...club.dataValues,
                type: 'club'
            })),
            eventCategories: eventCategories.map(category => ({
                ...category.dataValues,
                type: 'eventCategory'
            }))
        };
    } catch (error) {
        console.error('Global search error:', error);
        throw error;
    }
}

module.exports = {
    global_search_service,
    get_eventByClubId_service,
    create_event_service,
    update_event_service,
    get_eventCategoryByEventId_service,
    create_eventCategory_service,
    update_eventCategory_service,
    create_eventResult_service,
    get_eventResultByEventId_service,
    get_eventResultByHorseId_service,
    get_userStats_service,
    getAllEvents_service,
    get_calendar_service,
    create_calendar_service,
    update_calendar_service,
    update_eventResult_service,
    delete_eventCategory_service,
    delete_eventResult_service,
    delete_event_service,
    delete_calendar_service,
    get_eventResultByRiderId_without_analysis_service
}