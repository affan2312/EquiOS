const catchAsync = require("../helper/catchAsync");
const { get_all_clubs_service, create_club_service, update_club_service, delete_club_service, event_result_upload_service, create_club_champion_service, get_club_champions_service, update_club_champion_service, delete_club_champion_service, event_result_without_analysis_service } = require("../service/club.service");
const get_all_clubs = catchAsync(async (req, res) => {
    const clubs = await get_all_clubs_service();
    return clubs;
});

const create_club = catchAsync(async (req, res) => {
    const club = await create_club_service(req.body);
    return club;
});

const update_club = catchAsync(async (req, res) => {
    const club = await update_club_service(req.body);
    return club;
});

const delete_club = catchAsync(async (req, res) => {
    const club = await delete_club_service(req.query);
    return club;
});

const event_result_upload = catchAsync(async (req, res) => {
    const event_result = await event_result_upload_service(req.file, req.body);
    return event_result;
});

const event_result_without_analysis = catchAsync(async (req, res) => {
    const event_result = await event_result_without_analysis_service(req.file, req.body);
    return event_result;
});

const create_club_champion = catchAsync(async (req, res) => {
    const club_champion = await create_club_champion_service(req.body);
    return club_champion;
});

const get_club_champions = catchAsync(async (req, res) => {
    const club_champions = await get_club_champions_service(req.query.clubid);
    return club_champions;
});

const update_club_champion = catchAsync(async (req, res) => {
    const club_champion = await update_club_champion_service(req.body);
    return club_champion;
});

const delete_club_champion = catchAsync(async (req, res) => {
    const club_champion = await delete_club_champion_service(req.query.id);
    return club_champion;
});




module.exports = {
    get_all_clubs,
    create_club,
    update_club,
    delete_club,
    event_result_upload,
    create_club_champion,
    get_club_champions,
    update_club_champion,
    delete_club_champion,
    event_result_without_analysis
}