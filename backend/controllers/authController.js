const User = require('../models/User');
const { handleError, handleSuccess, generateToken } = require('../utils/helpers');

exports.signup = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      return handleError(res, 400, 'Please provide all required fields');
    }

    if (password !== confirmPassword) {
      return handleError(res, 400, 'Passwords do not match');
    }

    if (password.length < 6) {
      return handleError(res, 400, 'Password must be at least 6 characters');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return handleError(res, 400, 'Email already registered');
    }

    // Create user
    const user = new User({
      name,
      email,
      password,
    });

    await user.save();

    const token = generateToken(user._id, user.email);

    return handleSuccess(res, 201, 'Signup successful', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error('Signup error:', error);
    return handleError(res, 500, 'Server error during signup');
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return handleError(res, 400, 'Please provide email and password');
    }

    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return handleError(res, 401, 'Invalid email or password');
    }

    // Compare passwords
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return handleError(res, 401, 'Invalid email or password');
    }

    const token = generateToken(user._id, user.email);

    return handleSuccess(res, 200, 'Login successful', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currentSkill: user.currentSkill,
        progress: user.progress,
        meritPoints: user.meritPoints || 0,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return handleError(res, 500, 'Server error during login');
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return handleError(res, 404, 'User not found');
    }

    return handleSuccess(res, 200, 'Profile retrieved', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currentSkill: user.currentSkill,
        progress: user.progress,
        streak: user.streak,
        totalQuizAttempts: user.totalQuizAttempts,
        averageScore: user.averageScore,
        meritPoints: user.meritPoints || 0,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return handleError(res, 500, 'Server error fetching profile');
  }
};
