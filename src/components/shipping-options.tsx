// "use client"

// import type React from "react"
// import { useState, useEffect } from "react"
// import { Label } from "@/components/ui/label"
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
// import { Loader2 } from "lucide-react"

// interface ShippingOption {
//   service: string
//   cost: number
//   estimatedDelivery: string
// }

// interface ShippingOptionsProps {
//   cartItems: any[] // Replace 'any' with your actual cart item type
//   shippingAddress: any // Replace 'any' with your actual address type
//   onSelectShipping: (cost: number, method: string) => void
//   onValidationSuccess: () => void
//   onValidationError: (message: string) => void
// }

// const ShippingOptions: React.FC<ShippingOptionsProps> = ({
//   cartItems,
//   shippingAddress,
//   onSelectShipping,
//   onValidationSuccess,
//   onValidationError,
// }) => {
//   const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
//   const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState<string | null>(null)

//   // Dummy origin address for demonstration. In a real app, this would come from backend settings.
//   const originAddress = {
//     addressLine1: "123 Main St",
//     city: "Springfield",
//     state: "VA",
//     postalCode: "22150",
//     country: "USA",
//   }

//   useEffect(() => {
//     const fetchShippingRates = async () => {
//       setLoading(true)
//       setError(null)
//       try {
//         // First, validate the shipping address with USPS
//         const validateResponse = await fetch(
//           `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/shipping/usps/validate-address`,
//           {
//             method: "POST",
//             headers: {
//               "Content-Type": "application/json",
//               // Add authorization token if your backend requires it
//               // 'Authorization': `Bearer ${yourAuthToken}`
//             },
//             body: JSON.stringify({ address: shippingAddress }),
//           },
//         )

//         const validateData = await validateResponse.json()

//         if (!validateResponse.ok || !validateData.success || !validateData.data.isValid) {
//           const errorMessage = validateData.message || "Shipping address validation failed with USPS."
//           setError(errorMessage)
//           onValidationError(errorMessage)
//           setLoading(false)
//           return
//         }
//         onValidationSuccess() // Notify parent that address is valid

//         // Then, fetch shipping rates
//         const ratesResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/shipping/usps/rates`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             // Add authorization token if your backend requires it
//             // 'Authorization': `Bearer ${yourAuthToken}`
//           },
//           body: JSON.stringify({ originAddress, destinationAddress: shippingAddress, cartItems }),
//         })

//         const ratesData = await ratesResponse.json()

//         if (!ratesResponse.ok || !ratesData.success) {
//           throw new Error(ratesData.message || "Failed to fetch shipping rates.")
//         }

//         if (ratesData.data && ratesData.data.length > 0) {
//           setShippingOptions(ratesData.data)
//           setSelectedShipping(ratesData.data[0]) // Select the first option by default
//           onSelectShipping(ratesData.data[0].cost, ratesData.data[0].service)
//         } else {
//           setError("No shipping options available for this address and cart.")
//           onSelectShipping(0, "N/A") // Reset shipping cost if no options
//         }
//       } catch (err: any) {
//         setError(err.message || "An unexpected error occurred while fetching shipping rates.")
//         onValidationError(err.message || "An unexpected error occurred while fetching shipping rates.")
//         onSelectShipping(0, "N/A") // Reset shipping cost on error
//       } finally {
//         setLoading(false)
//       }
//     }

//     if (shippingAddress && cartItems.length > 0) {
//       fetchShippingRates()
//     } else {
//       setShippingOptions([])
//       setSelectedShipping(null)
//       onSelectShipping(0, "N/A")
//     }
//   }, [cartItems, shippingAddress, onSelectShipping, onValidationSuccess, onValidationError])

//   const handleOptionChange = (value: string) => {
//     const option = shippingOptions.find((opt) => opt.service === value)
//     if (option) {
//       setSelectedShipping(option)
//       onSelectShipping(option.cost, option.service)
//     }
//   }

//   return (
//     <div className="shipping-options-container p-4 border rounded-lg shadow-sm">
//       <h5 className="mb-4 font-semibold">Select Shipping Method</h5>
//       {loading && (
//         <div className="d-flex justify-content-center align-items-center py-5">
//           <Loader2 className="animate-spin w-8 h-8 custom-text-primary" />
//           <span className="ms-2">Calculating shipping rates...</span>
//         </div>
//       )}
//       {error && (
//         <div className="alert alert-danger" role="alert">
//           {error}
//         </div>
//       )}
//       {!loading && !error && shippingOptions.length === 0 && (
//         <div className="text-center custom-text-primary py-3">No shipping options found.</div>
//       )}
//       {!loading && !error && shippingOptions.length > 0 && (
//         <RadioGroup value={selectedShipping?.service || ""} onValueChange={handleOptionChange} className="grid gap-3">
//           {shippingOptions.map((option) => (
//             <Label
//               key={option.service}
//               htmlFor={`shipping-${option.service.replace(/\s/g, "-")}`}
//               className="d-flex flex-column border rounded-md p-3 cursor-pointer hover:bg-muted"
//             >
//               <div className="d-flex justify-content-between align-items-center">
//                 <div className="d-flex align-items-center">
//                   <RadioGroupItem
//                     id={`shipping-${option.service.replace(/\s/g, "-")}`}
//                     value={option.service}
//                     className="me-2"
//                   />
//                   <span className="font-medium">{option.service}</span>
//                 </div>
//                 <span className="font-semibold">
//                   USD {option.cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
//                 </span>
//               </div>
//               <p className="custom-text-primary-foreground text-sm mt-1 ms-4">Estimated Delivery: {option.estimatedDelivery}</p>
//             </Label>
//           ))}
//         </RadioGroup>
//       )}
//     </div>
//   )
// }

// export default ShippingOptions
