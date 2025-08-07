"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import { DisputeType, DisputeReason } from "@/types";
import apiService from "@/services/api";
import toast from "react-hot-toast";

export default function NewDisputePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    accountName: "",
    creditorName: "",
    accountNumber: "",
    disputeType: DisputeType.DUPLICATE_ACCOUNT,
    disputeReason: DisputeReason.NOT_MINE,
    description: "",
    evidence: "",
  });

  const [submitting, setSubmitting] = useState(false);

  // Update form fields
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (
      !formData.accountName.trim() ||
      !formData.creditorName.trim() ||
      !formData.description.trim()
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    setSubmitting(true);

    try {
      await apiService.createDispute(formData);
      toast.success("Dispute created successfully!");
      router.push("/disputes");
    } catch (error) {
      toast.error("Failed to create dispute");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center bg-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <h1 className="text-3xl font-extrabold text-secondary-900 text-center">
            Create New Dispute
          </h1>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="accountName"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Account Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="accountName"
                  name="accountName"
                  type="text"
                  required
                  value={formData.accountName}
                  onChange={handleChange}
                  className="input-field mt-1"
                  placeholder="Enter account name"
                />
              </div>

              <div>
                <label
                  htmlFor="creditorName"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Creditor Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="creditorName"
                  name="creditorName"
                  type="text"
                  required
                  value={formData.creditorName}
                  onChange={handleChange}
                  className="input-field mt-1"
                  placeholder="Enter creditor name"
                />
              </div>

              <div>
                <label
                  htmlFor="accountNumber"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Account Number (optional)
                </label>
                <input
                  id="accountNumber"
                  name="accountNumber"
                  type="text"
                  value={formData.accountNumber}
                  onChange={handleChange}
                  className="input-field mt-1"
                  placeholder="Enter account number"
                />
              </div>

              <div>
                <label
                  htmlFor="disputeType"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Dispute Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="disputeType"
                  name="disputeType"
                  required
                  value={formData.disputeType}
                  onChange={handleChange}
                  className="input-field mt-1"
                >
                  {Object.values(DisputeType).map((type) => (
                    <option key={type} value={type}>
                      {type.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="disputeReason"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Dispute Reason <span className="text-red-500">*</span>
                </label>
                <select
                  id="disputeReason"
                  name="disputeReason"
                  required
                  value={formData.disputeReason}
                  onChange={handleChange}
                  className="input-field mt-1"
                >
                  {Object.values(DisputeReason).map((reason) => (
                    <option key={reason} value={reason}>
                      {reason.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  required
                  value={formData.description}
                  onChange={handleChange}
                  className="input-field mt-1"
                  placeholder="Describe the dispute"
                />
              </div>

              <div>
                <label
                  htmlFor="evidence"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Evidence (optional)
                </label>
                <textarea
                  id="evidence"
                  name="evidence"
                  rows={3}
                  value={formData.evidence}
                  onChange={handleChange}
                  className="input-field mt-1"
                  placeholder="Add any evidence or notes"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full flex justify-center"
            >
              {submitting ? "Submitting..." : "Create Dispute"}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
