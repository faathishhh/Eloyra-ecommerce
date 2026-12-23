
import PageBanner from "../../components/PageBanner";
import { useMutation } from "@tanstack/react-query";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AxiosError } from "axios";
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

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// VALIDATION
const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .email("Please enter a valid email address."),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must contain at least 3 characters."),
  message: z
    .string()
    .trim()
    .min(10, "Message must contain at least 10 characters."),
});

type ContactFormData = z.infer<typeof contactSchema>;

interface ContactResponse {
  detail?: string;
}

interface ApiErrorData {
  detail?: string;
  [key: string]: unknown;
}

const defaultValues: ContactFormData = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function Contact() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const contactMutation = useMutation<
    ContactResponse,
    AxiosError<ApiErrorData>,
    ContactFormData
  >({
    mutationFn: async (formData) => {
      const response = await API.post<ContactResponse>("contact/", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      return response.data;
    },

    onSuccess: (data) => {
      toast.success(data?.detail || "Message sent successfully!");
      reset(defaultValues);
    },

    onError: (error) => {
      console.error(
        "Contact API Error:",
        error.response?.data || error.message,
      );

      const data = error.response?.data;

      if (data && typeof data === "object" && !data.detail) {
        Object.entries(data).forEach(([field, messages]) => {
          if (field in defaultValues) {
            setError(field as keyof ContactFormData, {
              type: "server",
              message: Array.isArray(messages)
                ? String(messages[0])
                : String(messages),
            });
          }
        });
      }

      toast.error(
        data?.detail || "Failed to send message. Please try again.",
      );
    },
  });

  const handleContactSubmit: SubmitHandler<ContactFormData> = (formData) => {
    contactMutation.mutate(formData);
  };

  const loading = contactMutation.isPending;

  return (
    <>
      <Navbar />
      <PageBanner />

      <main className="min-h-screen bg-[#f4efe4]">
        <section className="bg-[#10261f] px-6 py-20 text-white md:px-12 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#b8e3d5]">
              We'd Love To Hear From You
            </p>

            <h1 className="mt-4 text-4xl font-bold md:text-5xl">
              Get In Touch
            </h1>

            <p className="mt-5 max-w-xl leading-relaxed text-gray-300">
              Have a question, suggestion or need assistance? Our team would
              love to help you.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 lg:px-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-[#1f5c46]">
                  Contact Information
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#10261f]">
                  Let's Talk
                </h2>
              </div>

              <div className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f4efe4] text-[#1f5c46]">
                  <Mail size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#10261f]">Email</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Send us your questions.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f4efe4] text-[#1f5c46]">
                  <Phone size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#10261f]">Phone</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    We're happy to assist.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f4efe4] text-[#1f5c46]">
                  <MapPin size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#10261f]">Location</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    ELYORA Customer Support
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm md:p-10 lg:col-span-2">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f4efe4] text-[#1f5c46]">
                  <MessageCircle size={23} />
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-[#10261f]">
                    Send Us a Message
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Fill out the form below.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit(handleContactSubmit)}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-[#10261f]"
                    >
                      Your Name
                    </Label>

                    <Input
                      id="contact-name"
                      {...register("name")}
                      placeholder="Enter your name"
                      aria-invalid={!!errors.name}
                      className="h-12 rounded-xl border-gray-200 px-4 focus-visible:ring-[#1f5c46]"
                    />

                    {errors.name && (
                      <p className="text-xs text-red-600">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-[#10261f]"
                    >
                      Email Address
                    </Label>

                    <Input
                      id="contact-email"
                      type="email"
                      {...register("email")}
                      placeholder="Enter your email"
                      aria-invalid={!!errors.email}
                      className="h-12 rounded-xl border-gray-200 px-4 focus-visible:ring-[#1f5c46]"
                    />

                    {errors.email && (
                      <p className="text-xs text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="contact-subject"
                    className="text-sm font-medium text-[#10261f]"
                  >
                    Subject
                  </Label>

                  <Input
                    id="contact-subject"
                    {...register("subject")}
                    placeholder="What is this about?"
                    aria-invalid={!!errors.subject}
                    className="h-12 rounded-xl border-gray-200 px-4 focus-visible:ring-[#1f5c46]"
                  />

                  {errors.subject && (
                    <p className="text-xs text-red-600">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="contact-message"
                    className="text-sm font-medium text-[#10261f]"
                  >
                    Your Message
                  </Label>

                  <Textarea
                    id="contact-message"
                    {...register("message")}
                    placeholder="Write your message here..."
                    rows={6}
                    aria-invalid={!!errors.message}
                    className="min-h-36 resize-none rounded-xl border-gray-200 px-4 py-3 focus-visible:ring-[#1f5c46]"
                  />

                  {errors.message && (
                    <p className="text-xs text-red-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-3 rounded-xl bg-[#10261f] px-8 py-6 font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Contact;
