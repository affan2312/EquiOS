const catchAsync = require("../helper/catchAsync");
const {  create_horse_service, get_horses_service, update_horse_service, delete_horse_service, delete_user_service, update_user_service, googleCloudFileUpload_service, update_user_profile_picture_service, generateSignedUrl_service, uploadVideoToCloud_service, get_all_users_service, update_user_role_service, remove_user_service, delete_user_update_service, check_user_session_pass_service, find_unlinked_user_by_name_service } = require("../service/user.service");


const create_horse = catchAsync(async (req) => {
    const horse = await create_horse_service(req.body);
    return horse;
})

const get_horses = catchAsync(async (req) => {  
    const horses = await get_horses_service(req.body);
    return horses;
})

const delete_horse = catchAsync(async (req) => {
    console.log(req.query,'12');
    const horse = await delete_horse_service(req.query);
    return horse;
})

const update_horse = catchAsync(async (req) => {
    const horse = await update_horse_service(req.body);
    return horse;
})

const get_all_users = catchAsync(async (req) => {
    const users = await get_all_users_service(req.query);
    return users;
})

const update_user_role = catchAsync(async (req) => {
    const user = await update_user_role_service(req.body);
    return user;
})

const delete_user = catchAsync(async (req) => {
    console.log(req.query);
    const user = await delete_user_service(req.query);
    return user;
})

const update_user = catchAsync(async (req) => {
    const user = await update_user_service(req.body);
    return user;
})

const googleCloudFileUpload = async (req, res) => {
    console.log('Files received:', req.files);
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
    }
    const files = {
        pdf: req.files.filter(f => f.fieldname === 'file'),
        video: req.files.filter(f => f.fieldname === 'video')
    };
    const file = await googleCloudFileUpload_service(files);
    console.log(file,'file');

    const rawId = req.body?.id;
    const userId =
      rawId !== undefined && rawId !== null && String(rawId).trim() !== ""
        ? parseInt(String(rawId), 10)
        : null;
    const wantsProfileUpdate =
      userId !== null && !Number.isNaN(userId) && files.pdf?.length > 0;

    const payload = { message: "File uploaded successfully", file };
    if (wantsProfileUpdate) {
      const profileUrl = file[0];
      const updated = await update_user_profile_picture_service(userId, profileUrl);
      payload.profile_picture_updated = updated;
    }

    res.status(200).json(payload);
}

const generateSignedUrl = catchAsync(async (req) => {
    const { fileName, fileType, fileSize } = req.body;
    
    if (!fileName || !fileType) {
        throw new Error("fileName and fileType are required");
    }
    
    const result = await generateSignedUrl_service(fileName, fileType, fileSize);
    return result;
});

const uploadVideo = async (req, res) => {
    try {
        console.log('Video upload request received');
        console.log('Files:', req.files);
        
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                error: "No video file uploaded"
            });
        }

        // Get the first video file
        const videoFile = req.files.find(file => file.fieldname === 'video') || req.files[0];
        
        if (!videoFile) {
            return res.status(400).json({
                success: false,
                error: "No video file found in request"
            });
        }

        console.log('Processing video file:', videoFile.originalname, 'Size:', videoFile.size);

        const result = await uploadVideoToCloud_service(videoFile);
        
        // If it's a large file, provide additional instructions
        if (result.uploadMethod === 'signed_url') {
            res.status(200).json({
                success: true,
                message: "Large file detected. Follow the instructions below to complete upload.",
                data: result,
                instructions: {
                    step1: "Use the signedUrl to upload your file directly to Google Cloud Storage",
                    step2: "Make a PUT request to the signedUrl with your file as the body",
                    step3: "Set Content-Type header to match your file type",
                    step4: "After successful upload, your file will be available at the 'url' field",
                    example: {
                        method: "PUT",
                        url: "Use the signedUrl from the response",
                        headers: {
                            "Content-Type": result.type
                        },
                        body: "Your video file"
                    }
                }
            });
        } else {
            res.status(200).json({
                success: true,
                message: "Video uploaded successfully",
                data: result
            });
        }

    } catch (error) {
        console.error('Video upload error:', error);
        res.status(500).json({
            success: false,
            error: error.message || "Failed to upload video"
        });
    }
};

const remove_user = catchAsync(async (req) => {
    const user = await remove_user_service(req.body);
    return user;
})

const delete_user_update = catchAsync(async (req) => {
    const user = await delete_user_update_service(req.body);
    return user;
})

const check_user_session_pass = catchAsync(async (req) => {
    const user_id = req.body?.id || req.query?.id;
    const result = await check_user_session_pass_service(user_id);
    return result;
});

const find_unlinked_user_by_name = catchAsync(async (req) => {
    return find_unlinked_user_by_name_service(req.query.search);
});

module.exports = {  create_horse, get_horses, delete_horse, update_horse, delete_user, update_user, googleCloudFileUpload, generateSignedUrl, uploadVideo, get_all_users, update_user_role, remove_user, delete_user_update, check_user_session_pass, find_unlinked_user_by_name };