import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { fetchOrdersByUserId } from "../redux/slices/orderSlice"; // Ensure createReview is defined in orderSlice
import { createReview } from "../redux/slices/reviewSlice"
import { RootState } from "../redux/store";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/ui/CustomLoader";
import { useForm } from "react-hook-form";
import api from "../api/axiosInstance";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { Star } from "lucide-react"; // Assuming you're using lucide-react for the Star icon
import * as bootstrap from "bootstrap"; // Import bootstrap for modal control
import { addToCart, clearCart } from "../redux/slices/cartSlice";
import ReviewHistory from "../components/ReviewHistory";
import { fetchReviews } from "../redux/slices/reviewSlice"
import { Camera } from "lucide-react";
import { useMemo } from "react";
interface ProfileFormInputs {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  phoneNumber: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  dateOfBirth: string;
  timezone: string;
  language: string;
}

interface OrderItem {
  id: number;
  orderId: number;
  variantId: number;
  quantity: number;
  price: number;
  discount: number;
  tax: number;
  variant: {
    id: number;
    name: string;
    sku: string;
    price: number;
    originalPrice?: number;
    images?: any;
    variantImages?: Array<{
      id: number;
      url: string;
    }>;
  };
}

const formatDateToDDMMYYYY = (date: string | null | undefined): string => {
  if (!date) return "";
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return "";
  return `${day}/${month}/${year}`;
};

const formatDateToYYYYMMDD = (date: string | null | undefined): string => {
  if (!date) return "";
  const parts = date.split("T");
  return parts[0];
};

const Profile: React.FC = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((state: RootState) => state.orders);
  const { reviews } = useSelector((state: RootState) => state.reviews)
  // @ts-ignore
  const navigate = useNavigate();
  const { userInformation, updateUser } = useAuth();
  const [showOrderTable, setShowOrderTable] = useState(true);
  const [showReviewTable, setShowReviewTable] = useState(false);
  const [showReviewItemTable, setShowReviewItemTable] = useState(false);
  const [selectedOrderItems, setSelectedOrderItems] = useState<OrderItem[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"pendingOrder" | "completedOrder">("pendingOrder");
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null); // State for selected review item
  const [reviewRating, setReviewRating] = useState<number>(5); // Default rating
  const [reviewComment, setReviewComment] = useState<string>(""); // Review comment
  const [hoveredRating, setHoveredRating] = useState<number | null>(null); // For star hover effect
  const [itemReviewStatus, setItemReviewStatus] = useState<{ [key: number]: boolean }>({}); // Track reviewed items
  const [profileImageUploading, setProfileImageUploading] = useState(false);
  const [currentProfileImage, setCurrentProfileImage] = useState<string>("");

  const toggleOrderTable = () => setShowOrderTable((prev) => !prev);
  const toggleReviewTable = () => setShowReviewTable((prev) => !prev);
  const toggleReviewItemTable = () => setShowReviewItemTable((prev) => !prev);

  // Memoize user object to prevent infinite loops
  const user = useMemo(() => {
    return userInformation() as any;
  }, [userInformation]);

  console.log("user logged in", user);
  const userId = user?.id;
  const userReviews = reviews.filter((review: any) => review.user_id === userId)
  
  // Get default address from user's addresses
  const defaultAddress = useMemo(() => {
    if (user?.addresses && Array.isArray(user.addresses)) {
      return user.addresses.find((addr: any) => addr.isDefault) || user.addresses[0] || {};
    }
    return {};
  }, [user?.addresses]);
  
  // Initialize profile image only once when component mounts or user changes
  useEffect(() => {
    const imageUrl = user?.profileImage?.url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSLU5_eUUGBfxfxRd4IquPiEwLbt4E_6RYMw&s";
    setCurrentProfileImage(imageUrl);
  }, [user?.id]); // Only depend on user ID to avoid conflicts

  // Fetch orders by user ID
  useEffect(() => {
    if (userId) {
      // @ts-ignore
      dispatch(fetchOrdersByUserId(userId));
    }
  }, [dispatch, userId]);

  useEffect(() => {
    // @ts-ignore
    dispatch(fetchReviews())
  }, [dispatch])

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProfileFormInputs>({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email?.toLowerCase() || "",
      phoneNumber: user?.phoneNumber || "",
      address: defaultAddress?.addressLine1 || "",
      city: defaultAddress?.city || "",
      state: defaultAddress?.state || "",
      country: defaultAddress?.country || "",
      postalCode: defaultAddress?.postalCode || "",
      dateOfBirth: formatDateToYYYYMMDD(user?.dateOfBirth),
      timezone: user?.timezone || "",
      language: user?.language || "en",
    },
  });

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      reset({
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email?.toLowerCase() || "",
        phoneNumber: user?.phoneNumber || "",
        address: defaultAddress?.addressLine1 || "",
        city: defaultAddress?.city || "",
        state: defaultAddress?.state || "",
        country: defaultAddress?.country || "",
        postalCode: defaultAddress?.postalCode || "",
        dateOfBirth: formatDateToYYYYMMDD(user?.dateOfBirth),
        timezone: user?.timezone || "",
        language: user?.language || "en",
      });
    }
  }, [user?.id, user?.firstName, user?.lastName, user?.email, user?.phoneNumber, defaultAddress?.addressLine1, defaultAddress?.city, defaultAddress?.state, defaultAddress?.country, defaultAddress?.postalCode, user?.dateOfBirth, user?.timezone, user?.language, reset]); // Only depend on specific user fields

  const handleProfileImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size should be less than 5MB');
      return;
    }

    setProfileImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post(`/media/upload?type=profile&sub_type=${user?.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        const newImageUrl = response.data.data.url;
        
        // Update the current profile image state immediately
        setCurrentProfileImage(newImageUrl);
        
        // Update user data in context
        const updatedUser = { ...user, profileImage: { url: newImageUrl } };
        updateUser(updatedUser);
        
        // Clear the file input to allow re-uploading the same file if needed
        const fileInput = document.getElementById('profileImage') as HTMLInputElement;
        if (fileInput) {
          fileInput.value = '';
        }
        
        toast.success('Profile image updated successfully!');
      } else {
        toast.error('Failed to upload image');
      }
    } catch (error: any) {
      console.error('Profile image upload failed:', error);
      toast.error(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setProfileImageUploading(false);
    }
  };

  const onSubmit = async (data: ProfileFormInputs) => {
    try {
      const formattedData = {
        ...data,
        dateOfBirth: data.dateOfBirth ? formatDateToDDMMYYYY(data.dateOfBirth) : null,
      };
      const response = await api.put("auth/update_profile", formattedData);
      if (response.status === 200) {
        // Update user data in context
        const updatedUser = { ...user, ...response.data.data };
        updateUser(updatedUser);
        toast.success("Profile Updated!");
      }
    } catch (error: any) {
      toast.error(error.response?.data.msg || "Something Went Wrong.");
    }
  };

  const handleReview = (orderId: number) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || !order.items || order.items.length === 0) {
      toast.error("No items found in this order.");
      return;
    }

    // If the same order is clicked, toggle the table visibility
    if (selectedOrderId === orderId) {
      toggleReviewItemTable();
    } else {
      // For a different order, set the items and show the table
      setSelectedOrderItems(order.items);
      setSelectedOrderId(orderId);
      setShowReviewItemTable(true);
    }
  };



  const handleReorder = (orderId: number) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Are you sure you want to Reorder?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ED602D",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, Reorder it!",
      background: "#272727",
      color: "#B6B2B2",
    }).then((result) => {
      if (result.isConfirmed) {
        const order = orders.find((o) => o.id === orderId);
        dispatch(clearCart());
        order?.items?.map((item) => {
          const variantImage = item.variant?.variantImages?.[0]?.url || 
                              (item.variant?.images ? JSON.parse(item.variant.images)[0] : null) ||
                              "/images/ProductsDescription/image15.png";
          
          dispatch(
            addToCart({
              id: item.variant.id,
              productId: item.variant.id,
              variantId: item.variantId,
              name: item.variant.name,
              price: item.price,
              discount: item.discount,
              type: "product",
              quantity: item.quantity,
              image: variantImage,
              sku: item.variant.sku
            })
          );
        });
        navigate("/checkout/cart");
      }
    });
  };

  const handleCancelOrder = (orderId: number) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      toast.error("Order not found.");
      return;
    }
    Swal.fire({
      title: "Are you sure?",
      text: "Are you sure you want to cancel this order?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ED602D",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, cancel it!",
      background: "#272727",
      color: "#B6B2B2",
    }).then((result) => {
      if (result.isConfirmed) {
        api
          .put(`order/${orderId}`, { status: "CANCELLED" })
          .then((res) => {
            if (res?.data?.success) {
              toast.success("Order Cancelled Successfully!");
              if (userId) {
                // @ts-ignore
                dispatch(fetchOrdersByUserId(userId));
              }
            } else {
              toast.error("Something Went Wrong.");
            }
          })
          .catch((error) => {
            toast.error(error.response?.data.msg || "Something Went Wrong.");
          });
      }
    });
  };

  const handleWriteReview = async (item: OrderItem) => {
    const variantImage = item.variant?.variantImages?.[0]?.url || 
                        (item.variant?.images ? JSON.parse(item.variant.images)[0] : null) ||
                        "/images/ProductsDescription/image15.png";

    let itemDetails = {
      name: item.variant?.name || 'Unknown Product',
      image: variantImage,
      description: item.variant?.name || 'Product variant',
      type: "Product",
    };

    // Set the selected item with variant details
    setSelectedItem({
      ...item,
      ...itemDetails,
    });

    // Reset review form
    setReviewRating(5);
    setReviewComment("");

    // Show the review form modal
    setTimeout(() => {
      const modal = new bootstrap.Modal(document.getElementById("reviewFormModal") as HTMLElement);
      modal.show();
    }, 500);
  };

  const submitReview = () => {
    if (!selectedItem) return;

    const reviewData = {
      comment: reviewComment,
      rating: Number(reviewRating) || 5,
      variantId: selectedItem.variantId,
      user_id: userId,
    };

    // Dispatch the createReview action
    // @ts-ignore
    dispatch(createReview(reviewData)).then((result: any) => {
      if (result.meta.requestStatus === "fulfilled") {
        toast.success("Review submitted successfully!");
        setItemReviewStatus((prev) => ({
          ...prev,
          [selectedItem.id]: true,
        }));
        const modalElement = document.getElementById("reviewFormModal") as HTMLElement;
        const modal = bootstrap.Modal.getInstance(modalElement);
        modal?.hide();
        if (userId) {
          // @ts-ignore
          dispatch(fetchOrdersByUserId(userId));
        }
      } else {
        toast.error("Failed to submit review. Please try again.");
      }
    })
      .catch((error: any) => {
        toast.error("An error occurred while submitting your review.");
      });
  };

  // Check review status for selected order items
  useEffect(() => {
    if (selectedOrderItems.length > 0 && userId) {
      const checkReviewStatus = async () => {
        const statusMap: { [key: number]: boolean } = {};

        try {
          const reviewsResponse = await api.get("review");
          console.log("review items", reviewsResponse.data.data);
          // return;
          if (reviewsResponse.data.success) {
            const userReviews = reviewsResponse.data.data.filter(
              (review: any) => review.user_id === userId
            );
            for (const item of selectedOrderItems) {
              statusMap[item.id] = userReviews.some(
                (review: any) => review.variantId === item.variantId
              );
            }
            setItemReviewStatus(statusMap);
          }
        } catch (error) {
          console.error("Error checking review status:", error);
          toast.error("Failed to load review status.");
        }
      };

      checkReviewStatus();
    }
  }, [selectedOrderItems, userId]);
  if (loading) {
    return <Loader />;
  }
  return (
    <div className="container py-100">
      <style>{`
        textarea.form-control {
          height: auto !important;
        }
        .nav-tabs > .nav-item {
          display: flex;
          width: 50% !important;
          justify-content: center;
        }
        .order-table td {
          vertical-align: middle;
        }
      `}</style>
      <div className="row">
        <div className="col-lg-4 col-12">
          {/* Profile Summary Section */}
          <div className="profile-card flex-column">
            <div className="position-relative d-inline-block">
              <label htmlFor="profileImage" className="cursor-pointer position-relative" style={{ cursor: "pointer" }}>
                <img
                  src={currentProfileImage}
                  alt="Profile"
                  className="m-0 profie-img rounded-circle"
                  style={{ width: "120px", height: "120px", objectFit: "cover" }}
                />
                <div 
                  className="position-absolute bg-dark bg-opacity-75 rounded-circle d-flex align-items-center justify-content-center"
                  style={{ 
                    width: "30px", 
                    height: "30px", 
                    bottom: "5px", 
                    right: "5px",
                    cursor: "pointer"
                  }}
                >
                  {profileImageUploading ? (
                    <div className="d-flex align-items-center justify-content-center" style={{ width: 30, height: 30 }}>
                      <svg
                      width="24"
                      height="24"
                      viewBox="0 0 44 44"
                      xmlns="http://www.w3.org/2000/svg"
                      stroke="#fff"
                      aria-label="Loading"
                      >
                      <g fill="none" fillRule="evenodd" strokeWidth="4">
                        <circle cx="22" cy="22" r="20" strokeOpacity=".3" />
                        <path d="M42 22c0-11.046-8.954-20-20-20">
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0 22 22"
                          to="360 22 22"
                          dur="0.8s"
                          repeatCount="indefinite"
                        />
                        </path>
                      </g>
                      </svg>
                    </div>
                  ) : (
                    <Camera size={16} className="text-white" />
                  )}
                </div>
              </label>
              <input 
                type="file" 
                id="profileImage" 
                className="d-none" 
                accept="image/*"
                onChange={handleProfileImageUpload}
                disabled={profileImageUploading}
              />
            </div>
            <div className="profile-info w-100">
              <h1 className="text-center">
                {user?.firstName?.toUpperCase() || "GUEST"}{" "}
                {user?.lastName?.toUpperCase() || ""}
              </h1>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  <div className="mb-2 col-md-6">
                    <label htmlFor="first_name">First Name:</label>
                    <input
                      type="text"
                      id="first_name"
                      className={`form-control custom-input ${errors.firstName ? 'is-invalid' : ''}`}
                      {...register("firstName", { required: "First name is required" })}
                    />
                    {errors.firstName && (
                      <div className="invalid-feedback">{errors.firstName.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="last_name">Last Name:</label>
                    <input
                      type="text"
                      id="last_name"
                      className={`form-control custom-input ${errors.lastName ? 'is-invalid' : ''}`}
                      {...register("lastName", { required: "Last name is required" })}
                    />
                    {errors.lastName && (
                      <div className="invalid-feedback">{errors.lastName.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="email">Email:</label>
                    <input
                      type="email"
                      id="email"
                      className={`form-control custom-input ${errors.email ? 'is-invalid' : ''}`}
                      {...register("email", { 
                        required: "Email is required",
                        pattern: {
                          value: /^\S+@\S+\.\S+$/,
                          message: "Invalid email format"
                        }
                      })}
                    />
                    {errors.email && (
                      <div className="invalid-feedback">{errors.email.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="phone">Phone:</label>
                    <input
                      type="text"
                      id="phone"
                      className={`form-control custom-input ${errors.phoneNumber ? 'is-invalid' : ''}`}
                      {...register("phoneNumber")}
                    />
                    {errors.phoneNumber && (
                      <div className="invalid-feedback">{errors.phoneNumber.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-12">
                    <label htmlFor="address">Address:</label>
                    <input
                      type="text"
                      id="address"
                      className={`form-control custom-input ${errors.address ? 'is-invalid' : ''}`}
                      {...register("address")}
                    />
                    {errors.address && (
                      <div className="invalid-feedback">{errors.address.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-4">
                    <label htmlFor="city">City:</label>
                    <input
                      type="text"
                      id="city"
                      className={`form-control custom-input ${errors.city ? 'is-invalid' : ''}`}
                      {...register("city")}
                    />
                    {errors.city && (
                      <div className="invalid-feedback">{errors.city.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-4">
                    <label htmlFor="state">State:</label>
                    <input
                      type="text"
                      id="state"
                      className={`form-control custom-input ${errors.state ? 'is-invalid' : ''}`}
                      {...register("state")}
                    />
                    {errors.state && (
                      <div className="invalid-feedback">{errors.state.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-4">
                    <label htmlFor="country">Country:</label>
                    <input
                      type="text"
                      id="country"
                      className={`form-control custom-input ${errors.country ? 'is-invalid' : ''}`}
                      {...register("country")}
                    />
                    {errors.country && (
                      <div className="invalid-feedback">{errors.country.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="postalCode">Postal Code:</label>
                    <input
                      type="text"
                      id="postalCode"
                      className={`form-control custom-input ${errors.postalCode ? 'is-invalid' : ''}`}
                      {...register("postalCode")}
                    />
                    {errors.postalCode && (
                      <div className="invalid-feedback">{errors.postalCode.message}</div>
                    )}
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="timezone">Timezone:</label>
                    <input
                      type="text"
                      id="timezone"
                      className="form-control custom-input"
                      placeholder="e.g. UTC, PST, etc."
                      {...register("timezone")}
                    />
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="language">Language:</label>
                    <select
                      id="language"
                      className="form-control custom-select"
                      {...register("language")}
                    >
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                      <option value="ur">Urdu</option>
                    </select>
                  </div>
                  <div className="mb-3 col-md-6">
                    <label htmlFor="dateOfBirth">Date of Birth:</label>
                    <input
                      type="date"
                      id="dateOfBirth"
                      className="form-control custom-input"
                      {...register("dateOfBirth")}
                    />
                  </div>
                  <div className="mb-3 col-12 text-end">
                    <button type="submit" className="btn btn-primary">
                      Update Profile
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div className="col-lg-8 col-12">
          {/* Order List Section */}
          <div className="profile-card w-100">
            {orders.length === 0 ? (
              <p>You have no orders yet.</p>
            ) : (
              <>
                <div className="w-100">
                  <h3 className="text-white">Your Orders</h3>
                  <div className="row">
                    <div className="col-md-6">
                      <strong>Completed Orders: </strong>
                      <span>{orders.filter((order) =>
                        ["COMPLETED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(order.status)
                      ).length}
                      </span>
                    </div>
                    <div className="col-md-6">
                      <strong>Pending Orders: </strong>
                      <span>
                        {
                          orders.filter((order) =>
                            ["PENDING", "PROCESSING", "APPROVED", "OUT_FOR_DELIVERY", "DELIVERING", "SHIPPED"].includes(order.status)
                          ).length
                        }
                      </span>
                    </div>
                  </div>
                  <div className="row justify-content-end">
                    <button
                      className="btn-custom-secondary-outline w-auto my-2"
                      onClick={toggleOrderTable}
                    >
                      <i className={`fa-solid ${showOrderTable ? "fa-angle-up" : "fa-angle-down"}`}></i>
                    </button>
                  </div>
                  {showOrderTable && (
                    <div className="row">
                      <div className="col-12 mb-4">
                        <ul className="nav nav-tabs">
                          <li className="nav-item">
                            <button
                              className={`nav-link tab-link w-100 ${activeTab === "pendingOrder" ? "active" : ""}`}
                              onClick={() => setActiveTab("pendingOrder")}
                            >
                              Pending Orders
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              className={`nav-link tab-link w-100 ${activeTab === "completedOrder" ? "active" : ""}`}
                              onClick={() => setActiveTab("completedOrder")}
                            >
                              Completed Orders
                            </button>
                          </li>
                        </ul>
                      </div>
                      {activeTab === "pendingOrder" &&
                        (orders.filter((order) =>
                          ["PENDING", "PROCESSING", "APPROVED", "OUT_FOR_DELIVERY", "DELIVERING", "SHIPPED"].includes(order.status)
                        ).length === 0 ? (
                          <p className="text-center">You have no orders yet.</p>
                        ) : (
                          <table className="order-table  table-sm table table-borderedless table-striped">
                            <thead className="table-dark">
                              <tr>
                                <th>Order Number</th>
                                <th>Date</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th >
                                  <div className="action-cell">
                                    Action
                                  </div>
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {orders
                                .filter((order) =>
                                  ["PENDING", "PROCESSING", "APPROVED", "OUT_FOR_DELIVERY", "DELIVERING", "SHIPPED"].includes(order.status)
                                )
                                .map((order) => (
                                  <tr key={order.id}>
                                    <td>{order.orderNumber}</td>
                                    <td>{new Date(order.orderDate || order.createdAt).toLocaleDateString()}</td>
                                    <td>${order.totalAmount.toFixed(2)}</td>
                                    <td>
                                      <span className={`status-badge ${order.status.toLowerCase()}`}>
                                        {order.status}
                                      </span>
                                    </td>
                                    <td >
                                      <div className="action-cell reorder-action-btns">
                                        <button
                                          onClick={() => handleReorder(order.id)}
                                          className="btn-custom-secondary-outline px-3 py-1 ms-1"
                                        >
                                          Reorder
                                        </button>
                                        {(order.status === "PENDING" ||
                                          order.status === "PROCESSING" ||
                                          order.status === "APPROVED") && (
                                            <button
                                              onClick={() => handleCancelOrder(order.id)}
                                              className="btn-custom-secondary-outline px-3 py-1 ms-1"
                                            >
                                              Cancel
                                            </button>
                                          )}
                                      </div>

                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        ))}
                      {activeTab === "completedOrder" &&
                        (orders.filter((order) =>
                          ["COMPLETED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(order.status)
                        ).length === 0 ? (
                          <p className="text-center">You have no orders Completed yet.</p>
                        ) : (
                          <table className="order-table table-sm table table-borderedless table-striped">
                            <thead className="table-dark">
                              <tr>
                                <th>Order Number</th>
                                <th>Date</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>
                                  <div className="action-cell">
                                    Action
                                  </div>
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {orders
                                .filter((order) =>
                                  ["COMPLETED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(order.status)
                                )
                                .map((order) => (
                                  <React.Fragment key={order.id}>
                                    <tr>
                                      <td>{order.orderNumber}</td>
                                      <td>{new Date(order.orderDate || order.createdAt).toLocaleDateString()}</td>
                                      <td>${order.totalAmount.toFixed(2)}</td>
                                      <td>
                                        <span className={`status-badge ${order.status.toLowerCase()}`}>
                                          {order.status}
                                        </span>
                                      </td>
                                      <td>
                                        <div className="reorder-action-btns action-cell">
                                          <button
                                            onClick={() => handleReorder(order.id)}
                                            className="btn-custom-secondary-outline px-3 py-1 ms-1"
                                          >
                                            Reorder
                                          </button>
                                          <button
                                            onClick={() => handleReview(order.id)}
                                            className="btn-custom-secondary-outline px-3 py-1 ms-1"
                                          >
                                            Review
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                    {selectedOrderId === order.id && showReviewItemTable && (
                                      <tr>
                                        <td colSpan={5}>
                                          <table className="table table-dark table-hover w-100">
                                            <thead>
                                              <tr>
                                                <th>Image</th>
                                                <th>Item Name</th>
                                                <th>SKU</th>
                                                <th>Price</th>
                                                <th>
                                                  <div className="action-cell">
                                                    Action
                                                  </div>
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {selectedOrderItems.map((item) => (
                                                <tr key={item.id}>
                                                  <td>
                                                    <img
                                                      src={
                                                        item.variant?.variantImages?.[0]?.url || 
                                                        (item.variant?.images ? JSON.parse(item.variant.images)[0] : null) ||
                                                        "/images/ProductsDescription/image15.png"
                                                      }
                                                      alt=""
                                                      style={{ width: "50px" }}
                                                    />
                                                  </td>
                                                  <td>{item.variant?.name}</td>
                                                  <td>{item.variant?.sku}</td>
                                                  <td>${item.price.toFixed(2)}</td>
                                                  <td>
                                                    <div className="action-cell">
                                                      {itemReviewStatus[item.id]
                                                        ?
                                                        <span
                                                          className="status-badge delivered">
                                                          Already Reviewed
                                                        </span>
                                                        :
                                                        <button
                                                          className="btn-custom-secondary-outline"
                                                          onClick={() => handleWriteReview(item)}
                                                        >
                                                          Write Review
                                                        </button>
                                                      }
                                                    </div>
                                                  </td>
                                                </tr>
                                              ))}
                                            </tbody>
                                          </table>
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                ))}
                            </tbody>
                          </table>
                        ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          {/* Review Section */}
          <div className="profile-card w-100">
            {userReviews.length === 0 ? (
              <p className="text-center">You haven't submitted any reviews yet.</p>
            ) : (

              <div className="w-100">
                <h3 className="text-white">Your Reviews</h3>
                <div className="row">
                  <p>
                    <strong>Submitted Reviews: </strong> {userReviews.length}
                  </p>
                </div>
                <div className="row justify-content-end">
                  <button
                    className="btn-custom-secondary-outline w-auto my-2"
                    onClick={toggleReviewTable}
                  >
                    <i className={`fa-solid ${showReviewTable ? "fa-angle-up" : "fa-angle-down"}`}></i>
                  </button>
                </div>
                {showReviewTable && (
                  <ReviewHistory userId={userId} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Form Modal */}
      <div
        className="modal fade"
        id="reviewFormModal"
        tabIndex={-1}
        aria-labelledby="reviewFormModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ background: "#272727", color: "#B6B2B2" }}>
            <div className="modal-header border-bottom border-secondary">
              <h5 className="modal-title" id="reviewFormModalLabel">
                Write a Review
              </h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              {selectedItem && (
                <div>
                  <div className="text-center mb-3">
                    <img
                      // @ts-ignore
                      src={selectedItem.image || "/placeholder.svg"}
                      // @ts-ignore
                      alt={selectedItem.name}
                      className="img-fluid mb-2"
                      style={{ maxHeight: "150px" }}
                    />
                    {/*@ts-ignore */}
                    <h5>{selectedItem?.name}</h5>
                  </div>
                  <div className="mb-4">
                    <label className="form-label">Rating</label>
                    <div className="d-flex justify-content-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <div
                          key={star}
                          className="cursor-pointer p-1"
                          onClick={() => setReviewRating(star)}
                          onMouseEnter={() => setHoveredRating(star)}
                          onMouseLeave={() => setHoveredRating(null)}
                        >

                          <Star
                            className={`w-8 h-8 ${hoveredRating !== null
                              ? star <= hoveredRating
                              : star <= reviewRating
                                ? "fill-warning text-secondary"
                                : "fill-none stroke-muted-foreground"
                              }`}
                            fill={
                              hoveredRating !== null
                                ? star <= hoveredRating
                                  ? "#ED602D" // Warning color for filled star
                                  : "none"
                                : star <= reviewRating
                                  ? "#ED602D"
                                  : "none"
                            }
                            stroke={
                              hoveredRating !== null
                                ? star <= hoveredRating
                                  ? "#ED602D"
                                  : "#B6B2B2" // Muted foreground for unfilled star
                                : star <= reviewRating
                                  ? "#ED602D"
                                  : "#B6B2B2"
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="reviewComment" className="form-label">
                      Your Review
                    </label>
                    <textarea
                      className="form-control custom-textarea"
                      id="reviewComment"
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      style={{ height: "auto" }}
                      placeholder="Share your experience with this product..."
                    ></textarea>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer border-top border-secondary">
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                style={{ backgroundColor: "#ED602D", color: "white" }}
                onClick={submitReview}
                disabled={!reviewComment.trim()}
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;