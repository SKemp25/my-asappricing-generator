"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import PDFGenerator from "@/components/pdf-generator"

// Pricing data structure
const pricingData = {
  "ASAP Platform Core": {
    "Tier 5": { enrollments: "1-500", price: 3500, bundlePrice: 2500 },
    "Tier 4": { enrollments: "501-2,000", price: 4500, bundlePrice: 3500 },
    "Tier 3": { enrollments: "2,001-5,000", price: 6000, bundlePrice: 5000 },
    "Tier 2": { enrollments: "5,001-7,500", price: 8500, bundlePrice: 7500 },
    "Tier 1": { enrollments: "7,501+", price: 8500, bundlePrice: 7500, perEnrollment: 0.65 },
  },
  "ASAP Platform Core + Private Lessons": {
    "Tier 5": { enrollments: "1-500", price: 4500, bundlePrice: 3500 },
    "Tier 4": { enrollments: "501-2,000", price: 5500, bundlePrice: 4500 },
    "Tier 3": { enrollments: "2,001-5,000", price: 7500, bundlePrice: 6500 },
    "Tier 2": { enrollments: "5,001-7,500", price: 13000, bundlePrice: 10000 },
    "Tier 1": { enrollments: "7,501+", price: 15000, bundlePrice: 12000, perEnrollment: 1.0 },
  },
  "ASAP Platform Core + CASAS TOPS": {
    "Tier 5": { enrollments: "1-500", price: 4500, bundlePrice: 3500 },
    "Tier 4": { enrollments: "501-2,000", price: 6500, bundlePrice: 5500 },
    "Tier 3": { enrollments: "2,001-5,000", price: 8500, bundlePrice: 7500 },
    "Tier 2": { enrollments: "5,001-7,500", price: 13000, bundlePrice: 12000 },
    "Tier 1": { enrollments: "7,501+", price: 15000, bundlePrice: 14000, perEnrollment: 1.25 },
  },
}

const implementationFees = {
  "Tier 5": { hours: 8, fee: 1100 },
  "Tier 4": { hours: 12, fee: 1800 },
  "Tier 3": { hours: 16, fee: 2700 },
  "Tier 2": { hours: 20, fee: 3200 },
  "Tier 1": { hours: 20, fee: 3200 },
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

export default function ASAPPricingTool() {
  const [selectedProduct, setSelectedProduct] = useState("")
  const [selectedTier, setSelectedTier] = useState("")
  const [useCXPBundle, setUseCXPBundle] = useState(false)
  const [isGuildMember, setIsGuildMember] = useState(false)
  const [additionalEnrollments, setAdditionalEnrollments] = useState(0)
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([])
  const [professionalHours, setProfessionalHours] = useState(0)
  const [clientName, setClientName] = useState("")
  const [clientContact, setClientContact] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [paymentFrequency, setPaymentFrequency] = useState("annually")
  const [userName, setUserName] = useState("")
  const [userEmail, setUserEmail] = useState("")

  const [pricing, setPricing] = useState({
    subscriptionFee: 0,
    implementationFee: 0,
    addOnsFee: 0,
    professionalServicesFee: 0,
    cxpDiscount: 0,
    guildDiscount: 0,
    total: 0,
  })

  useEffect(() => {
    calculatePricing()
  }, [
    selectedProduct,
    selectedTier,
    useCXPBundle,
    isGuildMember,
    additionalEnrollments,
    selectedAddOns,
    professionalHours,
  ])

  const calculateCXPDiscount = () => {
    if (!selectedProduct || !selectedTier || !useCXPBundle) return 0

    const productData = pricingData[selectedProduct as keyof typeof pricingData]
    const tierData = productData[selectedTier as keyof typeof productData]

    // Calculate base discount (difference between regular price and bundle price)
    let discount = tierData.price - tierData.bundlePrice

    // Add per-enrollment discount for Tier 1
    if (selectedTier === "Tier 1" && additionalEnrollments > 0) {
      const perEnrollmentDiscount = tierData.perEnrollment || 0
      discount += additionalEnrollments * perEnrollmentDiscount
    }

    return discount
  }

  const calculatePricing = () => {
    if (!selectedProduct || !selectedTier) {
      setPricing({
        subscriptionFee: 0,
        implementationFee: 0,
        addOnsFee: 0,
        professionalServicesFee: 0,
        cxpDiscount: 0,
        guildDiscount: 0,
        total: 0,
      })
      return
    }

    const productData = pricingData[selectedProduct as keyof typeof pricingData]
    const tierData = productData[selectedTier as keyof typeof productData]
    const implData = implementationFees[selectedTier as keyof typeof implementationFees]

    let subscriptionFee = useCXPBundle ? tierData.bundlePrice : tierData.price

    // Add per-enrollment fee for Tier 1
    if (selectedTier === "Tier 1" && additionalEnrollments > 0) {
      const perEnrollmentRate = tierData.perEnrollment || 0
      subscriptionFee += additionalEnrollments * perEnrollmentRate
    }

    const implementationFeeValue = isGuildMember ? 0 : implData.fee
    const addOnsFee = selectedAddOns.reduce((total, addOn) => total + addOns[addOn as keyof typeof addOns], 0)
    const professionalServicesFee = professionalHours * 200

    const cxpDiscount = calculateCXPDiscount()
    const guildDiscount = isGuildMember ? implData.fee : 0

    const total = subscriptionFee + implementationFeeValue + addOnsFee + professionalServicesFee

    setPricing({
      subscriptionFee,
      implementationFee: implementationFeeValue,
      addOnsFee,
      professionalServicesFee,
      cxpDiscount,
      guildDiscount,
      total,
    })
  }

  const handleAddOnChange = (addOn: string, checked: boolean) => {
    if (checked) {
      setSelectedAddOns([...selectedAddOns, addOn])
    } else {
      setSelectedAddOns(selectedAddOns.filter((item) => item !== addOn))
    }
  }

  const generateProposal = () => {
    const currentDate = new Date().toLocaleDateString()
    const expirationDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toLocaleDateString()

    return {
      clientName,
      clientContact,
      clientEmail,
      date: currentDate,
      expirationDate,
      product: selectedProduct,
      tier: selectedTier,
      enrollments:
        pricingData[selectedProduct as keyof typeof pricingData][selectedTier as keyof typeof pricingData].enrollments,
      pricing,
      useCXPBundle,
      isGuildMember,
      selectedAddOns,
      additionalEnrollments,
      professionalHours,
      paymentFrequency,
      preparedBy: userName,
      title: "ASAP Client Success & Sales Director",
      userEmail: userEmail,
    }
  }

  const getCXPDiscountDisplay = () => {
    if (!selectedProduct || !selectedTier) return "$1,000"
    const discount = calculateCXPDiscount()
    return `$${discount.toLocaleString()}`
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-4">
          <img src="/images/asap-logo.png" alt="ASAP Logo" className="h-16 w-auto" />
        </div>
        <h1 className="text-3xl font-bold">ASAP Pricing Proposal Generator</h1>
        <p className="text-muted-foreground">Configure your ASAP platform pricing proposal</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Select your product options and requirements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Client Information */}
            <div className="space-y-4">
              <h3 className="font-semibold">Client Information</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Enter client name"
                  />
                </div>
                <div>
                  <Label htmlFor="clientContact">Contact Person</Label>
                  <Input
                    id="clientContact"
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                    placeholder="Enter contact person"
                  />
                </div>
                <div>
                  <Label htmlFor="clientEmail">Email Address</Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="client@organization.com"
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-semibold">Sales Representative Information</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="userName">Your Name</Label>
                  <Input
                    id="userName"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <Label htmlFor="userEmail">Your Email</Label>
                  <Input
                    id="userEmail"
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="your.email@asap.com"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Product Selection */}
            <div className="space-y-4">
              <h3 className="font-semibold">Product Selection</h3>
              <div>
                <Label>Product Type</Label>
                <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ASAP Platform Core">ASAP Platform Core</SelectItem>
                    <SelectItem value="ASAP Platform Core + Private Lessons">
                      ASAP Platform Core + Private Lessons
                    </SelectItem>
                    <SelectItem value="ASAP Platform Core + CASAS TOPS">ASAP Platform Core + CASAS TOPS</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Tier (Based on Enrollments)</Label>
                <Select value={selectedTier} onValueChange={setSelectedTier}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tier 5">Tier 5 (1-500 enrollments)</SelectItem>
                    <SelectItem value="Tier 4">Tier 4 (501-2,000 enrollments)</SelectItem>
                    <SelectItem value="Tier 3">Tier 3 (2,001-5,000 enrollments)</SelectItem>
                    <SelectItem value="Tier 2">Tier 2 (5,001-7,500 enrollments)</SelectItem>
                    <SelectItem value="Tier 1">Tier 1 (7,501+ enrollments)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedTier === "Tier 1" && (
                <div>
                  <Label htmlFor="additionalEnrollments">Additional Enrollments (beyond 7,500)</Label>
                  <Input
                    id="additionalEnrollments"
                    type="number"
                    value={additionalEnrollments}
                    onChange={(e) => setAdditionalEnrollments(Number.parseInt(e.target.value) || 0)}
                    placeholder="0"
                    min="0"
                  />
                </div>
              )}
            </div>

            <Separator />

            {/* Options */}
            <div className="space-y-4">
              <h3 className="font-semibold">Options</h3>
              <div className="flex items-center space-x-2">
                <Checkbox id="cxpBundle" checked={useCXPBundle} onCheckedChange={setUseCXPBundle} />
                <Label htmlFor="cxpBundle">Use ConnexPoint (CXP) Bundle Discount</Label>
                <Badge variant="secondary">-{getCXPDiscountDisplay()}</Badge>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="guildMember" checked={isGuildMember} onCheckedChange={setIsGuildMember} />
                <Label htmlFor="guildMember">National Guild for Community Arts Education Member</Label>
                <Badge variant="secondary">Free Implementation</Badge>
              </div>
            </div>

            <Separator />

            {/* Add-ons */}
            <div className="space-y-4">
              <h3 className="font-semibold">Optional Add-ons</h3>
              <div className="grid grid-cols-1 gap-3">
                {Object.entries(addOns).map(([addOn, price]) => (
                  <div key={addOn} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={addOn}
                        checked={selectedAddOns.includes(addOn)}
                        onCheckedChange={(checked) => handleAddOnChange(addOn, checked as boolean)}
                      />
                      <Label htmlFor={addOn}>{addOn}</Label>
                    </div>
                    <Badge variant="outline">${price}/year</Badge>
                  </div>
                ))}
              </div>

              <div>
                <Label htmlFor="professionalHours">Professional Services Hours</Label>
                <Input
                  id="professionalHours"
                  type="number"
                  value={professionalHours}
                  onChange={(e) => setProfessionalHours(Number.parseInt(e.target.value) || 0)}
                  placeholder="0"
                  min="0"
                />
                <p className="text-sm text-muted-foreground mt-1">$200 per hour</p>
              </div>
            </div>

            <Separator />

            {/* Payment Options */}
            <div className="space-y-4">
              <h3 className="font-semibold">Payment Options</h3>
              <div>
                <Label>Payment Frequency</Label>
                <Select value={paymentFrequency} onValueChange={setPaymentFrequency}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="annually">Annually</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  Monthly, quarterly, and bi-annual payments require storing payment information in your ASAP system
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing Summary</CardTitle>
            <CardDescription>Your customized ASAP pricing proposal</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedProduct && selectedTier ? (
              <>
                <div className="space-y-3">
                  <div className="bg-gray-50 p-3 rounded-md">
                    <h4 className="font-semibold mb-2">Implementation Services (One-Time)</h4>
                    <div className="flex justify-between items-center">
                      <span>
                        Implementation Services (
                        {implementationFees[selectedTier as keyof typeof implementationFees]?.hours} hours)
                      </span>
                      <span className="font-semibold">${pricing.implementationFee.toLocaleString()}</span>
                    </div>
                    {pricing.professionalServicesFee > 0 && (
                      <div className="flex justify-between items-center mt-2">
                        <span>Professional Services (One-time)</span>
                        <span className="font-semibold">${pricing.professionalServicesFee.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Annual Subscription Fee</span>
                    <span className="font-semibold">${pricing.subscriptionFee.toLocaleString()}</span>
                  </div>

                  {pricing.addOnsFee > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Add-ons (Annual)</span>
                      <span className="font-semibold">${pricing.addOnsFee.toLocaleString()}</span>
                    </div>
                  )}

                  <Separator />

                  {selectedAddOns.length > 0 && (
                    <>
                      <div className="space-y-2">
                        <h4 className="font-semibold">Selected Add-ons (Annual)</h4>
                        <div className="text-sm space-y-1 ml-4">
                          {selectedAddOns.map((addOn) => (
                            <div key={addOn} className="flex justify-between">
                              <span>• {addOn}</span>
                              <span className="font-medium">${addOns[addOn as keyof typeof addOns]}/year</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <Separator />
                    </>
                  )}

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span>Total Annual Payments</span>
                      <span>${(pricing.subscriptionFee + pricing.addOnsFee).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span>Total One-Time Payments</span>
                      <span>${(pricing.implementationFee + pricing.professionalServicesFee).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xl font-bold border-t pt-2">
                      <span>Grand Total</span>
                      <span>${pricing.total.toLocaleString()}</span>
                    </div>

                    {(useCXPBundle || isGuildMember) && (
                      <div className="text-sm text-muted-foreground space-y-1">
                        {useCXPBundle && (
                          <div>• ConnexPoint bundle discount applied: -${pricing.cxpDiscount.toLocaleString()}</div>
                        )}
                        {isGuildMember && (
                          <div>
                            • Guild member implementation discount applied: -$
                            {implementationFees[selectedTier as keyof typeof implementationFees]?.fee}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-semibold">ConnexPoint Processing Fees</h4>
                  <div className="text-sm space-y-1">
                    <div>ACH: 1% + $0.30 per transaction</div>
                    <div>Visa/MC/Discover: 2.99% + $0.30 per transaction</div>
                    <div>American Express: 3.49% + $0.30 per transaction</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-semibold">Contract Terms & Payment Schedule</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>• 12-month contract from signing with automatic annual renewal</div>
                    <div>• 30-day cancellation notice required prior to renewal</div>
                    <div>• Implementation hours expire 60 days after launch</div>
                    <div>• First subscription fee payment due at signing</div>
                    <div>• Kick-off scheduled when payment is received</div>
                    <div>• Payment frequency: {paymentFrequency}</div>
                    <div>• 4% annual price increase subject to change</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-semibold">Payments Due at Signing</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div className="flex justify-between">
                      <span>Annual Subscription Fee:</span>
                      <span className="font-medium">${pricing.subscriptionFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Implementation Fee:</span>
                      <span className="font-medium">
                        ${pricing.implementationFee.toLocaleString()}
                        {isGuildMember && <span className="text-green-600 ml-1">(Waived - Guild Member)</span>}
                      </span>
                    </div>
                    {pricing.addOnsFee > 0 && (
                      <div className="flex justify-between">
                        <span>Add-ons (Annual):</span>
                        <span className="font-medium">${pricing.addOnsFee.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-semibold">ASAP ConnexPoint Discount Bundle</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>
                      • Use of ConnexPoint and ASAP results in a discount on Subscription Fee every contract year.
                      Discount amount varies by tier and product.
                    </div>
                    <div>
                      • If client stops use of ConnexPoint, discount will be removed (prorated where applicable)
                    </div>
                    {useCXPBundle && (
                      <div className="text-green-600 font-medium">
                        ✓ ConnexPoint bundle discount applied: -${pricing.cxpDiscount.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-semibold">Proposal Details</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>Prepared by: Susanna Kemp</div>
                    <div>ASAP Client Success & Sales Director</div>
                    <div>Date: {new Date().toLocaleDateString()}</div>
                    <div className="text-amber-600 font-medium">This proposal expires in 60 days</div>
                  </div>
                </div>

                <PDFGenerator
                  proposalData={generateProposal()}
                  implementationFees={implementationFees}
                  userInfo={{ name: userName, email: userEmail }}
                />
              </>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <p>Select a product and tier to see pricing</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
