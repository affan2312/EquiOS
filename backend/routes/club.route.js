const express = require("express");
const { get_all_clubs, create_club, update_club, delete_club, event_result_upload, create_club_champion, get_all_club_champions, update_club_champion, delete_club_champion, get_club_champions, event_result_without_analysis } = require("../controller/club.controller");
const ClubRouter = express.Router();
const multer = require("multer");
// const upload = multer({ dest: 'uploads/' });
const upload = multer();

ClubRouter.get('/get_all_clubs', get_all_clubs);
ClubRouter.post('/create_club', create_club);
ClubRouter.patch('/update_club', update_club);
ClubRouter.delete('/delete_club', delete_club);

ClubRouter.post('/event_result_upload', upload.single('file'), event_result_upload);
ClubRouter.post('/event_result_without_analysis',upload.single('file'), event_result_without_analysis);

ClubRouter.post('/create_club_champion', create_club_champion);
ClubRouter.get('/get_club_champions', get_club_champions);
ClubRouter.patch('/update_club_champion', update_club_champion);
ClubRouter.delete('/delete_club_champion', delete_club_champion);


module.exports = ClubRouter;