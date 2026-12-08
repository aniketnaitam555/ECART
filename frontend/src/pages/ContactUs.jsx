
import React, { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Frontend validation only.
    // Connect this form to a backend API to save/send messages.

    console.log("Contact Form:", formData);

    toast.success("Message submitted successfully!");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <section className="bg-linear-to-r from-blue-700 to-purple-700 py-20 px-6 text-white text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-5">
          Contact Us
        </h1>

        <p className="text-blue-100 text-lg">
          Have questions? We'd love to hear from you.
        </p>
      </section>

      <div className="max-w-6xl mx-auto px-6 py-16">

        <div className="grid lg:grid-cols-3 gap-10">

          {/* Contact Information */}
          <div className="space-y-6">

            <h2 className="text-2xl font-bold text-gray-900">
              Get In Touch
            </h2>

            <p className="text-gray-500">
              Reach out to our team for questions about products,
              orders, payments, or other support.
            </p>

            <div className="bg-white p-6 rounded-2xl shadow-sm flex gap-4">
              <Mail className="text-blue-600" size={28} />
              <div>
                <h3 className="font-bold">Email Us</h3>
                <p className="text-gray-500 text-sm">
                  support@ecart.com
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm flex gap-4">
              <Phone className="text-blue-600" size={28} />
              <div>
                <h3 className="font-bold">Call Us</h3>
                <p className="text-gray-500 text-sm">
                  +91 98765 43210
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm flex gap-4">
              <MapPin className="text-blue-600" size={28} />
              <div>
                <h3 className="font-bold">Location</h3>
                <p className="text-gray-500 text-sm">
                  India
                </p>
              </div>
            </div>

          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white p-8 md:p-10 rounded-2xl shadow-md">

            <h2 className="text-2xl font-bold mb-2">
              Send Us a Message
            </h2>

            <p className="text-gray-500 mb-8">
              Fill out the form below and we'll be happy to help.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid md:grid-cols-2 gap-5">

                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

              <input
                type="text"
                name="subject"
                placeholder="Subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <textarea
                name="message"
                rows="6"
                placeholder="Write your message..."
                value={formData.message}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />

              <button
                type="submit"
                className="flex items-center gap-3 bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                <Send size={18} />
                Send Message
              </button>

            </form>

          </div>

        </div>

      </div>

      {/* Support Banner */}
      <section className="bg-blue-50 py-12 text-center px-6">
        <MessageCircle className="mx-auto text-blue-600 mb-4" size={36} />

        <h2 className="text-2xl font-bold text-gray-900">
          Need Shopping Assistance?
        </h2>

        <p className="text-gray-600 mt-2">
          Our support team is here to help with your ECART experience.
        </p>
      </section>

    </div>
  );
};

export default ContactUs;
