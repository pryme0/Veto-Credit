"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Layout from "@/components/Layout";
import { DisputeType, DisputeReason, DisputeStatus } from "@/types";
import apiService from "@/services/api";
import toast from "react-hot-toast";

export default function EditDisputePage() {
  const router = useRouter();
  const { id }: any = useParams();

  const [formData, setFormData] = useState({
    accountName: "",
    creditorName: "",
    accountNumber: "",
    disputeType: DisputeType.DUPLICATE_ACCOUNT,
    disputeReason: DisputeReason.NOT_MINE,
    description: "",
    evidence: "",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadDispute();
  }, [id]);

  const loadDispute = async () => {
    try {
      const response = await apiService.getDispute(id);
      const dispute = response.data;
      setFormData({
        accountName: dispute.accountName || "",
        creditorName: dispute.creditorName || "",
        accountNumber: dispute.accountNumber || "",
        disputeType: dispute.disputeType,
        disputeReason: dispute.disputeReason,
        description: dispute.description || "",
        evidence: dispute.evidence || "",
      });
    } catch (error) {
      console.log({ error });
      toast.error("Failed to load dispute data");
      router.push("/disputes");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {};

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center bg-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <h1 className="text-3xl font-extrabold text-secondary-900 text-center">
            Edit Dispute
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
              disabled={true}
              className="btn-primary w-full flex justify-center"
            >
              {submitting ? "Updating..." : "Update Dispute"}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
