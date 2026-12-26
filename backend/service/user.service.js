const config = require("../config");
const { Op, fn, col, where } = require("sequelize");
const Horse = require("../model/horse.model");
const User = require("../model/user.model");
const bcrypt = require("bcrypt");
const { Storage } = require("@google-cloud/storage");
const EventResult = require("../model/event_result.model");
const keyFilename = process.env.GOOGLE_APPLICATION_CREDENTIALS;

const create_horse_service = async (body) => {
  const horse = await Horse.create(body);
  return horse;
};

const get_horses_service = async () => {
  const horses = await Horse.findAll();
  return horses;
};

const delete_horse_service = async (query) => {
  const horse = await Horse.destroy({ where: { id: query.id } });
  return horse;
};

const update_horse_service = async (body) => {
  const horse = await Horse.update(body, { where: { id: body.id } });
  return horse;
};

const get_all_users_service = async (query) => {
  const users = await User.findAll();
  return users;
};

const update_user_role_service = async (body) => {
  let findUser = await User.findOne({
    where: { user_id: body.user_id, user_type: "Rider" },
  });
  if (!findUser) {
    let updateUser = await User.update(
      { user_type: "Rider" },
      { where: { user_id: body.user_id } }
    );
    return updateUser;
  } else {
    throw new Error("Rider already exists with this rider id");
  }
};

const delete_user_service = async (body) => {
  const user = await User.destroy({ where: { id: body.id } });
  return user;
};

const update_user_service = async (body) => {
  if (body.password) {
    body.password = await bcrypt.hash(body.password, 10);
  }
  const user = await User.update(body, { where: { id: body.id } });
  return user;
};

const remove_user_service = async (body) => {
  const user = await User.findOne({ where: { id: body.id } });

  if (!user) {
    throw new Error("User not found");
  }
  if (body.deleteCompleteUser == true) {
    await EventResult.destroy({
      where:{
        rider_id: body.id,
      }
    })
    await User.destroy({ where: { id: body.id } });
  } else {
    await User.update({
      email: null,
      password: null,
    },{where:{id:body.id}})
  }
  return user;
};

const googleCloudFileUpload_service = async (files) => {
  try {
    const urls = [];
    if (
      (files.pdf && files.pdf.length > 0) ||
      (files.video && files.video.length > 0)
    ) {
      const storage = new Storage({
        projectId: config.googleCloud.projectId,
        keyFilename: keyFilename,
      });

      const bucket = storage.bucket(config.googleCloud.bucketName);

      const getFileName = (originalName) => {
        const identifier = Math.random().toString().replace(/0\./, "");
        return `${identifier}-${originalName}`;
      };

      const allFiles = [...(files.pdf || []), ...(files.video || [])];

      await Promise.all(
        allFiles.map(async (file) => {
          console.log(file);
          if (file === null) {
            urls.push("");
          } else {
            const fileName = getFileName(file.originalname);
            const blob = bucket.file(fileName);

            try {
              const options = {
                metadata: {
                  contentType: file.mimetype,
                  metadata: {
                    originalname: file.originalname,
                    size: file.size.toString(),
                  },
                },
                resumable: false,
              };

              await blob.save(file.buffer, options);

              const fileURL = `https://storage.googleapis.com/${config.googleCloud.bucketName}/${fileName}`;
              urls.push(fileURL);
            } catch (error) {
              console.error(`Error uploading file "${fileName}":`, error);
              throw error;
            }
          }
        })
      );
    }
    return urls;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const update_user_profile_picture_service = async (userId, profilePictureUrl) => {
  const [affected] = await User.update(
    { profile_picture: profilePictureUrl },
    { where: { id: userId } }
  );
  return affected > 0;
};

const generateSignedUrl_service = async (fileName, fileType, fileSize) => {
  try {
    const storage = new Storage({
      projectId: config.googleCloud.projectId,
      keyFilename: keyFilename,
    });

    const bucket = storage.bucket(config.googleCloud.bucketName);

    // Generate a unique filename
    const identifier = Math.random().toString().replace(/0\./, "");
    const uniqueFileName = `${identifier}-${fileName}`;

    const file = bucket.file(uniqueFileName);

    // Generate signed URL for upload (PUT request)
    const [signedUrl] = await file.getSignedUrl({
      version: 'v4',
      action: 'write',
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      contentType: fileType,
      metadata: {
        originalname: fileName,
        size: fileSize.toString(),
      }
    });

    // Generate public URL for access
    const publicUrl = `https://storage.googleapis.com/${config.googleCloud.bucketName}/${uniqueFileName}`;

    return {
      signedUrl,
      publicUrl,
      fileName: uniqueFileName
    };
  } catch (error) {
    console.error('Error generating signed URL:', error);
    throw error;
  }
};

const uploadVideoToCloud_service = async (file) => {
  try {
    if (!file) {
      throw new Error("No file provided");
    }

    // Check file size (500MB limit)
    const maxSize = 500 * 1024 * 1024; // 500MB
    if (file.size > maxSize) {
      throw new Error(`File size ${(file.size / (1024 * 1024)).toFixed(2)}MB exceeds maximum allowed size of 500MB`);
    }

    // Check if it's a video file
    const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm', 'video/mkv'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new Error(`File type ${file.mimetype} is not allowed. Only video files are accepted.`);
    }

    const storage = new Storage({
      projectId: config.googleCloud.projectId,
      keyFilename: keyFilename,
    });

    const bucket = storage.bucket(config.googleCloud.bucketName);
    
    // Generate unique filename
    const identifier = Math.random().toString().replace(/0\./, "");
    const uniqueFileName = `videos/${identifier}-${file.originalname}`;
    
    // Check if file is larger than 30MB (Cloud Run limit is 32MB, leaving buffer)
    const cloudRunLimit = 30 * 1024 * 1024; // 30MB
    
    if (file.size > cloudRunLimit) {
      // For large files, generate signed URL for direct upload
      const blob = bucket.file(uniqueFileName);
      
      const [signedUrl] = await blob.getSignedUrl({
        version: 'v4',
        action: 'write',
        expires: Date.now() + 15 * 60 * 1000, // 15 minutes
        contentType: file.mimetype,
        metadata: {
          originalname: file.originalname,
          size: file.size.toString(),
          uploadedAt: new Date().toISOString()
        }
      });

      const publicUrl = `https://storage.googleapis.com/${config.googleCloud.bucketName}/${uniqueFileName}`;
      
      return {
        success: true,
        uploadMethod: 'signed_url',
        signedUrl: signedUrl,
        url: publicUrl,
        fileName: uniqueFileName,
        originalName: file.originalname,
        size: file.size,
        type: file.mimetype,
        message: 'Large file detected. Use the signedUrl to upload directly to Google Cloud Storage.'
      };
    } else {
      // For smaller files, upload directly through server
      const blob = bucket.file(uniqueFileName);

      const options = {
        metadata: {
          contentType: file.mimetype,
          metadata: {
            originalname: file.originalname,
            size: file.size.toString(),
            uploadedAt: new Date().toISOString()
          },
        },
        resumable: false,
      };

      await blob.save(file.buffer, options);

      const publicUrl = `https://storage.googleapis.com/${config.googleCloud.bucketName}/${uniqueFileName}`;
      
      return {
        success: true,
        uploadMethod: 'direct',
        url: publicUrl,
        fileName: uniqueFileName,
        originalName: file.originalname,
        size: file.size,
        type: file.mimetype,
        message: 'File uploaded successfully through server.'
      };
    }

  } catch (error) {
    console.error('Error uploading video to cloud:', error);
    throw error;
  }
};


const delete_user_update_service = async (body) => {
  const eventResults = await EventResult.findAll({ 
    where: { rider_id: body.IdtoDelete } 
  });
  
  if (eventResults.length === 0) {
    throw new Error('No EventResult records found with the specified rider_id');
  }
  
  // Update all found records to have the new rider_id
  const updatePromises = eventResults.map(eventResult => 
    EventResult.update(
      { rider_id: body.IdtoUpdate },
      { where: { id: eventResult.id } }
    )
  );
  
  await Promise.all(updatePromises);

  await User.destroy({ where: { id: body.IdtoDelete } });
  return {
    message: `Successfully updated ${eventResults.length} EventResult records`,
    updatedCount: eventResults.length,
    oldRiderId: body.IdtoDelete,
    newRiderId: body.IdtoUpdate,
    updatedRecords: eventResults
  };
}

const check_user_session_pass_service = async (user_id) => {
  if (!user_id) {
    throw new Error("user_id is required");
  }

  const user = await User.findOne({ where: { id: user_id } });

  if (!user) {
    return {
      validUser: false,
      as_sessional_pass: false,
      as_plus: user?.as_plus
    };
  }

  return {
    validUser: true,
    as_sessional_pass: !!user.as_sessional_pass,
    as_plus: user?.as_plus
  };
};

const find_unlinked_user_by_name_service = async (search) => {
  const trimmed = String(search ?? "").trim();
  if (!trimmed) {
    const err = new Error("search query parameter is required");
    err.statusCode = 400;
    throw err;
  }

  const safe = trimmed.replace(/[%_\\]/g, "");
  if (!safe) {
    const err = new Error("search must contain at least one non-wildcard character");
    err.statusCode = 400;
    throw err;
  }

  const pattern = `%${safe.toLowerCase()}%`;

  return User.findOne({
    where: {
      user_id: { [Op.is]: null },
      [Op.and]: [
        {
          [Op.or]: [
            { user_type: { [Op.is]: null } },
            { user_type: { [Op.ne]: "Admin" } },
          ],
        },
        { name: { [Op.ne]: null } },
        where(fn("LOWER", col("name")), { [Op.like]: pattern }),
      ],
    },
    order: [["id", "ASC"]],
  });
};

module.exports = {
  create_horse_service,
  get_horses_service,
  delete_horse_service,
  update_horse_service,
  delete_user_service,
  update_user_service,
  googleCloudFileUpload_service,
  update_user_profile_picture_service,
  generateSignedUrl_service,
  uploadVideoToCloud_service,
  get_all_users_service,
  update_user_role_service,
  remove_user_service,
  delete_user_update_service,
  check_user_session_pass_service,
  find_unlinked_user_by_name_service
};
