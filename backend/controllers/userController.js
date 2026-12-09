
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
