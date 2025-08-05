"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface ProposalData {
  clientName: string
  clientContact: string
  clientEmail: string
  date: string
  expirationDate: string
  product: string
  tier: string
  enrollments: string
  pricing: {
    subscriptionFee: number
    implementationFee: number
    addOnsFee: number
    professionalServicesFee: number
    cxpDiscount: number
    total: number
  }
  useCXPBundle: boolean
  isGuildMember: boolean
  selectedAddOns: string[]
  additionalEnrollments: number
  professionalHours: number
  paymentFrequency: string
}

interface PDFGeneratorProps {
  proposalData: ProposalData
  implementationFees: Record<string, { hours: number; fee: number }>
  userInfo: { name: string; email: string }
}

const addOns = {
  API: 500,
  FTP: 500,
  Embed: 500,
  SSO: 500,
  "SMS - Small (70k messages)": 500,
  "SMS - Medium (200k messages)": 750,
  "SMS - Large (700k messages)": 1500,
  "SMS - XL (1M messages)": 1800,
}

export default function PDFGenerator({ proposalData, implementationFees, userInfo }: PDFGeneratorProps) {
  const [showSignatureModal, setShowSignatureModal] = useState(false)
  const [recipientEmails, setRecipientEmails] = useState("")

  const generateProposalForSigning = () => {
    const pdfContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>ASAP Pricing Proposal - ${proposalData.clientName}</title>
  <style>
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
      margin: 0; 
      padding: 40px; 
      line-height: 1.6; 
      color: #333; 
      background: white;
    }
    .header { 
      text-align: center; 
      margin-bottom: 40px; 
      border-bottom: 3px solid #0066cc; 
      padding-bottom: 20px; 
    }
    .header h1 { 
      color: #0066cc; 
      margin: 0; 
      font-size: 32px; 
      font-weight: bold;
    }
    .client-info { 
      background: #f8f9fa; 
      padding: 20px; 
      border-radius: 8px; 
      margin: 20px 0;
    }
    .section { 
      margin: 30px 0; 
      page-break-inside: avoid;
    }
    .section h2 { 
      color: #0066cc; 
      border-bottom: 2px solid #e9ecef; 
      padding-bottom: 10px; 
      font-size: 22px;
    }
    .pricing-table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 20px 0; 
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .pricing-table th { 
      background: linear-gradient(135deg, #0066cc, #004499); 
      color: white; 
      padding: 15px; 
      text-align: left; 
      font-weight: bold;
    }
    .pricing-table td { 
      padding: 12px 15px; 
      border-bottom: 1px solid #e9ecef;
    }
    .pricing-table tr:nth-child(even) { 
      background-color: #f8f9fa;
    }
    .total-row { 
      font-weight: bold; 
      font-size: 18px; 
      background: linear-gradient(135deg, #0066cc, #004499) !important; 
      color: white;
    }
    .total-row td {
      padding: 15px;
      border: none;
    }
    .implementation-section {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
      border-left: 4px solid #0066cc;
    }
    .addon-section {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
      border-left: 4px solid #0066cc;
    }
    .addon-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #ddd;
    }
    .addon-item:last-child {
      border-bottom: none;
    }
    .addon-name {
      font-weight: bold;
      color: #0066cc;
      font-size: 16px;
    }
    .terms { 
      background: #f0f8ff; 
      padding: 25px; 
      border-radius: 8px; 
      margin: 20px 0; 
      border-left: 5px solid #0066cc;
    }
    .terms h3 {
      color: #0066cc;
      margin-top: 0;
    }
    .terms ul {
      margin: 0;
      padding-left: 20px;
    }
    .terms li {
      margin: 8px 0;
    }
    .signature-section { 
      margin-top: 50px; 
      border: 3px solid #0066cc; 
      padding: 30px; 
      border-radius: 12px; 
      background: #fafafa;
      page-break-inside: avoid;
    }
    .signature-section h2 {
      color: #0066cc;
      text-align: center;
      margin-bottom: 20px;
    }
    .signature-field { 
      border: 2px dashed #0066cc; 
      height: 100px; 
      margin: 20px 0; 
      background: white; 
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .signature-field:hover {
      background: #f0f8ff;
    }
    .signature-info { 
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-top: 30px;
    }
    .signature-info div { 
      margin-bottom: 15px;
    }
    .signature-label { 
      font-weight: bold; 
      margin-bottom: 5px; 
      color: #0066cc;
    }
    .editable-field {
      border: 1px solid #ccc;
      padding: 5px;
      min-height: 20px;
      background: white;
      cursor: text;
      border-radius: 3px;
    }
    .editable-field:focus {
      outline: 2px solid #0066cc;
      background: #f0f8ff;
    }
    .contact-info {
      background: #e9ecef;
      padding: 20px;
      border-radius: 8px;
      margin-top: 20px;
    }
    .submit-button {
      background: #0066cc; 
      color: white; 
      padding: 15px 30px; 
      border: none; 
      border-radius: 8px; 
      font-size: 16px; 
      font-weight: bold; 
      cursor: pointer; 
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      margin: 0 auto;
      display: block;
    }
    .submit-button:hover {
      background: #004499;
    }
    .discount-info {
      background: #e8f5e8;
      padding: 15px;
      border-radius: 6px;
      margin: 15px 0;
      border-left: 4px solid #28a745;
    }
    .discount-info div {
      color: #155724;
      font-weight: 500;
    }
    @media print {
      body { margin: 0; padding: 20px; }
      .signature-section { page-break-before: always; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div style="display: flex; align-items: center; justify-content: center; gap: 20px; margin-bottom: 20px;">
      <img src="/images/asap-logo.png" alt="ASAP Logo" style="height: 60px; width: auto;" />
    </div>
    <h1>ASAP Pricing Proposal</h1>
  </div>

  <div class="client-info">
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
      <div>
        <strong>To:</strong> ${proposalData.clientName || "[Client Name]"}<br>
        <strong>Attn:</strong> ${proposalData.clientContact || "[Contact Person]"}<br>
        <strong>Email:</strong> ${proposalData.clientEmail || "[Client Email]"}
      </div>
      <div>
        <strong>Date:</strong> ${proposalData.date}<br>
        <strong>Expires:</strong> ${proposalData.expirationDate}
      </div>
    </div>
  </div>

  <div class="section">
    <h2>Pricing Outline</h2>
    <table class="pricing-table">
      <thead>
        <tr>
          <th style="width: 40%;">Service</th>
          <th style="width: 40%;">Description</th>
          <th style="width: 20%;">Annual Payment</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Annual Subscription</strong></td>
          <td>${proposalData.product}<br><small>${proposalData.tier} (${proposalData.enrollments})</small></td>
          <td style="text-align: right; font-weight: bold;">$${proposalData.pricing.subscriptionFee.toLocaleString()}</td>
        </tr>
        ${
          proposalData.pricing.addOnsFee > 0
            ? `
        <tr>
          <td><strong>Premium Add-ons</strong></td>
          <td style="padding-left: 20px;">${proposalData.selectedAddOns.map((addon) => `• ${addon}`).join("<br>")}</td>
          <td style="text-align: right; font-weight: bold;">$${proposalData.pricing.addOnsFee.toLocaleString()}</td>
        </tr>
        `
            : ""
        }
        <tr class="total-row">
          <td colspan="2"><strong>TOTAL ANNUAL PAYMENTS</strong></td>
          <td style="text-align: right;"><strong>$${(proposalData.pricing.subscriptionFee + proposalData.pricing.addOnsFee).toLocaleString()}</strong></td>
        </tr>
      </tbody>
    </table>
    
    ${
      proposalData.useCXPBundle || proposalData.isGuildMember
        ? `
    <div class="discount-info">
      <div>
        ${proposalData.useCXPBundle ? `• ConnexPoint bundle discount applied: -$${proposalData.pricing.cxpDiscount.toLocaleString()}<br>` : ""}
        ${proposalData.isGuildMember ? `• Guild member implementation discount applied: -$${implementationFees[proposalData.tier]?.fee || 0}` : ""}
      </div>
    </div>
    `
        : ""
    }
  </div>

  ${
    proposalData.selectedAddOns.length > 0
      ? `
  <div class="addon-section">
    <h3 style="color: #0066cc; margin-top: 0;">Selected Add-ons Details</h3>
    ${proposalData.selectedAddOns
      .map(
        (addon) => `
    <div class="addon-item">
      <div class="addon-name">${addon}</div>
      <div style="font-weight: bold; color: #0066cc; font-size: 16px;">$${addOns[addon as keyof typeof addOns]?.toLocaleString() || "0"}/year</div>
    </div>
    `,
      )
      .join("")}
  </div>
  `
      : ""
  }

  <div class="implementation-section">
    <h3 style="color: #0066cc; margin-top: 0;">Implementation Services (One-Time Fee)</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="padding: 8px 0; width: 60%;"><strong>${implementationFees[proposalData.tier]?.hours} Professional Hours</strong><br>
            <small>${proposalData.isGuildMember ? "Complimentary for Guild Members" : "Includes setup, training & support"}</small></td>
        <td style="text-align: right; font-weight: bold; font-size: 18px;">$${proposalData.pricing.implementationFee.toLocaleString()}</td>
      </tr>
      ${
        proposalData.pricing.professionalServicesFee > 0
          ? `
      <tr>
        <td style="padding: 8px 0;"><strong>Professional Services</strong><br>
            <small>${proposalData.professionalHours} hours of expert consultation</small></td>
        <td style="text-align: right; font-weight: bold; font-size: 18px;">$${proposalData.pricing.professionalServicesFee.toLocaleString()}</td>
      </tr>
      `
          : ""
      }
    </table>
  </div>

  <div class="section">
    <h2>Payment Processing (ConnexPoint)</h2>
    <table class="pricing-table">
      <thead>
        <tr>
          <th>Payment Method</th>
          <th>Processing Rate</th>
          <th>Per Transaction Fee</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>ACH/Bank Transfer</strong></td><td>1.00%</td><td>$0.30</td></tr>
        <tr><td><strong>Visa/Mastercard/Discover</strong></td><td>2.99%</td><td>$0.30</td></tr>
        <tr><td><strong>American Express</strong></td><td>3.49%</td><td>$0.30</td></tr>
      </tbody>
    </table>
  </div>

  <div class="terms">
    <h3>Contract Terms & Conditions</h3>
    <ul>
      <li><strong>Contract Duration:</strong> 12 months from signing with automatic annual renewal</li>
      <li><strong>Cancellation Policy:</strong> 30-day written notice required prior to renewal date</li>
      <li><strong>Implementation Timeline:</strong> Professional hours expire 60 days after platform launch</li>
      <li><strong>Payment Terms:</strong> First subscription payment due at contract signing</li>
      <li><strong>Project Kickoff:</strong> Scheduled immediately upon payment receipt</li>
      <li><strong>ConnexPoint Commitment:</strong> Bundle discount varies by tier and product. Applies annually while using ConnexPoint. Discontinuation results in discount removal (prorated as applicable)</li>
      <li><strong>Annual Adjustment:</strong> 4% annual price increase subject to change</li>
    </ul>
  </div>

  <div class="signature-section">
    <h2>Electronic Signature & Agreement</h2>
    <p style="text-align: center; font-size: 16px; margin-bottom: 25px;">
      By signing below, I acknowledge that I have reviewed, understood, and agree to all terms and conditions outlined in this proposal. 
      I authorize ASAP to proceed with implementation and billing as specified.
    </p>
    
    <div class="signature-field" id="signature-field" onclick="addSignature()">
      <div style="color: #999; font-style: italic;">Click here to add your electronic signature</div>
    </div>

    <div class="signature-info">
      <div>
        <div class="signature-label">Authorized Signatory:</div>
        <div class="editable-field" onclick="makeEditable(this)" contenteditable="false">Click to enter your full name</div>
        
        <div class="signature-label">Title/Position:</div>
        <div class="editable-field" onclick="makeEditable(this)" contenteditable="false">Click to enter your title</div>
      </div>
      <div>
        <div class="signature-label">Date Signed:</div>
        <div class="editable-field" id="date-field" onclick="makeEditable(this)" contenteditable="false">Click to enter date</div>
        
        <div class="signature-label">Email Address:</div>
        <div class="editable-field" onclick="makeEditable(this)" contenteditable="false">Click to enter your email</div>
      </div>
    </div>

    <div style="text-align: center; margin: 30px 0;">
      <button onclick="submitSignedProposal()" class="submit-button">
        Submit Signed Proposal
      </button>
      <p style="font-size: 12px; color: #666; margin-top: 10px;">
        Click to send your completed proposal back to your ASAP representative
      </p>
    </div>

    <div class="contact-info">
      <h4 style="margin-top: 0; color: #0066cc;">Questions? Contact Your ASAP Representative</h4>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div>
          <strong>${userInfo.name || "Your ASAP Representative"}</strong><br>
          ASAP Client Success & Sales Director<br>
          ${userInfo.email || "contact@asap.com"}
        </div>
        <div>
          <strong>Next Steps:</strong><br>
          1. Complete electronic signature above<br>
          2. Click Submit to send back to ASAP<br>
          3. Your sales rep will be automatically CC'd<br>
          4. Receive welcome packet & kickoff scheduling<br>
          5. Begin your ASAP journey!
        </div>
      </div>
    </div>
  </div>

  <div style="text-align: center; margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
    <p style="margin: 0; color: #666; font-size: 14px;">
      <strong>Document ID:</strong> ASAP-${Date.now()}<br>
      <strong>Generated:</strong> ${new Date().toLocaleString()}<br>
      <em>This is a legally binding electronic document when properly executed.</em><br>
      <strong>Please return signed document to:</strong> ${userInfo.email || "contact@asap.com"}<br>
      <small>Your sales representative will automatically receive a copy</small>
    </p>
  </div>

  <script>
    function makeEditable(element) {
      element.contentEditable = true;
      element.focus();
      element.style.background = '#f0f8ff';
    }
    
    function addSignature() {
      const signatureField = document.getElementById('signature-field');
      const name = prompt('Please enter your full name for electronic signature:');
      if (name && name.trim()) {
        signatureField.innerHTML = '<div style="font-family: \\'Brush Script MT\\', cursive; font-size: 24px; color: #0066cc; font-weight: bold;">' + name.trim() + '</div>';
      }
    }
    
    function setCurrentDate() {
      const dateField = document.getElementById('date-field');
      if (dateField) {
        const today = new Date().toLocaleDateString();
        dateField.textContent = today;
      }
    }
    
    function submitSignedProposal() {
      const signatureField = document.getElementById('signature-field');
      if (!signatureField.innerHTML.includes('font-family')) {
        alert('Please add your electronic signature before submitting.');
        return;
      }
      
      const editableFields = document.querySelectorAll('.editable-field');
      let allFieldsFilled = true;
      editableFields.forEach(field => {
        if (field.textContent.includes('Click to enter') || field.textContent.trim() === '') {
          allFieldsFilled = false;
        }
      });
      
      if (!allFieldsFilled) {
        alert('Please fill in all required information fields before submitting.');
        return;
      }
      
      alert('Thank you! Your signed proposal has been submitted to ${userInfo.email || "your ASAP representative"}. You will receive a confirmation email shortly.');
      
      const emailBody = encodeURIComponent('Please find my completed and signed ASAP proposal attached. I look forward to moving forward with this partnership.');
      const emailSubject = encodeURIComponent('Signed ASAP Proposal - ${proposalData.clientName}');
      const ccEmail = encodeURIComponent('${userInfo.email || "contact@asap.com"}');
      window.location.href = 'mailto:${userInfo.email || "contact@asap.com"}?cc=' + ccEmail + '&subject=' + emailSubject + '&body=' + emailBody;
    }
    
    window.onload = function() {
      setCurrentDate();
    }
  </script>
</body>
</html>`

    try {
      const blob = new Blob([pdfContent], { type: "text/html" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `ASAP_Proposal_${proposalData.clientName?.replace(/\s+/g, "_") || "Client"}_${new Date().toISOString().split("T")[0]}.html`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error generating proposal:", error)
      alert("There was an error generating the proposal. Please try again.")
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Button
          className="w-full"
          onClick={() => {
            console.log("Generated Proposal:", proposalData)
            alert("Proposal data ready! Check console for details.")
          }}
        >
          Preview Proposal
        </Button>

        <Button className="w-full bg-transparent" variant="outline" onClick={() => setShowSignatureModal(true)}>
          Prepare for Client Signature
        </Button>
      </div>

      {showSignatureModal && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Prepare Proposal for Client Signature</CardTitle>
            <CardDescription>
              Generate a proposal document that can be sent to the client for electronic signature
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-md mb-4">
              <h4 className="font-semibold text-blue-900 mb-2">Sending Instructions</h4>
              <p className="text-sm text-blue-800 mb-2">
                This will generate a proposal document with empty signature fields that you can send to your client. The
                client will be able to:
              </p>
              <ul className="text-sm text-blue-800 list-disc list-inside space-y-1">
                <li>Click on the signature field to add their electronic signature</li>
                <li>Click on any information field to edit their details</li>
                <li>Save the completed document and return it to you</li>
              </ul>
            </div>

            <div>
              <Label htmlFor="recipientEmails">Client Email Addresses</Label>
              <Input
                id="recipientEmails"
                type="email"
                value={recipientEmails}
                onChange={(e) => setRecipientEmails(e.target.value)}
                placeholder="client@organization.com, backup@organization.com"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Separate multiple emails with commas. These are the recipients who should sign the proposal.
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-md">
              <h4 className="font-semibold mb-2">What happens next:</h4>
              <ol className="text-sm text-gray-700 list-decimal list-inside space-y-1">
                <li>Download the generated proposal document</li>
                <li>Send it via email to the client addresses listed above</li>
                <li>Client completes the electronic signature fields</li>
                <li>Client returns the signed document to you</li>
              </ol>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={generateProposalForSigning} className="flex-1">
                Generate Proposal for Client Signature
              </Button>
              <Button variant="outline" onClick={() => setShowSignatureModal(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
