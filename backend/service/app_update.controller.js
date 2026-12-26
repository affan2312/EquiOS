const config = require("../config");

const get_current_version_service = async () => {
    const version = config.version;
    return version;
}

module.exports = {
    get_current_version_service
}