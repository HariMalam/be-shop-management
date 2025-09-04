const { message } = require("../../common");

const handleGetMe = (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(404).json({ message: message.USER.NOT_FOUND });
        }
    res.status(200).json({
            message: message.USER.GET_SUCCESS,
            data: {
                user,
            }
        });
    } catch (error) {
        console.error(error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
    }
};

module.exports = {
    handleGetMe,
};