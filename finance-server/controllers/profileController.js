const User = require('../models/User');
const bcrypt = require('bcrypt');

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('GetMe error:', err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// עדכון פרופיל כולל סיסמה
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, oldPassword, password } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;

    if (oldPassword && password) {
      const isMatch = await bcrypt.compare(oldPassword.trim(), user.password);
      if (!isMatch) return res.status(400).json({ message: 'Old password is incorrect' });

      user.password = password;

    }

    await user.save();
    res.json({ id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email });
  } catch (err) {
    console.error('UpdateProfile error:', err);
    res.status(500).json({ message: 'This email address already exists in the system. Please choose a different one' });
  }
};
