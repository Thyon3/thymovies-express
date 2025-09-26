const userModel = require("../../model/user.model");
exports.countUsers = async function (req, res) {
  try {
    const count = await userModel.countDocument();
    if (!count) {
      return res.status(400).json({
        message: "could not count users",
      });
    }
    return res.status(201).json(count);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};

exports.getAllUsers = async function (req, res) {
  try {
    const users = await userModel
      .find()
      .select("-passwordHash -resetPasswordOtp -resetPasswordExpires");
    if (!users) {
      return res.status(400).json({
        message: "INternal server error",
      });
    }
    return res.status(201).json(users);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.getUserById = async function (req, res) {
  try {
    const userId = req.params.id;
    const user = await userModel
      .findById(userId)
      .select("-passwordHash -resetPasswordOtp -resetPasswordExpires");
    if (!user) {
      return res.status(404).json({
        message: "user not found",
      });
    }
    return res.status(201).json(user);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};
exports.deleteUserById = async function (req, res) {
  try {
    const id = req.params.id;
    const user = userModel.findById(id);
    if (!user) {
      return res.status(404).json({
        message: "user not found",
      });
    }
    await user.deleteOne();
    return res.staus(204).end();
  } catch (error) {
    return res.status(500).json({
      messge: error.message,
      type: error.name,
    });
  }
};
exports.updateUsersById = async function (req, res, next) {
  try {
    const { name, email } = req.body;
    const id = req.params.id;

    // update the users' variables now
    const user = await userModel.findByIdAndUpdate(
      id,
      { name: name, email: email },
      { new: true }
    );
    // make the passwod undefined before sending hte data to the user
    user.passwordHash = undefined;
    if (!user) {
      return res.status(404).json({ message: "A user is not found " });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};

exports.deleteAllUsers = async function (req, res) {};
