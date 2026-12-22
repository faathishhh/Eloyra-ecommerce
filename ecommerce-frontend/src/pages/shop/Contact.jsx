import PageBanner from "../../components/PageBanner";
import { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageCircle,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import Navbar from "../../components/Navbar";
import API from "../../api/axios";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("contact/", {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      toast.success(response.data.detail || "Message sent successfully!");

      setForm({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error(
        "Contact API Error:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.detail ||
          "Failed to send message. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  
  return (
    <>
      <Navbar /><PageBanner />

      <main className="bg-[#f4efe4] min-h-screen">
        <section className="bg-[#10261f] text-white px-6 md:px-12 lg:px-20 py-20">
          <div className="max-w-7xl mx-auto">
            <p className="text-sm font-semibold tracking-[0.25em] text-[#b8e3d5] uppercase">
              We'd Love To Hear From You
            </p>

            <h1 className="text-4xl md:text-5xl font-bold mt-4">
              Get In Touch
            </h1>

            <p className="text-gray-300 mt-5 max-w-xl leading-relaxed">
              Have a question, suggestion or need assistance? Our team would
              love to help you.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="space-y-6">
              <div>
                <p className="text-sm text-[#1f5c46] font-semibold tracking-widest uppercase">
                  Contact Information
                </p>
                <h2 className="text-2xl font-bold text-[#10261f] mt-2">
                  Let's Talk
                </h2>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 flex gap-4">
                <div className="w-12 h-12 bg-[#f4efe4] rounded-xl flex items-center justify-center text-[#1f5c46]">
                  <Mail size={22} />
                </div>
                <div>
                  <h3 className="font-semibold text-[#10261f]">Email</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Send us your questions.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 flex gap-4">
                <div className="w-12 h-12 bg-[#f4efe4] rounded-xl flex items-center justify-center text-[#1f5c46]">
                  <Phone size={22} />
                </div>
                <div>
                  <h3 className="font-semibold text-[#10261f]">Phone</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    We're happy to assist.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 flex gap-4">
                <div className="w-12 h-12 bg-[#f4efe4] rounded-xl flex items-center justify-center text-[#1f5c46]">
                  <MapPin size={22} />
                </div>
                <div>
                  <h3 className="font-semibold text-[#10261f]">Location</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    ELYORA Customer Support
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-3xl p-7 md:p-10 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-[#f4efe4] text-[#1f5c46] flex items-center justify-center">
                  <MessageCircle size={23} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-[#10261f]">
                    Send Us a Message
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Fill out the form below.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-[#10261f] mb-2">
                      Your Name
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#10261f] mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#10261f] mb-2">
                    Subject
                  </label>
                  <input
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="What is this about?"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#10261f] mb-2">
                    Your Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    rows={6}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none resize-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-3 bg-[#10261f] text-white px-8 py-4 rounded-xl font-semibold hover:bg-[#1f5c46] transition disabled:opacity-60"
                >
                  {loading ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Contact;
