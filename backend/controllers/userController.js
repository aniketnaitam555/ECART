import { User } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Session } from "../models/sessionModel.js";
import { sendOTPMail } from "../emailVerification/sendOTPMail.js";
import { sendVerificationEmail } from "../utils/sendEmail.js";
import { randomInt } from "crypto";

export const register = async (req, res) => {
  try {
    const { firstName, lastName, password } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!process.env.SECRET_KEY || !process.env.FRONTEND_URL) {
      throw new Error("SECRET_KEY or FRONTEND_URL is missing");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.isVerified
          ? "User already exists. Please login."
          : "Account already registered. Please resend verification email.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      isVerified: false,
    });

    // Generate verification token
    const verificationToken = jwt.sign(
      { id: newUser._id },
      process.env.SECRET_KEY,
      { expiresIn: "1d" }
    );

    // Save verification token
    newUser.token = verificationToken;
    await newUser.save();

    // Generate frontend verification URL
    const frontendURL = process.env.FRONTEND_URL.replace(/\/+$/, "");

    const verificationLink =
      `${frontendURL}/verify-email/${verificationToken}`;

    // Send email using BREVO
    try {
      const emailResponse = await sendVerificationEmail(
        newUser.email,
        verificationLink
      );

      console.log("Brevo email response:", emailResponse);

      return res.status(201).json({
        success: true,
        emailSent: true,
        message:
          "Account created successfully. Please check your email to verify your account.",
      });

    } catch (emailError) {
      console.error(
        "BREVO REGISTER EMAIL ERROR:",
        emailError.response?.data || emailError.message
      );

      return res.status(201).json({
        success: true,
        emailSent: false,
        message:
          "Account created successfully, but verification email could not be sent. Please resend verification email.",
      });
    }

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Registration failed",
    });
  }
};



export const verify = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is missing",
      });
    }

    if (!process.env.SECRET_KEY) {
      throw new Error("SECRET_KEY is missing");
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.SECRET_KEY
    );

    // Find user
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Already verified
    if (user.isVerified) {
      return res.status(200).json({
        success: true,
        message: "Email already verified. Please login.",
      });
    }

    // Check saved token
    if (user.token !== token) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification link. Please resend email.",
      });
    }

    // Update MongoDB
    user.isVerified = true;
    user.token = null;

    await user.save();

    // Confirm saved values
    console.log("USER EMAIL VERIFIED:", {
      email: user.email,
      isVerified: user.isVerified,
      token: user.token,
    });

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now login.",
    });

  } catch (error) {
    console.error("VERIFY ERROR:", error);

    return res.status(400).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Verification link expired. Please resend verification email."
          : "Invalid verification link.",
    });
  }
};



export const reVerify = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
      });
    }

    if (!process.env.SECRET_KEY || !process.env.FRONTEND_URL) {
      throw new Error("SECRET_KEY or FRONTEND_URL is missing");
    }

    // Generate new verification token
    const verificationToken = jwt.sign(
      { id: user._id },
      process.env.SECRET_KEY,
      { expiresIn: "1d" }
    );

    const frontendURL = process.env.FRONTEND_URL.replace(/\/+$/, "");

    const verificationLink =
      `${frontendURL}/verify-email/${verificationToken}`;

    const oldToken = user.token;

    user.token = verificationToken;
    await user.save();

    try {
      // Send using BREVO API
      const emailResponse = await sendVerificationEmail(
        user.email,
        verificationLink
      );

      console.log("Brevo re-verification response:", emailResponse);

      return res.status(200).json({
        success: true,
        emailSent: true,
        message: "Verification email sent successfully.",
      });

    } catch (emailError) {
      console.error(
        "BREVO REVERIFY ERROR:",
        emailError.response?.data || emailError.message
      );

      // Restore old token if email fails
      user.token = oldToken;
      await user.save();

      return res.status(503).json({
        success: false,
        emailSent: false,
        message: "Unable to send verification email. Please try again.",
      });
    }

  } catch (error) {
    console.error("REVERIFY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend verification email.",
    });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and Password are required",
      });
    }

    // 2. Find user
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (!existingUser) {
      return res.status(400).json({
        success: false,
        message: "User doesn't exist",
      });
    }

    // 3. Check password
    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    // 4. Check email verification
    if (!existingUser.isVerified) {
      return res.status(403).json({
        success: false,
        needsVerification: true,
        message: "Please verify your email before login.",
      });
    }

    // 5. Check blocked user
    if (existingUser.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked.",
      });
    }

    // 6. Check JWT secret
    if (!process.env.SECRET_KEY) {
      throw new Error("SECRET_KEY is missing");
    }

    // 7. Generate tokens
    const accessToken = jwt.sign(
      { id: existingUser._id },
      process.env.SECRET_KEY,
      { expiresIn: "1d" },
    );

    const refreshToken = jwt.sign(
      { id: existingUser._id },
      process.env.SECRET_KEY,
      { expiresIn: "10d" },
    );

    // 8. Create session
    await Session.deleteMany({
      userId: existingUser._id,
    });

    await Session.create({
      userId: existingUser._id,
    });

    // 9. Update login status
    existingUser.isLoggedIn = true;
    await existingUser.save();

    // 10. Safe user response
    const safeUser = existingUser.toObject();

    delete safeUser.password;
    delete safeUser.token;
    delete safeUser.otp;
    delete safeUser.otpExpiry;

    // 11. Success response
    return res.status(200).json({
      success: true,
      message: `Welcome back ${existingUser.firstName}`,
      user: safeUser,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Login failed",
    });
  }
};

export const logout = async (req, res) => {
  try {
    const userId = req.id;
    await Session.deleteMany({ userId: userId });
    await User.findByIdAndUpdate(userId, { isLoggedIn: false });
    return res.status(200).json({
      status: true,
      message: "User logout successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    // Avoid revealing whether an email is registered.
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If this email is registered, an OTP will be sent.",
      });
    }

    const otp = randomInt(100000, 1000000).toString();

    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    await sendOTPMail(email, otp);

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully to your registered email.",
    });

  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send OTP. Please try again.",
    });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const email = req.params.email?.trim().toLowerCase();
    const { otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Invalid email or OTP",
      });
    }

    if (!user.otp || user.otp !== String(otp).trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (!user.otpExpiry || user.otpExpiry.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });

  } catch (error) {
    console.error("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};
export const changePassword = async (req, res) => {
  try {
    const email = req.params.email?.trim().toLowerCase();
    const { otp, newPassword, confirmPassword } = req.body;

    if (!email || !otp || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.otp || user.otp !== String(otp).trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (!user.otpExpiry || user.otpExpiry.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Request a new OTP.",
      });
    }

    // Your User model's pre-save hook should hash this password.
    user.password = newPassword;

    // Clear OTP after successful password reset.
    user.otp = undefined;
    user.otpExpiry = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login.",
    });

  } catch (error) {
    console.error("Change Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password",
    });
  }
};

//all user can be access by only for Admin

export const allUsers = async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params; // extract userId from req.params
    const user = await User.findById(userId).select(
      "-password -otp -otpExpiry -token",
    );
    if (!user) {
      return res.status(500).json({
        success: false,
        message: "User not found",
      });
    }
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const userIdToUpdate = req.params.id; //Id of the user we want to update
    const loggedInUser = req.user; // from Authenticated middleware
    const { firstName, lastName, address, city, zipCode, phoneNo, role } =
      req.body;

    if (
      loggedInUser._id.toString() !== userIdToUpdate &&
      loggedInUser.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this profile",
      });
    }

    let user = await User.findById(userIdToUpdate);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    let profilePicUrl = user.profilePic;
    let profilePicPublicId = user.profilePicPublicId;

    //if a new file is uploaded

    if (req.file) {
      if (profilePicPublicId) {
        await cloudinary.uploder.destroy(profilePicPublicId);
      }

      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "profiles" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        );
        stream.end(req.file.buffer);
      });
      profilePicUrl = uploadResult.secure_url;
      profilePicPublicId = uploadResult.public_id;
    }

    //update fields
    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.address = address || user.address;
    user.city = city || user.city;
    user.zipCode = zipCode || user.zipCode;
    user.phoneNo = phoneNo || user.phoneNo;
    user.role = role;
    user.profilePic = profilePicUrl;
    user.profilePicPublicId = profilePicPublicId;

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: "ProfileUpdated Successfully",
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
