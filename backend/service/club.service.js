// const Club = require("../model/club.model");

const Club = require("../model/clubs.model");
const EventResult = require("../model/event_result.model");
const User = require("../model/user.model");
const Horse = require("../model/horse.model");
const ClubChampions = require("../model/club.champions");
const { parse } = require('csv-parse/sync');

const get_all_clubs_service = async () => {
    const clubs = await Club.findAll();
    return clubs;
}

const create_club_service = async (data) => {
    const club = await Club.create(data);
    return club;
}

const update_club_service = async (data) => {
    const club = await Club.update(data, { where: { id: data.id } });
    return club;
}

const delete_club_service = async (data) => {
    const club = await Club.destroy({ where: { id: data.id } });
    return club;
}

const event_result_upload_service = async (file, data) => {
    if (!file || !file.buffer) throw new Error('No file uploaded');
    const categoryId = data.categoryId;
    if (!categoryId) throw new Error('No categoryId provided');

    const records = parse(file.buffer.toString(), {
        columns: true,
        skip_empty_lines: true
    });

    for (const row of records) {
        const riderIdRaw = row['Rider ID'];
        const hasRiderId =
            riderIdRaw != null && String(riderIdRaw).trim() !== '';

        let rider = null;
        if (hasRiderId) {
            rider = await User.findOne({ where: { user_id: riderIdRaw } });
        }
        if (!rider) {
            rider = await User.create({
                name: row['Rider Name'],
                user_type: 'Rider'
            });
        }

        const horseIdRaw = row['Horse ID'];
        const hasHorseId =
            horseIdRaw != null && String(horseIdRaw).trim() !== '';

        let horse = null;
        if (hasHorseId) {
            horse = await Horse.findOne({ where: { horse_id: horseIdRaw } });
        }
        if (!horse) {
            horse = await Horse.create({
                name: row['Horse Name']
            });
        }

        const orderValue =
            row['Order'] === undefined || row['Order'] === null || row['Order'] === ''
                ? null
                : row['Order'];

        const eventResult = await EventResult.findOne({
            where: {
                rider_id: rider.id,
                horse_id: horse.id,
                category_id: categoryId,
                order: orderValue
            }
        });
        const payload = {
            rider_id: rider.id,
            horse_id: horse.id,
            category_id: categoryId,
            cleared: row['Cleared'] === 'Yes' ? true : false,
            rank: row['Rank'],
            timestamps: row['Timestamp'] == 0 ? null : row['Timestamp'],
            penality: row['Penalties 1'],
            percentage: row['Percentage'],
            penalty_2: row['Penalties 2'],
            duration: row['Time'],
            order: orderValue
        };
        if (eventResult) {
            await EventResult.update(payload, { where: { id: eventResult.id } });
        } else {
            await EventResult.create(payload);
        }
    }
    return { message: 'Event results processed successfully', count: records.length };
}


const event_result_without_analysis_service = async (file, data) => {
    if (!file || !file.buffer) throw new Error('No file uploaded');
    const categoryId = data.categoryId;
    if (!categoryId) throw new Error('No categoryId provided');
    
    const records = parse(file.buffer.toString(), {
        columns: true,
        skip_empty_lines: true
    });

    await Promise.all(records.map(row =>
        EventResult.create({
            rider_name: row['Rider Name'],
            horse_name: row['Horse Name'],
            category_id: categoryId,
            rank: row['Rank'] ,
            penality: row['Penalties 1'] == 0 ? null : row['Penalties 1'],
            penalty_2: row['Penalties 2'] == 0 ? null : row['Penalties 2']  ,
            timestamps: row['Time'] == 0 ? null : row['Time']
        })
    ));
    return { message: 'Event results processed successfully', count: records.length };
}

const create_club_champion_service = async (data) => {
    const club_champion = await ClubChampions.create(data);
    return club_champion;
}

const get_club_champions_service = async (clubid) => {
    const club_champions = await ClubChampions.findAll({ where: { clubid: clubid } });
    const user_ids = club_champions.map(champion => champion.riderid);
    const users = await User.findAll({ where: { id: user_ids } });
    const club_champions_with_user_data = club_champions.map(champion => {
        const user = users.find(user => user.id === champion.riderid);
        return { ...champion.dataValues, name: user ? user.name : null ,riderid: user ? user.user_id : null,user_id: user ? user.id : null };
    });
    return club_champions_with_user_data;
}

const update_club_champion_service = async (data) => {
    const club_champion = await ClubChampions.update(data, { where: { id: data.id } });
    return club_champion;
}

const delete_club_champion_service = async (champion_id) => {
    const club_champion = await ClubChampions.destroy({ where: { id: champion_id } });
    return club_champion;
}



module.exports = {
    get_all_clubs_service,
    create_club_service,
    update_club_service,
    delete_club_service,
    event_result_upload_service,    
    create_club_champion_service,
    get_club_champions_service,
    update_club_champion_service,
    delete_club_champion_service,
    event_result_without_analysis_service
}