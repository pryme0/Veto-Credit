"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { DisputeType } from "@/types";
import apiService from "@/services/api";
import toast from "react-hot-toast";
import { SparklesIcon, DocumentTextIcon } from "@heroicons/react/24/outline";

export default function AiPage() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [generatedLetter, setGeneratedLetter] = useState("");
  const [loading, setLoading] = useState(false);

  // Dispute fields
  const [accountName, setAccountName] = useState("");
  const [creditorName, setCreditorName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [disputeType, setDisputeType] = useState<DisputeType>(
    DisputeType.DUPLICATE_ACCOUNT
  );

  const handleGenerateLetter = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    if (!accountName || !creditorName || !disputeType) {
      toast.error("Please fill out all dispute fields");
      return;
    }

    const disputePayload = {
      userId: user?.id,
      accountName,
      creditorName,
      accountNumber,
      description: prompt,
      disputeType,
    };

    setLoading(true);
    try {
      const response = await apiService.generateLetter(prompt, disputePayload);
      setGeneratedLetter(response.data);
      toast.success("Letter generated successfully!");
    } catch (error) {
      toast.error("Failed to generate letter");
    } finally {
      setLoading(false);
    }
  };

const handleExportPdf = async () => {
  if (!generatedLetter) {
    toast.error("No letter to export");
    return;
  }
  const handleExportPdf = async () => {
    if (!generatedLetter) {
      toast.error("No letter to export");
      return;
    }

    const disputePayload = {
      userId: user?.id,
      accountName,
      creditorName,
      accountNumber,
      description: prompt,
      disputeType,
    };

    try {
      // Call API endpoint that triggers file download
      const url = "/ai/export-pdf";

      // Prepare request payload
      const payload = {
        content: generatedLetter,
        disputeData: disputePayload,
      };

      // Using fetch with 'blob' response to handle file download manually
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to export PDF");
      }

      // Get blob from response
      const blob = await response.blob();

      // Create object URL and trigger download
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "dispute-letter.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      toast.success("PDF exported successfully!");
    } catch (error) {
      toast.error("Failed to export PDF");
    }
  };
  const disputePayload = {
    userId: user?.id,
    accountName,
    creditorName,
    accountNumber,
    description: prompt,
    disputeType,
  };

  try {
    const response = await apiService.exportPdf(
      generatedLetter,
      disputePayload
    );
    const base64Pdf = response.data.base64Pdf;

    // Convert base64 to blob
    const byteCharacters = atob(base64Pdf);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "dispute-letter.pdf");
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);

    toast.success("PDF exported successfully!");
  } catch (error) {
    toast.error("Failed to export PDF");
  }
};


  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">
            AI Assistant
          </h1>
          <p className="text-secondary-600">
            Generate professional dispute letters with AI assistance.
          </p>
        </div>

        {/* AI Letter Generator */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-4">
            <SparklesIcon className="h-6 w-6 text-primary-600" />
            <h3 className="text-lg font-medium text-secondary-900">
              Generate Dispute Letter
            </h3>
          </div>

          <div className="space-y-4">
            {/* Account Name */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Account Name
              </label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="input-field"
                placeholder="e.g., Capital One Credit Card"
              />
            </div>

            {/* Creditor Name */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Creditor Name
              </label>
              <input
                type="text"
                value={creditorName}
                onChange={(e) => setCreditorName(e.target.value)}
                className="input-field"
                placeholder="e.g., Capital One"
              />
            </div>

            {/* Account Number */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="input-field"
                placeholder="e.g., 1234-5678-9012"
              />
            </div>

            {/* Dispute Type */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Dispute Type
              </label>
              <select
                value={disputeType}
                onChange={(e) => setDisputeType(e.target.value as DisputeType)}
                className="input-field"
              >
                <option value="incorrect_information">
                  Incorrect Information
                </option>
                <option value="identity_theft">Identity Theft</option>
                <option value="fraud">Fraud</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Describe the Dispute
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="input-field h-32 resize-none"
                placeholder="Explain why you’re disputing the account, any evidence, or details that should be included."
              />
            </div>

            {/* Generate Button */}
            <div className="flex space-x-4">
              <button
                onClick={handleGenerateLetter}
                disabled={loading}
                className="btn-primary flex items-center space-x-2"
              >
                <SparklesIcon className="h-5 w-5" />
                <span>{loading ? "Generating..." : "Generate Letter"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Generated Letter */}
        {generatedLetter && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <DocumentTextIcon className="h-6 w-6 text-green-600" />
                <h3 className="text-lg font-medium text-secondary-900">
                  Generated Letter
                </h3>
              </div>
              <button onClick={handleExportPdf} className="btn-secondary">
                Export PDF
              </button>
            </div>

            <div className="bg-secondary-50 p-4 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm text-secondary-900 font-mono">
                {generatedLetter}
              </pre>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
