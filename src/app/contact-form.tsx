
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { backend } from "@/lib/backend";
import type { Database } from "@/db.types";

type EnquiryInsert =
  Database["public"]["Tables"]["enquiries"]["Insert"];

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const enquiry: EnquiryInsert = {
      customer_name: String(formData.get("customer_name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("phone") || "").trim() || null,
      company: String(formData.get("company") || "").trim() || null,
      service_required:
        String(formData.get("service_required") || "").trim() || null,
      project_budget:
        String(formData.get("project_budget") || "").trim() || null,
      message: String(formData.get("message") || "").trim(),      
    };
    if (
      !enquiry.customer_name ||
      !enquiry.email ||
      !enquiry.message
    ) {
      setMessageType("error");
      setMessage("Please complete your name, email and project message.");
      return;
    }

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const { error } = await backend()
        .from("enquiries")
        .insert(enquiry);

      if (error) {
        throw error;
      }

      form.reset();
      setMessageType("success");
      setMessage("Your enquiry has been received. We'll be in touch soon.");
    } catch (error) {
      console.error("FRAMEFORGE enquiry submission failed:", error);
      setMessageType("error");
      setMessage(
        "We couldn't submit your enquiry. Please try again in a moment."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="ff-contact-form" onSubmit={handleSubmit}>
      <div className="ff-contact-form-grid">
        <label>
          YOUR NAME *
          <input
            type="text"
            name="customer_name"
            placeholder="Your full name"
            autoComplete="name"
            maxLength={120}
            required
            disabled={loading}
          />
        </label>

        <label>
          EMAIL ADDRESS *
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
            required
            disabled={loading}
          />
        </label>

        <label>
          PHONE NUMBER
          <input
            type="tel"
            name="phone"
            placeholder="+91"
            autoComplete="tel"
            maxLength={30}
            disabled={loading}
          />
        </label>

        <label>
          COMPANY / BRAND
          <input
            type="text"
            name="company"
            placeholder="Your company or brand"
            autoComplete="organization"
            maxLength={150}
            disabled={loading}
          />
        </label>

        <label>
          SERVICE REQUIRED
          <select name="service_required" defaultValue="" disabled={loading}>
            <option value="">Select a service</option>
            <option value="Film & video production">Film & video production</option>
            <option value="Editing & post-production">Editing & post-production</option>
            <option value="Scripts & storytelling">Scripts & storytelling</option>
            <option value="Social media & content">Social media & content</option>
            <option value="PR & brand communication">PR & brand communication</option>
            <option value="Creative campaigns">Creative campaigns</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label>
          PROJECT BUDGET
          <select name="project_budget" defaultValue="" disabled={loading}>
            <option value="">Select a budget range</option>
            <option value="Under ₹10,000">Under ₹10,000</option>
            <option value="₹10,000 – ₹25,000">₹10,000 – ₹25,000</option>
            <option value="₹25,000 – ₹50,000">₹25,000 – ₹50,000</option>
            <option value="₹50,000 – ₹1,00,000">₹50,000 – ₹1,00,000</option>
            <option value="₹1,00,000+">₹1,00,000+</option>
            <option value="To be discussed">To be discussed</option>
          </select>
        </label>

        <label className="ff-contact-message-field">
          TELL US ABOUT YOUR PROJECT *
          <textarea
            name="message"
            placeholder="Tell us about your idea, goals, timeline and what you have in mind..."
            rows={5}
            maxLength={5000}
            required
            disabled={loading}
          />
        </label>
      </div>

      {message && (
        <p
          className={`ff-contact-feedback ${messageType}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}

      <button className="ff-contact-submit" type="submit" disabled={loading}>
        {loading ? "SENDING YOUR ENQUIRY..." : "SEND PROJECT ENQUIRY"}
        <span>{loading ? "…" : "↗"}</span>
      </button>

      <p className="ff-contact-required-note">* REQUIRED FIELDS</p>
    </form>
  );
}
