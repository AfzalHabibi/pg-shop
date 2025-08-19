"use client"
import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../redux/store"
import { clearPaymentError, resetPaymentState } from "../redux/slices/paymentSlice"
import CheckoutNav from "../components/CheckoutNav"
import OrderSummary from "../components/OrderSummary"
import Cart from "../components/Cart"
import SquarePaymentForm from "../components/SquarePaymentForm"
import { clearCart } from "../redux/slices/cartSlice"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useForm } from "react-hook-form"
import api from "../api/axiosInstance"
import "../styles/check-out.css"
import CustomLoader from "../components/ui/CustomLoader"
import { Col, Row } from "react-bootstrap"

interface ShippingFormData {
  firstName: string
  lastName: string
  email: string
  contactNumber: string
  Country: string
  state: string
  city: string
  addressLine1: string
  addressLine2?: string
  zipCode: string
}

// Country and State data
const COUNTRIES_DATA = {
  USA: {
    name: "United States",
    states: [
      "Alabama",
      "Alaska",
      "Arizona",
      "Arkansas",
      "California",
      "Colorado",
      "Connecticut",
      "Delaware",
      "Florida",
      "Georgia",
      "Hawaii",
      "Idaho",
      "Illinois",
      "Indiana",
      "Iowa",
      "Kansas",
      "Kentucky",
      "Louisiana",
      "Maine",
      "Maryland",
      "Massachusetts",
      "Michigan",
      "Minnesota",
      "Mississippi",
      "Missouri",
      "Montana",
      "Nebraska",
      "Nevada",
      "New Hampshire",
      "New Jersey",
      "New Mexico",
      "New York",
      "North Carolina",
      "North Dakota",
      "Ohio",
      "Oklahoma",
      "Oregon",
      "Pennsylvania",
      "Rhode Island",
      "South Carolina",
      "South Dakota",
      "Tennessee",
      "Texas",
      "Utah",
      "Vermont",
      "Virginia",
      "Washington",
      "West Virginia",
      "Wisconsin",
      "Wyoming",
    ],
  },
  PAK: {
    name: "Pakistan",
    states: [
      "Punjab",
      "Sindh",
      "Khyber Pakhtunkhwa",
      "Balochistan",
      "Gilgit-Baltistan",
      "Azad Jammu and Kashmir",
      "Islamabad Capital Territory",
    ],
  },
  CAN: {
    name: "Canada",
    states: [
      "Alberta",
      "British Columbia",
      "Manitoba",
      "New Brunswick",
      "Newfoundland and Labrador",
      "Northwest Territories",
      "Nova Scotia",
      "Nunavut",
      "Ontario",
      "Prince Edward Island",
      "Quebec",
      "Saskatchewan",
      "Yukon",
    ],
  },
  GBR: {
    name: "United Kingdom",
    states: ["England", "Scotland", "Wales", "Northern Ireland"],
  },
  AUS: {
    name: "Australia",
    states: [
      "New South Wales",
      "Victoria",
      "Queensland",
      "Western Australia",
      "South Australia",
      "Tasmania",
      "Australian Capital Territory",
      "Northern Territory",
    ],
  },
}

const CheckoutCart: React.FC = () => {
  // State persistence helpers
  const getInitialStep = () => localStorage.getItem("checkoutActiveStep") || "cart"
  const getInitialShipping = () => {
    try {
      const data = localStorage.getItem("checkoutShippingData")
      return data ? JSON.parse(data) : null
    } catch {
      return null
    }
  }

  const [activeStep, setActiveStep] = useState<"cart" | "shipping" | "delivery" | "payment">(getInitialStep() as any)
  const [buttonText, setButtonText] = useState("Add Shipping Address")
  const [shippingData, setShippingData] = useState<ShippingFormData | null>(getInitialShipping())
  const [showPopup, setShowPopup] = useState(false)

  const [shippingRates, setShippingRates] = useState<any[]>([])
  const [selectedShippingRate, setSelectedShippingRate] = useState<any>(null)
  const [_isLoadingRates, _setIsLoadingRates] = useState(false)
  const [deliveryCharges, setDeliveryCharges] = useState<number>(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [shipmentId, setShipmentId] = useState<string>("")
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "card">("card")
  const [currentOrderId, setCurrentOrderId] = useState<string>("")
  const [selectedCountry, setSelectedCountry] = useState<string>("")
  const [availableStates, setAvailableStates] = useState<string[]>([])
  const [hasAttemptedRatesFetch, setHasAttemptedRatesFetch] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isCreatingOrder, setIsCreatingOrder] = useState(false)

  const deliveryOptions = [
    {
      title: "Express courier",
      desc: "Send it by Tomorrow",
      value: "express",
    },
    {
      title: "Standard courier",
      desc: "Send it in 3-5 days",
      value: "standard",
    },
    {
      title: "Economy shipping",
      desc: "Send it in 5-7 days",
      value: "economy",
    },
  ]

  const cartItems = useSelector((state: RootState) => state.cart.items)
  const { isProcessing: isPaymentProcessing, error: paymentError } = useSelector((state: RootState) => state.payment)
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { userInformation } = useAuth()

  const subTotal = cartItems.reduce((total, item) => total + (item.price - (item.discount || 0)) * item.quantity, 0)
  const taxAmount = subTotal * 0.15
  const total = subTotal + taxAmount + deliveryCharges

  const user = useMemo(() => userInformation() as any, [userInformation])

  const defaultAddress = useMemo(() => {
    if (user?.addresses && Array.isArray(user.addresses)) {
      return user.addresses.find((addr: any) => addr.isDefault) || user.addresses[0] || {}
    }
    return {}
  }, [user?.addresses])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ShippingFormData>({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      contactNumber: user?.phoneNumber || "",
      Country: defaultAddress?.country || "USA",
      state: defaultAddress?.state || "",
      city: defaultAddress?.city || "",
      addressLine1: defaultAddress?.addressLine1 || "",
      addressLine2: defaultAddress?.addressLine2 || "",
      zipCode: defaultAddress?.postalCode || "",
    },
  })

  const watchedCountry = watch("Country")

  useEffect(() => {
    if (cartItems.length === 0) {
      setActiveStep("cart")
      localStorage.setItem("checkoutActiveStep", "cart")
      setButtonText("Add Shipping Address")
    }
  }, [cartItems])

  useEffect(() => {
    dispatch(clearPaymentError())
    return () => {
      dispatch(resetPaymentState())
    }
  }, [dispatch])

  useEffect(() => {
    if (watchedCountry && COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA]) {
      const countryData = COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA]
      setAvailableStates(countryData.states)
      setSelectedCountry(watchedCountry)
      setValue("state", "")
    } else {
      setAvailableStates([])
      setSelectedCountry("")
    }
  }, [watchedCountry, setValue])

  useEffect(() => {
    if (user) {
      const userCountry = defaultAddress?.country || "USA"
      const userState = defaultAddress?.state || ""
      reset({
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email || "",
        contactNumber: user?.phoneNumber || "",
        Country: userCountry,
        state: userState,
        city: defaultAddress?.city || "",
        addressLine1: defaultAddress?.addressLine1 || "",
        addressLine2: defaultAddress?.addressLine2 || "",
        zipCode: defaultAddress?.postalCode || "",
      })
      if (userCountry && COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA]) {
        setAvailableStates(COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA].states)
        setSelectedCountry(userCountry)
      }
    }
  }, [user, defaultAddress, reset])

  useEffect(() => {
    if (
      activeStep === "delivery" &&
      shippingRates.length === 0 &&
      shippingData &&
      !hasAttemptedRatesFetch &&
      !_isLoadingRates
    ) {
      fetchShippingRates()
    }
  }, [activeStep, shippingRates.length, hasAttemptedRatesFetch, _isLoadingRates])

  useEffect(() => {
    if (selectedOption) {
      const rate = getRateForOption(selectedOption)
      const amount = rate ? Number.parseFloat(rate.amount) : getFixedPriceForOption(selectedOption)
      setDeliveryCharges(amount)
      setSelectedShippingRate(rate)
    } else {
      setDeliveryCharges(0)
      setSelectedShippingRate(null)
    }
  }, [selectedOption, shippingRates])

  const fetchShippingRates = async () => {
    if (!shippingData) return

    _setIsLoadingRates(true)
    setErrorMessage("")
    setHasAttemptedRatesFetch(true)

    try {
      const payload = {
        fromAddressId: 11,
        toAddress: {
          name: `${shippingData.firstName} ${shippingData.lastName}`,
          street1: shippingData.addressLine1,
          street2: shippingData.addressLine2 || "",
          city: shippingData.city,
          state: shippingData.state,
          zip: shippingData.zipCode,
          country: shippingData.Country,
          phone: shippingData.contactNumber || "",
          email: shippingData.email || "",
          company: "",
          isDefault: true,
        },
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
        })),
      }

      console.log("[v0] Fetching shipping rates with payload:", payload)

      const response = await api.post("/shipping/rates/checkout", payload)
      if (response.data && response.data.data && Array.isArray(response.data.data.rates)) {
        const rates = response.data.data.rates
        setShippingRates(rates)

        const found =
          rates.find((r: any) =>
            selectedOption === "express"
              ? r.attributes?.includes("FASTEST") ||
                r.service?.toLowerCase().includes("express") ||
                r.service?.toLowerCase().includes("overnight") ||
                r.carrier?.toUpperCase() === "FEDEX" ||
                r.carrier?.toUpperCase() === "UPS"
              : selectedOption === "standard"
                ? r.service?.toLowerCase().includes("standard") || r.service?.toLowerCase().includes("ground")
                : false,
          ) || rates[0]

        setSelectedShippingRate(found)
        setDeliveryCharges(found ? Number(found.amount) : getFixedPriceForOption(selectedOption || "standard"))
        setErrorMessage("")
      } else {
        setShippingRates([])
        setSelectedShippingRate(null)
        setDeliveryCharges(getFixedPriceForOption(selectedOption || "standard"))
        setErrorMessage("No shipping rates found for this address.")
      }
    } catch (error: any) {
      console.error("Failed to fetch shipping rates:", error)
      setShippingRates([])
      setSelectedShippingRate(null)
      setDeliveryCharges(getFixedPriceForOption(selectedOption || "standard"))
      setErrorMessage(error.response?.data?.message || "Failed to fetch shipping rates. Please try again.")
    } finally {
      _setIsLoadingRates(false)
    }
  }

  const handleDeliveryOptionSelect = (optionValue: string) => {
    setSelectedOption(optionValue)

    // Find matching rate based on service type
    let matchingRate = null

    if (shippingRates.length > 0) {
      if (optionValue === "express") {
        matchingRate =
          shippingRates.find(
            (rate) =>
              rate.attributes?.includes("FASTEST") ||
              rate.service?.toLowerCase().includes("priority") ||
              rate.service?.toLowerCase().includes("express"),
          ) || shippingRates[0]
      } else if (optionValue === "standard") {
        // Find standard service
        matchingRate =
          shippingRates.find(
            (rate) =>
              rate.service?.toLowerCase().includes("ground") || rate.service?.toLowerCase().includes("standard"),
          ) ||
          shippingRates[1] ||
          shippingRates[0]
      } else if (optionValue === "economy") {
        // Find cheapest service
        matchingRate =
          shippingRates.find((rate) => rate.attributes?.includes("CHEAPEST")) ||
          shippingRates[shippingRates.length - 1] ||
          shippingRates[0]
      }
    }

    if (matchingRate) {
      setSelectedShippingRate(matchingRate)
      setDeliveryCharges(Number.parseFloat(matchingRate.amount) || 0)
      console.log("[v0] Selected shipping rate:", matchingRate)
    }
  }

  const getRateForOption = (value: string) => {
    if (value === "dropoff") return null
    return shippingRates.find((r) =>
      value === "express"
        ? r.attributes?.includes("FASTEST") ||
          r.service?.toLowerCase().includes("express") ||
          r.service?.toLowerCase().includes("overnight") ||
          r.carrier?.toUpperCase() === "FEDEX" ||
          r.carrier?.toUpperCase() === "UPS"
        : r.service?.toLowerCase().includes("standard") || r.service?.toLowerCase().includes("ground"),
    )
  }

  const getFixedPriceForOption = (value: string) => {
    if (value === "express") return 19
    if (value === "standard") return 9
    if (value === "dropoff") return 0
    return 0
  }

  const enhancedDeliveryOptions = useMemo(() => {
    return deliveryOptions.map((option) => {
      const rate = getRateForOption(option.value)
      const price = rate ? Number.parseFloat(rate.amount).toFixed(2) : getFixedPriceForOption(option.value).toFixed(2)
      const title = `${option.title} - $${price}`
      return { ...option, title, price: Number.parseFloat(price) }
    })
  }, [shippingRates])

  const validateShippingForm = (data: ShippingFormData): boolean => {
    return !!(
      data.firstName &&
      data.lastName &&
      data.email &&
      data.contactNumber &&
      data.Country &&
      data.state &&
      data.city &&
      data.addressLine1 &&
      data.zipCode
    )
  }

  const saveShippingData = (data: ShippingFormData) => {
    setShippingData(data)
    localStorage.setItem("checkoutShippingData", JSON.stringify(data))
  }

  const onShippingSubmit = async (data: ShippingFormData) => {
    console.log("[v0] Shipping form submitted:", data)
    setShippingData(data)
    localStorage.setItem("checkoutShippingData", JSON.stringify(data))

    // Fetch shipping rates after saving shipping data
    const tempShippingData = data
    _setIsLoadingRates(true)

    try {
      const payload = {
        fromAddressId: 11,
        toAddress: {
          name: `${tempShippingData.firstName} ${tempShippingData.lastName}`,
          street1: tempShippingData.addressLine1,
          street2: tempShippingData.addressLine2 || "",
          city: tempShippingData.city,
          state: tempShippingData.state,
          zip: tempShippingData.zipCode,
          country: tempShippingData.Country,
          phone: tempShippingData.contactNumber || "",
          email: tempShippingData.email || "",
          company: "",
          isDefault: true,
        },
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
        })),
      }

      const response = await api.post("/shipping/rates/checkout", payload)
      if (response.data && response.data.data && Array.isArray(response.data.data.rates)) {
        const rates = response.data.data.rates
        setShippingRates(rates)

        const found =
          rates.find((r: any) =>
            selectedOption === "express"
              ? r.attributes?.includes("FASTEST") ||
                r.service?.toLowerCase().includes("express") ||
                r.service?.toLowerCase().includes("overnight") ||
                r.carrier?.toUpperCase() === "FEDEX" ||
                r.carrier?.toUpperCase() === "UPS"
              : selectedOption === "standard"
                ? r.service?.toLowerCase().includes("standard") || r.service?.toLowerCase().includes("ground")
                : false,
          ) || rates[0]

        setSelectedShippingRate(found)
        setDeliveryCharges(found ? Number(found.amount) : getFixedPriceForOption(selectedOption || "standard"))
        setErrorMessage("")
      } else {
        setShippingRates([])
        setSelectedShippingRate(null)
        setDeliveryCharges(getFixedPriceForOption(selectedOption || "standard"))
        setErrorMessage("No shipping rates found for this address.")
      }
    } catch (error: any) {
      console.error("Failed to fetch shipping rates:", error)
      setShippingRates([])
      setSelectedShippingRate(null)
      setDeliveryCharges(getFixedPriceForOption(selectedOption || "standard"))
      setErrorMessage(error.response?.data?.message || "Failed to fetch shipping rates. Please try again.")
    } finally {
      _setIsLoadingRates(false)
    }

    setActiveStep("delivery")
    localStorage.setItem("checkoutActiveStep", "delivery")
    setButtonText("Proceed to Pay")
  }

  const createOrderAndShipment = async (): Promise<boolean> => {
    try {
      console.log("[v0] Starting createOrderAndShipment...")
      setIsCreatingOrder(true)
      setErrorMessage("")

      // Create shipping address
      console.log("[v0] Creating shipping address...")
      const addressPayload = {
        name: `${shippingData?.firstName} ${shippingData?.lastName}`,
        street1: shippingData?.addressLine1,
        street2: shippingData?.addressLine2 || "",
        city: shippingData?.city,
        state: shippingData?.state,
        zip: shippingData?.zipCode,
        country: shippingData?.Country || "US",
        phone: shippingData?.contactNumber || "",
        email: shippingData?.email || "",
        company: "",
        isDefault: false,
      }

      const addressResponse = await api.post("/shipping/addresses", addressPayload)

      if (addressResponse.statusText !== "OK") {
        console.log("[v0] Address creation failed:", addressResponse.statusText)
        throw new Error("Failed to create shipping address")
      }

      const addressData = await addressResponse.data
      console.log("[v0] Address created successfully:", addressData.data.address.id)
      const toAddressId = addressData.data.address.id

      // Create order
      console.log("[v0] Creating order...")
      const orderPayload = {
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
          price: item.price,
          discount: item.discount || 0,
        })),
        shippingAddress: addressPayload,
        billingAddress: addressPayload,
        subtotal: subTotal,
        taxAmount,
        shippingAmount: deliveryCharges,
        totalAmount: total,
      }

      const orderResponse = await api.post("/order", orderPayload)

      if (orderResponse.statusText !== "OK") {
        console.log("[v0] Order creation failed:", orderResponse.statusText)
        throw new Error("Failed to create order")
      }

      const orderData = await orderResponse.data
      console.log("[v0] Order created successfully:", orderData.data.id)
      setCurrentOrderId(orderData.data.id)

      // Create shipment
      console.log("[v0] Creating shipment...")
      const shipmentPayload = {
        orderId: orderData.data.id,
        fromAddressId: 11,
        toAddressId: toAddressId,
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
        })),
        carrierAccounts: ["usps", "fedex"],
        serviceLevels: [selectedOption === "express" ? "usps_priority" : "fedex_ground"],
        async: false,
        metadata: `Order #${orderData.data.id}`,
        signatureConfirmation: true,
      }

      const shipmentResponse = await api.post("/shipping/shipments", shipmentPayload)

      if (shipmentResponse.statusText !== "OK") {
        console.log("[v0] Shipment creation failed:", shipmentResponse.statusText)
        throw new Error("Failed to create shipment")
      }

      const shipmentData = await shipmentResponse.data
      console.log("[v0] Shipment created successfully:", shipmentData.data.id)

      console.log("[v0] All operations completed successfully")
      return true
    } catch (error: any) {
      console.error("[v0] Error in createOrderAndShipment:", error)
      setErrorMessage(error instanceof Error ? error.message : "Failed to process order")
      return false
    } finally {
      setIsCreatingOrder(false)
    }
  }

  const onSquarePaymentSuccess = async (paymentResult: any) => {
    console.log("[v0] Payment successful:", paymentResult)

    try {
      // Step 1: Save shipping address
      console.log("[v0] Step 1: Saving shipping address...")
      const addressPayload = {
        name: `${shippingData?.firstName} ${shippingData?.lastName}`,
        street1: shippingData?.addressLine1,
        street2: shippingData?.addressLine2 || "",
        city: shippingData?.city,
        state: shippingData?.state,
        zip: shippingData?.zipCode,
        country: shippingData?.Country,
        phone: shippingData?.contactNumber || "",
        email: shippingData?.email || "",
        company: "",
        isDefault: true,
      }

      const addressResponse = await api.post("/shipping/addresses", addressPayload)
      const addressData = await addressResponse.data
      if (addressResponse.statusText !== "OK") {
        throw new Error(addressData.message || "Failed to save shipping address")
      }

      const toAddressId = addressData.data.address.id
      console.log("[v0] Address saved with ID:", toAddressId)

      // Step 2: Create order
      console.log("[v0] Step 2: Creating order...")
      const orderPayload = {
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
          price: item.price,
          discount: item.discount || 0,
        })),
        shippingAddress: addressPayload,
        billingAddress: addressPayload,
        subtotal: subTotal,
        taxAmount,
        shippingAmount: deliveryCharges,
        totalAmount: total,
      }
      const orderResponse = await api.post("/order", orderPayload)
      const orderData = await orderResponse.data
      if (orderResponse.statusText !== "OK") {
        throw new Error(orderData.message || "Failed to create order")
      }

      const orderId = orderData.data.id
      console.log("[v0] Order created with ID:", orderId)

      // Step 3: Create shipment
      console.log("[v0] Step 3: Creating shipment...")
      const shipmentPayload = {
        orderId,
        fromAddressId: 11,
        toAddressId: toAddressId,
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
        })),
        carrierAccounts: ["usps", "fedex"],
        serviceLevels: selectedShippingRate
          ? [selectedShippingRate.servicelevel?.tokenized_name || "usps_priority"]
          : ["usps_priority", "fedex_ground"],
        async: false,
        metadata: `Order #${orderId}`,
        signatureConfirmation: true,
      }

      const shipmentResponse = await api.post("/shipping/shipments", shipmentPayload)
      const shipmentData = await shipmentResponse.data
      if (shipmentResponse.statusText !== "OK") {
        throw new Error(shipmentData.message || "Failed to create shipment")
      }

      console.log("[v0] Shipment created:", shipmentData)

      // Clear cart and show success
      dispatch(clearCart())
      localStorage.removeItem("checkoutActiveStep")
      localStorage.removeItem("checkoutShippingData")
      setShowPopup(true)
    } catch (error: any) {
      console.error("[v0] Error in payment flow:", error)
      setErrorMessage(error instanceof Error ? error.message : "Payment processing failed")
    }
  }

  const onSquarePaymentError = (error: string) => {
    console.error("❌ Square payment failed:", error)
    setErrorMessage(`Payment failed: ${error}`)
  }

  const onPlaceOrderBank = async (paymentForm: HTMLFormElement) => {
    if (!shippingData) {
      setErrorMessage("Please complete the shipping information.")
      setActiveStep("shipping")
      setButtonText("Proceed to Pay")
      return
    }
    if (!currentOrderId) {
      setErrorMessage("Order not found. Please go back to shipping and try again.")
      setActiveStep("shipping")
      return
    }
    if (!paymentForm.checkValidity()) {
      paymentForm.reportValidity()
      return
    }
    const paymentData = new FormData(paymentForm)
    try {
      const updateData = {
        paymentReference: paymentData.get("referenceNumber") as string,
        status: "PENDING",
      }
      await api.patch(`/order/${currentOrderId}`, updateData)
      const paymentImage = paymentData.get("paymentImage") as File
      if (paymentImage) {
        const imageFormData = new FormData()
        imageFormData.append("file", paymentImage)
        await api.post(`/media/upload?type=order&sub_type=${currentOrderId}`, imageFormData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
      }
      setShowPopup(true)
      setActiveStep("cart")
      setButtonText("Add Shipping Address")
      setShippingData(null)
      localStorage.removeItem("checkoutShippingData")
      localStorage.removeItem("checkoutActiveStep")
      setDeliveryCharges(0)
      setSelectedOption(null)
      setShippingRates([])
      setSelectedShippingRate(null)
      setShipmentId("")
      dispatch(clearCart())
    } catch (error: any) {
      console.error("Order update failed:", error)
      setErrorMessage(`Failed to update order: ${error}`)
    }
  }

  const closePopup = () => {
    setShowPopup(false)
    setCurrentOrderId("")
    navigate("/")
  }

  const getCurrentDate = () => {
    const now = new Date()
    return now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const renderActiveTabContent = () => {
    switch (activeStep) {
      case "cart":
        return (
          <div id="cart-detail" className="col-lg-8">
            {cartItems.length === 0 && (
              <div className="alert alert-info" role="alert">
                Your cart is empty. Please add items to proceed.
              </div>
            )}
            <Cart showGoToShopping={false} />
          </div>
        )
      case "shipping":
        return (
          <div className="col-lg-8">
            {errorMessage && (
              <div className="alert alert-danger" role="alert">
                {errorMessage}
              </div>
            )}
            <form id="shipping-address-form" onSubmit={handleSubmit(onShippingSubmit)}>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="firstName" className="form-label">
                    First Name
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="firstName"
                    {...register("firstName", { required: "First name is required" })}
                    placeholder="FIRST NAME"
                  />
                  {errors.firstName && <div className="text-danger small">{errors.firstName.message}</div>}
                </div>
                <div className="col-md-6">
                  <label htmlFor="lastName" className="form-label">
                    Last Name
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="lastName"
                    {...register("lastName", { required: "Last name is required" })}
                    placeholder="LAST NAME"
                  />
                  {errors.lastName && <div className="text-danger small">{errors.lastName.message}</div>}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="email" className="form-label">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="custom-form-control"
                    id="email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email address",
                      },
                    })}
                    placeholder="EMAIL ADDRESS"
                  />
                  {errors.email && <div className="text-danger small">{errors.email.message}</div>}
                </div>
                <div className="col-md-6">
                  <label htmlFor="contactNumber" className="form-label">
                    Contact Number
                  </label>
                  <input
                    type="tel"
                    className="custom-form-control"
                    id="contactNumber"
                    {...register("contactNumber", { required: "Contact number is required" })}
                    placeholder="CONTACT NUMBER"
                  />
                  {errors.contactNumber && <div className="text-danger small">{errors.contactNumber.message}</div>}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label htmlFor="Country" className="form-label">
                    Country/Region
                  </label>
                  <select
                    className="custom-form-select"
                    id="Country"
                    {...register("Country", { required: "Country is required" })}
                  >
                    <option value="">Select Country</option>
                    {Object.entries(COUNTRIES_DATA).map(([code, country]) => (
                      <option key={code} value={code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  {errors.Country && <div className="text-danger small">{errors.Country.message}</div>}
                </div>
                <div className="col-md-4">
                  <label htmlFor="state" className="form-label">
                    State/Province
                  </label>
                  <select
                    className="custom-form-select"
                    id="state"
                    {...register("state", { required: "State is required" })}
                    disabled={!selectedCountry}
                  >
                    <option value="">Select State/Province</option>
                    {availableStates.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  {errors.state && <div className="text-danger small">{errors.state.message}</div>}
                </div>
                <div className="col-md-4">
                  <label htmlFor="city" className="form-label">
                    City
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="city"
                    {...register("city", { required: "City is required" })}
                    placeholder="CITY"
                  />
                  {errors.city && <div className="text-danger small">{errors.city.message}</div>}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label htmlFor="addressLine1" className="form-label">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="addressLine1"
                    {...register("addressLine1", { required: "Address Line 1 is required" })}
                    placeholder="ADDRESS LINE 1"
                  />
                  {errors.addressLine1 && <div className="text-danger small">{errors.addressLine1.message}</div>}
                </div>
                <div className="col-md-4">
                  <label htmlFor="addressLine2" className="form-label">
                    Address Line 2 (Optional)
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="addressLine2"
                    {...register("addressLine2")}
                    placeholder="ADDRESS LINE 2 (APT, SUITE, ETC.)"
                  />
                </div>
                <div className="col-md-4">
                  <label htmlFor="zipCode" className="form-label">
                    Zip/Postal Code
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="zipCode"
                    {...register("zipCode", { required: "Postal code is required" })}
                    placeholder="ZIP/POSTAL CODE"
                  />
                  {errors.zipCode && <div className="text-danger small">{errors.zipCode.message}</div>}
                </div>
              </div>
            </form>
          </div>
        )
      case "delivery":
        return (
          <div className="col-lg-8">
            {errorMessage && (
              <div className="alert alert-danger" role="alert">
                {errorMessage}
              </div>
            )}

            <div className="delivery-options-container">
              <h4 className="mb-4">Choose Delivery Option</h4>

              {_isLoadingRates && (
                <div className="text-center p-4">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading shipping rates...</span>
                  </div>
                  <p className="mt-2">Calculating shipping rates...</p>
                </div>
              )}

              {!_isLoadingRates && shippingRates.length === 0 && (
                <div className="alert alert-warning" role="alert">
                  No shipping rates available. Please check your shipping address.
                  <button className="btn btn-link p-0 ms-2" onClick={fetchShippingRates}>
                    Retry
                  </button>
                </div>
              )}

              {!_isLoadingRates && shippingRates.length > 0 && (
                <Row>
                  {deliveryOptions.map((option, idx) => {
                    // Find matching rate for this option
                    let matchingRate = null
                    if (option.value === "express") {
                      matchingRate =
                        shippingRates.find(
                          (rate) =>
                            rate.attributes?.includes("FASTEST") ||
                            rate.service?.toLowerCase().includes("express") ||
                            rate.service?.toLowerCase().includes("overnight"),
                        ) || shippingRates[0]
                    } else if (option.value === "standard") {
                      matchingRate =
                        shippingRates.find((rate) => rate.service?.toLowerCase().includes("ground")) ||
                        shippingRates[1] ||
                        shippingRates[0]
                    } else if (option.value === "economy") {
                      matchingRate =
                        shippingRates.find((rate) => rate.attributes?.includes("CHEAPEST")) ||
                        shippingRates[shippingRates.length - 1]
                    }

                    return (
                      <Col
                        key={idx}
                        className="d-flex align-items-center justify-content-between text-white rounded px-3 py-3 mx-2 my-2"
                        onClick={() => handleDeliveryOptionSelect(option.value)}
                        style={{
                          cursor: "pointer",
                          backgroundColor: "var(--darkWhiteColor)",
                          border:
                            selectedOption === option.value ? "2px solid var(--greenColor)" : "2px solid transparent",
                        }}
                      >
                        <div className="d-flex align-items-center">
                          <div className="ms-3">
                            <h6 className="mb-1">{option.title}</h6>
                            <p className="mb-0 small">{option.desc}</p>
                            {matchingRate && (
                              <div className="mt-1">
                                <small className="text-muted">
                                  {matchingRate.carrier} - {matchingRate.service}
                                </small>
                                <br />
                                <small className="text-muted">Est. {matchingRate.estimatedDays} days</small>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-end">
                          {matchingRate && (
                            <div>
                              <strong className="text-success">
                                ${Number.parseFloat(matchingRate.amount).toFixed(2)}
                              </strong>
                              <br />
                              <small className="text-muted">{matchingRate.currency}</small>
                            </div>
                          )}
                        </div>
                      </Col>
                    )
                  })}
                </Row>
              )}
            </div>
          </div>
        )
      case "payment":
        return (
          <div className="col-lg-8">
            {errorMessage && (
              <div className="alert alert-danger" role="alert">
                {errorMessage}
              </div>
            )}
            <ul className="nav nav-tabs mb-4" id="paymentTabs" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link tab-link ${paymentMethod === "bank" ? "active" : ""}`}
                  id="bank-tab"
                  type="button"
                  role="tab"
                  aria-controls="bank-transfer"
                  aria-selected={paymentMethod === "bank"}
                  onClick={() => setPaymentMethod("bank")}
                >
                  Bank Transfer
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link tab-link ${paymentMethod === "card" ? "active" : ""}`}
                  id="card-tab"
                  type="button"
                  role="tab"
                  aria-controls="card-payment"
                  aria-selected={paymentMethod === "card"}
                  onClick={() => setPaymentMethod("card")}
                >
                  Card Payment
                </button>
              </li>
            </ul>
            <div className="tab-content" id="paymentTabsContent">
              {paymentMethod === "bank" && (
                <div
                  className="tab-pane fade show active"
                  id="bank-transfer"
                  role="tabpanel"
                  aria-labelledby="bank-tab"
                >
                  <form id="bank-transfer-form">
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label htmlFor="referenceNumber" className="form-label">
                          Reference Number
                        </label>
                        <input
                          type="text"
                          className="custom-form-control"
                          id="referenceNumber"
                          name="referenceNumber"
                          placeholder="Reference Number"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="paymentImage" className="form-label">
                          Upload Payment Image
                        </label>
                        <input
                          type="file"
                          className="custom-form-control"
                          id="paymentImage"
                          name="paymentImage"
                          accept="image/*"
                        />
                      </div>
                    </div>
                  </form>
                </div>
              )}
              {paymentMethod === "card" && shippingData && (
                <div className="tab-pane fade show active" id="card-payment" role="tabpanel" aria-labelledby="card-tab">
                  {currentOrderId ? (
                    <SquarePaymentForm
                      amount={total}
                      orderId={currentOrderId}
                      userId={user?.id?.toString()}
                      billingAddress={{
                        email: shippingData.email,
                        firstName: shippingData.firstName,
                        lastName: shippingData.lastName,
                        addressLine1: shippingData.addressLine1,
                        addressLine2: shippingData.addressLine2 || "",
                        city: shippingData.city,
                        state: shippingData.state,
                        postalCode: shippingData.zipCode,
                        country: shippingData.Country,
                      }}
                      items={cartItems.map((item) => ({
                        name: item.name || "Product",
                        quantity: item.quantity.toString(),
                        basePriceMoney: {
                          amount: Math.round((item.price - (item.discount || 0)) * 100),
                          currency: "USD",
                        },
                      }))}
                      onPaymentSuccess={onSquarePaymentSuccess}
                      onPaymentError={onSquarePaymentError}
                    />
                  ) : (
                    <div className="text-center p-4">
                      <p>Order is being prepared for payment...</p>
                      <CustomLoader />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="container py-100">
      <CheckoutNav
        activeStep={activeStep}
        onTabClick={(step) => {
          if (step === "cart") {
            setActiveStep(step)
            setButtonText("Add Shipping Address")
          } else if (step === "shipping" && cartItems.length > 0) {
            setActiveStep(step)
            setButtonText("Proceed to Pay")
          } else if (step === "delivery" && shippingData) {
            setActiveStep(step)
            setButtonText("Proceed to Pay")
          } else if (step === "payment" && shippingData && selectedOption) {
            setActiveStep(step)
            setButtonText(paymentMethod === "card" ? "Use Card Above" : "Place Order")
            if (!currentOrderId) {
              createOrderAndShipment()
            }
          } else {
            setErrorMessage("Please complete the previous steps before proceeding.")
          }
        }}
      />
      <div className="row mt-4">
        {renderActiveTabContent()}
        <div className="col-lg-4">
          <OrderSummary
            subTotal={subTotal}
            deliveryCharges={deliveryCharges}
            buttonText={paymentMethod === "card" && activeStep === "payment" ? "Use Card Above" : buttonText}
            activeStep={activeStep}
            cartItems={cartItems}
            setActiveStep={(step) => {
              setActiveStep(step)
              localStorage.setItem("checkoutActiveStep", step)
            }}
            setButtonText={setButtonText}
            //
            onPlaceOrder={async () => {
              console.log("[v0] onPlaceOrder called, activeStep:", activeStep)
              if (activeStep === "shipping") {
                const formElement = document.getElementById("shipping-address-form") as HTMLFormElement
                if (formElement) {
                  const submitEvent = new Event("submit", { bubbles: true, cancelable: true })
                  formElement.dispatchEvent(submitEvent)
                }
              } else if (activeStep === "delivery") {
                console.log("[v0] Button clicked on delivery step")
                console.log("[v0] selectedOption:", selectedOption)
                console.log("[v0] shippingData:", shippingData)
                console.log("[v0] cartItems:", cartItems)

                if (!selectedOption) {
                  console.log("[v0] No delivery option selected")
                  setErrorMessage("Please select a delivery option.")
                  return
                }

                if (!shippingData) {
                  console.log("[v0] No shipping data available")
                  setErrorMessage("Shipping information is missing.")
                  return
                }

                if (!cartItems || cartItems.length === 0) {
                  console.log("[v0] No cart items available")
                  setErrorMessage("Cart is empty.")
                  return
                }

                console.log("[v0] All validations passed, calling createOrderAndShipment...")
                const success = await createOrderAndShipment()
                console.log("[v0] createOrderAndShipment result:", success)
                if (success) {
                  console.log("[v0] Switching to payment step")
                  setActiveStep("payment")
                  localStorage.setItem("checkoutActiveStep", "payment")
                  setButtonText(paymentMethod === "card" ? "Use Card Above" : "Place Order")
                } else {
                  console.log("[v0] createOrderAndShipment failed")
                }
              } else if (activeStep === "payment") {
                if (paymentMethod === "bank") {
                  const paymentForm = document.getElementById("bank-transfer-form") as HTMLFormElement
                  await onPlaceOrderBank(paymentForm)
                } else {
                  setErrorMessage("Please complete payment using the card form above.")
                }
              }
            }}
            // </CHANGE>
            isProcessing={isPaymentProcessing}
          />
        </div>
      </div>
      {showPopup && (
        <div className="success-popup-overlay" onClick={closePopup}>
          <div className="success-popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="success-icon-container">
              <div className="success-checkmark">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="30" cy="30" r="30" fill="var(--lightGreenColor)" fillOpacity="0.2" />
                  <circle cx="30" cy="30" r="20" fill="var(--greenColor)" />
                  <path
                    d="M22 30L27 35L38 24"
                    stroke="white"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
            <h2 className="success-title">Payment Successful!</h2>
            <p className="success-subtitle">Thank you for your purchase. Your order has been confirmed.</p>
            <div className="success-content-grid">
              <div className="order-details-section">
                <h3 className="section-title">Order Details</h3>
                <div className="order-info">
                  <div className="order-info-item">
                    <span className="info-label">Order ID:</span>
                    <span className="info-value">{currentOrderId || "N/A"}</span>
                  </div>
                  <div className="order-info-item">
                    <span className="info-label">Date:</span>
                    <span className="info-value">{getCurrentDate()}</span>
                  </div>
                  <div className="order-info-item">
                    <span className="info-label">Total Amount:</span>
                    <span className="info-value">USD {total.toFixed(2)}</span>
                  </div>
                  <div className="order-info-item">
                    <span className="info-label">Items:</span>
                    <span className="info-value">{cartItems.length}</span>
                  </div>
                </div>
                <div className="order-status-section">
                  <h4 className="status-title">Order Status</h4>
                  <div className="status-badge">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="8" cy="8" r="8" fill="var(--greenColor)" />
                      <path
                        d="M5 8L7 10L11 6"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>PROCESSING</span>
                  </div>
                </div>
              </div>
              <div className="whats-next-section">
                <h3 className="section-title">What's Next?</h3>
                <div className="next-steps">
                  <div className="next-step-item">
                    <div className="step-icon email-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M3.33333 3.33334H16.6667C17.5833 3.33334 18.3333 4.08334 18.3333 5.00001V15C18.3333 15.9167 17.5833 16.6667 16.6667 16.6667H3.33333C2.41667 16.6667 1.66667 15.9167 1.66667 15V5.00001C1.66667 4.08334 2.41667 3.33334 3.33333 3.33334Z"
                          stroke="#8B5CF6"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M18.3333 5L10 10.8333L1.66667 5"
                          stroke="#8B5CF6"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div className="step-content">
                      <p>You will receive an email confirmation shortly.</p>
                    </div>
                  </div>
                  <div className="next-step-item">
                    <div className="step-icon shipping-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M1.66667 10H13.3333L10.8333 7.5"
                          stroke="#3B82F6"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M1.66667 10L4.16667 12.5"
                          stroke="#3B82F6"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M15 3.33334V16.6667"
                          stroke="#3B82F6"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M18.3333 13.3333V6.66668"
                          stroke="#3B82F6"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div className="step-content">
                      <p>Your order will be processed and shipped soon.</p>
                    </div>
                  </div>
                  <div className="next-step-item">
                    <div className="step-icon tracking-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M10 18.3333C14.6024 18.3333 18.3333 14.6024 18.3333 10C18.3333 5.39763 14.6024 1.66667 10 1.66667C5.39763 1.66667 1.66667 5.39763 1.66667 10C1.66667 14.6024 5.39763 18.3333 10 18.3333Z"
                          stroke="var(--greenColor)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M12.5 7.5L8.33333 11.6667L6.66667 10"
                          stroke="var(--greenColor)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div className="step-content">
                      <p>You can track your order status in your account.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <button className="continue-shopping-btn" onClick={closePopup}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default CheckoutCart
