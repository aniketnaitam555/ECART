import Newsletter from "../models/newsletterModel.js";

export const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const existingSubscriber = await Newsletter.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingSubscriber) {
      return res.status(409).json({
        success: false,
        message: "This email is already subscribed",
      });
    }

    await Newsletter.create({
      email: email.toLowerCase().trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Thank you for subscribing to Ecart!",
    });
  } catch (error) {
    console.error("Newsletter Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to subscribe right now",
    });
  }
};