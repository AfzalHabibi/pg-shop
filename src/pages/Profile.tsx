import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { fetchOrdersByUserId } from "../redux/slices/orderSlice";
import { createReview } from "../redux/slices/reviewSlice"
import { fetchUserReturns } from "../redux/slices/returnRefundSlice";
import { RootState, AppDispatch } from "../redux/store";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Loader from "../components/ui/CustomLoader";
import ThemeToggle from "../components/ui/ThemeToggle";
import { useForm } from "react-hook-form";
import api from "../api/axiosInstance";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { HeartIcon, Star } from 'lucide-react';
import * as bootstrap from "bootstrap";
import { addToCart, clearCart } from "../redux/slices/cartSlice";
import ReviewHistory from "../components/ReviewHistory";
import { fetchReviews } from "../redux/slices/reviewSlice"
import { Camera, User, ShoppingBag, Package, Heart, LogOut } from 'lucide-react';
import { useMemo } from "react";
import {
  fetchWishlist,
  removeFromWishlist,
  removeFromWishlistByVariant,
  WishlistItem,
} from "../redux/slices/wishlistSlice";
import "../styles/profile.css";
import "../styles/check-out.css";

interface ProfileFormInputs {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  addressLine1: string;
  addressLine2?: string;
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

// Country and State data
const COUNTRIES_DATA = {
  "USA": {
    name: "United States",
    states: [
      "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
      "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
      "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
      "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
      "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
      "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
      "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
      "Wisconsin", "Wyoming"
    ]
  },
  "PAK": {
    name: "Pakistan",
    states: [
      "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Gilgit-Baltistan",
      "Azad Jammu and Kashmir", "Islamabad Capital Territory"
    ]
  },
  "CAN": {
    name: "Canada",
    states: [
      "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
      "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island",
      "Quebec", "Saskatchewan", "Yukon"
    ]
  },
  "GBR": {
    name: "United Kingdom",
    states: [
      "England", "Scotland", "Wales", "Northern Ireland"
    ]
  },
  "AUS": {
    name: "Australia",
    states: [
      "New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia",
      "Tasmania", "Australian Capital Territory", "Northern Territory"
    ]
  }
};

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
  const dispatch = useDispatch<AppDispatch>();
  const { orders, loading } = useSelector((state: RootState) => state.orders);
  const { reviews } = useSelector((state: RootState) => state.reviews);
  const { items: wishlistItems, loading: wishlistLoading, error: wishlistError } = useSelector(
    (state: RootState) => state.wishlist
  );
  const { userReturns, returnsLoading, returnError } = useSelector(
    (state: RootState) => state.returnRefund
  );
  const navigate = useNavigate();
  const location = useLocation();
  const { userInformation, updateUser, isAuthenticated, logout } = useAuth();
  const { theme } = useTheme();
  const [activeSection, setActiveSection] = useState<"profile" | "orders" | "reviews" | "wishlist" | "returns">("profile");
  const [showOrderTable, setShowOrderTable] = useState(true);
  const [showReviewTable, setShowReviewTable] = useState(false);
  const [showReviewItemTable, setShowReviewItemTable] = useState(false);
  const [selectedOrderItems, setSelectedOrderItems] = useState<OrderItem[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"pendingOrder" | "completedOrder">("pendingOrder");
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [itemReviewStatus, setItemReviewStatus] = useState<{ [key: number]: boolean }>({});
  const [profileImageUploading, setProfileImageUploading] = useState(false);
  const [currentProfileImage, setCurrentProfileImage] = useState<string>("");
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [availableStates, setAvailableStates] = useState<string[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const toggleOrderTable = () => setShowOrderTable((prev) => !prev);
  const toggleReviewTable = () => setShowReviewTable((prev) => !prev);
  const toggleReviewItemTable = () => setShowReviewItemTable((prev) => !prev);

  const user = useMemo(() => {
    return userInformation() as any;
  }, [userInformation]);

  const userId = user?.id;
  const userReviews = reviews.filter((review: any) => review.user_id === userId)

  const defaultAddress = useMemo(() => {
    if (user?.addresses && Array.isArray(user.addresses)) {
      return user.addresses.find((addr: any) => addr.isDefault) || user.addresses[0] || {};
    }
    return {};
  }, [user?.addresses]);

  useEffect(() => {
    const imageUrl = user?.profileImage?.url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSLU5_eUUGBfxfxRd4IquPiEwLbt4E_6RYMw&s";
    setCurrentProfileImage(imageUrl);
  }, [user?.id]);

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

  // Fetch wishlist when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      dispatch(fetchWishlist(user.id));
    }
  }, [dispatch, isAuthenticated, user?.id]);

  // Fetch user returns when user is authenticated
  useEffect(() => {
    if (userId) {
      // @ts-ignore
      dispatch(fetchUserReturns({ userId }));
    }
  }, [dispatch, userId]);

  // Handle URL parameters for section navigation
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const section = urlParams.get('section');
    if (section && ['profile', 'orders', 'reviews', 'wishlist', 'returns'].includes(section)) {
      setActiveSection(section as "profile" | "orders" | "reviews" | "wishlist" | "returns");
    }
  }, [location.search]);

  // Initialize form before using it in useEffects
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProfileFormInputs>({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email?.toLowerCase() || "",
      contactNumber: user?.phoneNumber || "",
      addressLine1: defaultAddress?.addressLine1 || "",
      addressLine2: defaultAddress?.addressLine2 || "",
      city: defaultAddress?.city || "",
      state: defaultAddress?.state || "",
      country: defaultAddress?.country || "",
      postalCode: defaultAddress?.postalCode || "",
      dateOfBirth: formatDateToYYYYMMDD(user?.dateOfBirth),
      timezone: user?.timezone || "",
      language: user?.language || "en",
    },
  });

  const watchedCountry = watch("country");

  // Listen for user updates from other components (like CheckoutCart)
  useEffect(() => {
    const handleUserUpdate = (event: CustomEvent) => {
      const updatedUser = event.detail;
      if (updatedUser) {
        // Update the form with new user data
        const userCountry = updatedUser.addresses?.[0]?.country || "";
        const userState = updatedUser.addresses?.[0]?.state || "";
        
        reset({
          firstName: updatedUser?.firstName || "",
          lastName: updatedUser?.lastName || "",
          email: updatedUser?.email?.toLowerCase() || "",
          contactNumber: updatedUser?.phoneNumber || "",
          addressLine1: updatedUser.addresses?.[0]?.addressLine1 || "",
          addressLine2: updatedUser.addresses?.[0]?.addressLine2 || "",
          city: updatedUser.addresses?.[0]?.city || "",
          state: userState,
          country: userCountry,
          postalCode: updatedUser.addresses?.[0]?.postalCode || "",
          dateOfBirth: formatDateToYYYYMMDD(updatedUser?.dateOfBirth),
          timezone: updatedUser?.timezone || "",
          language: updatedUser?.language || "en",
        });

        // Set initial country and states
        if (userCountry && COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA]) {
          setSelectedCountry(userCountry);
          setAvailableStates(COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA].states);
        }
      }
    };

    window.addEventListener('userUpdated', handleUserUpdate as EventListener);
    
    return () => {
      window.removeEventListener('userUpdated', handleUserUpdate as EventListener);
    };
  }, [reset]);

    // For page title
    useEffect(() => {
      document.title = "Profile | Parisian Gypsy";
    }, []);

  // Handle country change and update available states
  useEffect(() => {
    if (watchedCountry && COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA]) {
      const countryData = COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA];
      setAvailableStates(countryData.states);
      setSelectedCountry(watchedCountry);
      // Reset state when country changes
      setValue("state", "");
    } else {
      setAvailableStates([]);
      setSelectedCountry("");
    }
  }, [watchedCountry, setValue]);

  useEffect(() => {
    if (user) {
      const userCountry = defaultAddress?.country || "";
      const userState = defaultAddress?.state || "";

      reset({
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email?.toLowerCase() || "",
        contactNumber: user?.phoneNumber || "",
        addressLine1: defaultAddress?.addressLine1 || "",
        addressLine2: defaultAddress?.addressLine2 || "",
        city: defaultAddress?.city || "",
        state: userState,
        country: userCountry,
        postalCode: defaultAddress?.postalCode || "",
        dateOfBirth: formatDateToYYYYMMDD(user?.dateOfBirth),
        timezone: user?.timezone || "",
        language: user?.language || "en",
      });

      // Set initial country and states
      if (userCountry && COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA]) {
        setSelectedCountry(userCountry);
        setAvailableStates(COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA].states);
      }
    }
  }, [user?.id, user?.firstName, user?.lastName, user?.email, user?.phoneNumber, defaultAddress?.addressLine1, defaultAddress?.city, defaultAddress?.state, defaultAddress?.country, defaultAddress?.postalCode, user?.dateOfBirth, user?.timezone, user?.language, reset]);

  const handleProfileImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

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
        setCurrentProfileImage(newImageUrl);
        const updatedUser = { ...user, profileImage: { url: newImageUrl } };
        updateUser(updatedUser);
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
      // Create the address payload for update_profile API
      const addressPayload = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phoneNumber: data.contactNumber,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2 || "",
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country,
        dateOfBirth: data.dateOfBirth ? formatDateToDDMMYYYY(data.dateOfBirth) : null,
        timezone: data.timezone,
        language: data.language,
        type: "SHIPPING"
      };
      
      const response = await api.put("auth/update_profile", addressPayload);
      if (response.status === 200) {
        const updatedUser = { ...user, ...response.data.data };
        updateUser(updatedUser);
        
        // Update localStorage for synchronization
        localStorage.setItem("userInfo", JSON.stringify(updatedUser));
        
        toast.success("Profile Updated!");
      }
    } catch (error: any) {
      toast.error(error.response?.data.msg || "Something Went Wrong.");
    }
  };

  // Wishlist helper functions
  const getWishlistProductImage = (item: WishlistItem) => {
    if (item.variant?.variantImages && item.variant.variantImages.length > 0) {
      return item.variant.variantImages[0].url;
    }
    return "/images/04-product-01.jpg";
  };

  const getWishlistProductName = (item: WishlistItem) => {
    return item.variant?.name || item.productName || "Product";
  };

  const getWishlistProductPrice = (item: WishlistItem) => {
    return item.variant?.price || item.variantPrice || 0;
  };

  const getWishlistOriginalPrice = (item: WishlistItem) => {
    return item.variant?.originalPrice || item.variant?.price || item.variantPrice || 0;
  };

  // Handle remove from wishlist
  const handleRemoveFromWishlist = async (item: WishlistItem) => {
    try {
      if (item.id) {
        await dispatch(removeFromWishlist(item.id)).unwrap();
      } else if (item.variantId) {
        await dispatch(removeFromWishlistByVariant(item.variantId)).unwrap();
      }
      toast.success("Item removed from wishlist!");
    } catch (error: any) {
      toast.error(error.message || "Failed to remove item from wishlist");
    }
  };

  // Handle add to cart from wishlist
  const handleAddToCartFromWishlist = (item: WishlistItem) => {
    if (!item.variant) {
      toast.error("Product variant not available");
      return;
    }

    const cartItem = {
      id: item.variant.id || item.variantId || 0,
      productId: item.variant.product?.id || 0,
      variantId: item.variant.id || item.variantId || 0,
      name: getWishlistProductName(item),
      price: getWishlistProductPrice(item),
      originalPrice: getWishlistOriginalPrice(item),
      sku: item.variant.sku || item.variantSku,
      quantity: 1,
      image: getWishlistProductImage(item),
      type: "product",
      maxQuantity: 100,
      attributes: {},
    };

    dispatch(addToCart(cartItem));
    toast.success(`${getWishlistProductName(item)} added to cart!`);
  };

  const handleReview = (orderId: number) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || !order.items || order.items.length === 0) {
      toast.error("No items found in this order.");
      return;
    }

    if (selectedOrderId === orderId) {
      toggleReviewItemTable();
    } else {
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
              sku: item.variant.sku,
              width: item.variant.width,
              height: item.variant.height,
              length: item.variant.length,
              weight: item.variant.weight,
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

    setSelectedItem({
      ...item,
      ...itemDetails,
    });
    setReviewRating(5);
    setReviewComment("");
    setShowReviewModal(true);
  };

  // Handle modal close
  const handleCloseReviewModal = () => {
    setShowReviewModal(false);
  };

  // Handle modal effects (ESC key and body scroll)
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showReviewModal) {
        handleCloseReviewModal();
      }
    };

    if (showReviewModal) {
      document.addEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [showReviewModal]);

  const submitReview = async () => {
    if (!selectedItem) return;

    if (reviewRating === 0) {
      toast.error("Please select a rating");
      return;
    }

    if (!reviewComment.trim()) {
      toast.error("Please write a review comment");
      return;
    }

    setIsSubmittingReview(true);

    const reviewData = {
      comment: reviewComment,
      rating: Number(reviewRating) || 5,
      variantId: selectedItem.variantId,
      user_id: userId,
    };

    try {
      // @ts-ignore
      const result = await dispatch(createReview(reviewData));
      if (result.meta.requestStatus === "fulfilled") {
        toast.success("Review submitted successfully!");
        setItemReviewStatus((prev) => ({
          ...prev,
          [selectedItem.id]: true,
        }));
        setShowReviewModal(false);
        setReviewRating(5);
        setReviewComment("");
        if (userId) {
          // @ts-ignore
          dispatch(fetchOrdersByUserId(userId));
        }
      } else {
        toast.error("Failed to submit review. Please try again.");
      }
    } catch (error: any) {
      toast.error("An error occurred while submitting your review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  useEffect(() => {
    if (selectedOrderItems.length > 0 && userId) {
      const checkReviewStatus = async () => {
        const statusMap: { [key: number]: boolean } = {};
        try {
          const reviewsResponse = await api.get("review");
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

  const handleLogout = () => {
    // Add your logout logic here
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        <div className="row g-0 h-100">
          {/* Sidebar */}
          <div className="col-lg-3 col-md-4">
            <div className="profile-sidebar">
              <div className="profile-header">
                <h2>Your Account</h2>
                <div className="profile-avatar-section">
                  <div className="profile-avatar">
                    <label htmlFor="profileImage" style={{ cursor: "pointer" }}>
                      <img
                        src={currentProfileImage || "/placeholder.svg"}
                        alt="Profile"
                      />
                      <div className="camera-overlay">
                        {profileImageUploading ? (
                          <div style={{ width: 16, height: 16 }}>
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 44 44"
                              xmlns="http://www.w3.org/2000/svg"
                              stroke="#fff"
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
                          <Camera size={14} />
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
                  <div className="profile-user-info">
                    <h3>
                      {user?.firstName || "Guest"} {user?.lastName || ""}
                    </h3>
                    <p>{user?.email || "guest@example.com"}</p>
                  </div>
                </div>
              </div>
              <nav>
                <ul className="profile-nav">
                  <li className="profile-nav-item">
                    <a
                      className={`profile-nav-link ${activeSection === "profile" ? "active" : ""}`}
                      onClick={() => setActiveSection("profile")}
                    >
                      <User />
                      My Profile
                    </a>
                  </li>
                  <li className="profile-nav-item">
                    <a
                      className={`profile-nav-link ${activeSection === "orders" ? "active" : ""}`}
                      onClick={() => setActiveSection("orders")}
                    >
                      <ShoppingBag />
                      My Orders
                    </a>
                  </li>
                  <li className="profile-nav-item">
                    <a
                      className={`profile-nav-link ${activeSection === "reviews" ? "active" : ""}`}
                      onClick={() => setActiveSection("reviews")}
                    >
                      <Star />
                      My Reviews
                    </a>
                  </li>
                  <li className="profile-nav-item">
                    <a
                      className={`profile-nav-link ${activeSection === "wishlist" ? "active" : ""}`}
                      onClick={() => setActiveSection("wishlist")}
                    >
                      <HeartIcon />
                      WishList
                    </a>
                  </li>
                  <li className="profile-nav-item">
                    <a
                      className={`profile-nav-link ${activeSection === "returns" ? "active" : ""}`}
                      onClick={() => setActiveSection("returns")}
                    >
                      <Package />
                      Returns & Refunds
                    </a>
                  </li>
                </ul>
              </nav>
              <div className="profile-logout">
                <a className="profile-nav-link" onClick={logout}>
                  <LogOut />
                  Logout
                </a>
              </div>
            </div>
          </div>
          {/* Main Content */}
          <div className="col-lg-9 col-md-8">
            <div className="profile-main">
              {activeSection === "profile" && (
                <>
                  <div className="profile-main-header">
                    <h1>My Profile</h1>
                    <p>Manage your personal information and preferences</p>
                  </div>
                  <div className="profile-section">
                    <div className="profile-section-header">
                      <h3>Personal Information</h3>
                      <p>Update your profile details and contact information</p>
                    </div>
                    <form onSubmit={handleSubmit(onSubmit)}>
                      <div className="row">
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">First Name</label>
                            <input
                              type="text"
                              className={`custom-form-control ${errors.firstName ? 'is-invalid' : ''}`}
                              {...register("firstName", { required: "First name is required" })}
                            />
                            {errors.firstName && (
                              <div className="invalid-feedback">{errors.firstName.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Last Name</label>
                            <input
                              type="text"
                              className={`custom-form-control ${errors.lastName ? 'is-invalid' : ''}`}
                              {...register("lastName", { required: "Last name is required" })}
                            />
                            {errors.lastName && (
                              <div className="invalid-feedback">{errors.lastName.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                              type="email"
                              className={`custom-form-control ${errors.email ? 'is-invalid' : ''}`}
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
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Contact Number</label>
                            <input
                              type="text"
                              className={`custom-form-control ${errors.contactNumber ? 'is-invalid' : ''}`}
                              {...register("contactNumber")}
                            />
                            {errors.contactNumber && (
                              <div className="invalid-feedback">{errors.contactNumber.message}</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="col-md-4">
                          <div className="form-group">
                            <label className="form-label">Country/Region</label>
                            <select
                              className={`custom-form-control ${errors.country ? 'is-invalid' : ''}`}
                              {...register("country", { required: "Country is required" })}
                            >
                              <option value="">Select Country</option>
                              {Object.entries(COUNTRIES_DATA).map(([code, data]) => (
                                <option key={code} value={code}>
                                  {data.name}
                                </option>
                              ))}
                            </select>
                            {errors.country && (
                              <div className="invalid-feedback">{errors.country.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div className="form-group">
                            <label className="form-label">State/Province</label>
                            <select
                              className={`custom-form-control ${errors.state ? 'is-invalid' : ''}`}
                              {...register("state", { required: "State is required" })}
                              disabled={!selectedCountry || availableStates.length === 0}
                            >
                              <option value="">Select State/Province</option>
                              {availableStates.map((state) => (
                                <option key={state} value={state}>
                                  {state}
                                </option>
                              ))}
                            </select>
                            {errors.state && (
                              <div className="invalid-feedback">{errors.state.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div className="form-group">
                            <label className="form-label">City</label>
                            <input
                              type="text"
                              className={`custom-form-control ${errors.city ? 'is-invalid' : ''}`}
                              {...register("city")}
                            />
                            {errors.city && (
                              <div className="invalid-feedback">{errors.city.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Address Line 1</label>
                            <input
                              type="text"
                              className={`custom-form-control ${errors.addressLine1 ? 'is-invalid' : ''}`}
                              {...register("addressLine1", { required: "Address Line 1 is required" })}
                            />
                            {errors.addressLine1 && (
                              <div className="invalid-feedback">{errors.addressLine1.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Address Line 2 (Optional)</label>
                            <input
                              type="text"
                              className={`custom-form-control ${errors.addressLine2 ? 'is-invalid' : ''}`}
                              {...register("addressLine2")}
                            />
                            {errors.addressLine2 && (
                              <div className="invalid-feedback">{errors.addressLine2.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Postal Code</label>
                            <input
                              type="text"
                              className={`custom-form-control ${errors.postalCode ? 'is-invalid' : ''}`}
                              {...register("postalCode")}
                            />
                            {errors.postalCode && (
                              <div className="invalid-feedback">{errors.postalCode.message}</div>
                            )}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Date of Birth</label>
                            <input
                              type="date"
                              className="custom-form-control"
                              {...register("dateOfBirth")}
                            />
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Timezone</label>
                            <input
                              type="text"
                              className="custom-form-control"
                              placeholder="e.g. UTC, PST, etc."
                              {...register("timezone")}
                            />
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Language</label>
                            <select
                              className="custom-form-control"
                              {...register("language")}
                            >
                              <option value="en">English</option>
                              <option value="es">Spanish</option>
                              <option value="fr">French</option>
                              <option value="de">German</option>
                              <option value="ur">Urdu</option>
                            </select>
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label className="form-label">Theme Preference</label>
                            <div className="d-flex align-items-center gap-3 py-2">
                              <span className="custom-text-primary">
                                Current: {theme === 'light' ? 'Light Mode' : 'Dark Mode'}
                              </span>
                              <ThemeToggle
                                size="md"
                                showLabel={true}
                                className="theme-toggle-profile"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="col-12">
                          <div className="text-end">
                            <button type="submit" className="btn-outline-primary btn">
                              Save Changes
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </>
              )}
              {activeSection === "orders" && (
                <>
                  <div className="profile-main-header">
                    <h1>My Orders</h1>
                    <p>Track and manage your order history</p>
                  </div>
                  <div className="profile-section">
                    {orders.length === 0 ? (
                      <div className="text-center py-5">
                        <Package size={64} className="custom-text-primary mb-3" />
                        <h4>No Orders Yet</h4>
                        <p className="custom-text-primary">You haven't placed any orders yet.</p>
                      </div>
                    ) : (
                      <>
                        <div className="order-stats">
                          <div className="stat-card">
                            <h4>
                              {orders.filter((order) =>
                                ["COMPLETED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(order.status)
                              ).length}
                            </h4>
                            <p>Completed Orders</p>
                          </div>
                          <div className="stat-card">
                            <h4>
                              {orders.filter((order) =>
                                ["PENDING", "PROCESSING", "APPROVED", "OUT_FOR_DELIVERY", "DELIVERING", "SHIPPED"].includes(order.status)
                              ).length}
                            </h4>
                            <p>Pending Orders</p>
                          </div>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h4>Order History</h4>
                          <button className="toggle-btn" onClick={toggleOrderTable}>
                            <i className={`fa-solid ${showOrderTable ? "fa-angle-up" : "fa-angle-down"}`}></i>
                          </button>
                        </div>
                        {showOrderTable && (
                          <>
                            <ul className="nav nav-tabs">
                              <li className="nav-item">
                                <button
                                  className={`nav-link ${activeTab === "pendingOrder" ? "active" : ""}`}
                                  onClick={() => setActiveTab("pendingOrder")}
                                >
                                  Pending Orders
                                </button>
                              </li>
                              <li className="nav-item">
                                <button
                                  className={`nav-link ${activeTab === "completedOrder" ? "active" : ""}`}
                                  onClick={() => setActiveTab("completedOrder")}
                                >
                                  Completed Orders
                                </button>
                              </li>
                            </ul>
                            {activeTab === "pendingOrder" && (
                              orders.filter((order) =>
                                ["PENDING", "PROCESSING", "APPROVED", "OUT_FOR_DELIVERY", "DELIVERING", "SHIPPED"].includes(order.status)
                              ).length === 0 ? (
                                <div className="text-center py-4">
                                  <p>No pending orders found.</p>
                                </div>
                              ) : (
                                <div className="table-responsive">
                                  <table className="data-table">
                                    <thead>
                                      <tr>
                                        <th>Order Number</th>
                                        <th>Date</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>
                                          <div className="action-cell">
                                            Actions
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
                                            <td>
                                              <div className="action-cell">
                                                <button
                                                  onClick={() => handleReorder(order.id)}
                                                  className="btn-outline-primary p-2"
                                                >
                                                  Reorder
                                                </button>
                                                {(order.status === "PENDING" ||
                                                  order.status === "PROCESSING" ||
                                                  order.status === "APPROVED") && (
                                                    <button
                                                      onClick={() => handleCancelOrder(order.id)}
                                                      className="btn-outline-primary p-2"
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
                                </div>
                              )
                            )}
                            {activeTab === "completedOrder" && (
                              orders.filter((order) =>
                                ["COMPLETED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(order.status)
                              ).length === 0 ? (
                                <div className="text-center py-4">
                                  <p>No completed orders found.</p>
                                </div>
                              ) : (
                                <div className="table-responsive">
                                  <table className="data-table">
                                    <thead>
                                      <tr>
                                        <th>Order Number</th>
                                        <th>Date</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>
                                          <div className="action-cell">
                                            Actions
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
                                                <div className="action-cell">
                                                  <button
                                                    onClick={() => handleReorder(order.id)}
                                                    className="btn-outline-primary p-2"
                                                  >
                                                    Reorder
                                                  </button>
                                                  <button
                                                    onClick={() => handleReview(order.id)}
                                                    className="btn-outline-primary p-2"
                                                  >
                                                    Review
                                                  </button>
                                                </div>
                                              </td>
                                            </tr>
                                            {selectedOrderId === order.id && showReviewItemTable && (
                                              <tr>
                                                <td colSpan={5}>
                                                  <div className="table-responsive">
                                                    <table className="data-table">
                                                      <thead>
                                                        <tr>
                                                          <th>Image</th>
                                                          <th>Item Name</th>
                                                          <th>SKU</th>
                                                          <th>Price</th>
                                                          <th>Action</th>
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
                                                                style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "8px" }}
                                                              />
                                                            </td>
                                                            <td>{item.variant?.name}</td>
                                                            <td>{item.variant?.sku}</td>
                                                            <td>USD {item.price.toFixed(2)}</td>
                                                            <td>
                                                              {itemReviewStatus[item.id] ? (
                                                                <span className="status-badge delivered">
                                                                  Already Reviewed
                                                                </span>
                                                              ) : (
                                                                <button
                                                                  className="btn-outline-primary p-2"
                                                                  onClick={() => handleWriteReview(item)}
                                                                >
                                                                  Write Review
                                                                </button>
                                                              )}
                                                            </td>
                                                          </tr>
                                                        ))}
                                                      </tbody>
                                                    </table>
                                                  </div>
                                                </td>
                                              </tr>
                                            )}
                                          </React.Fragment>
                                        ))}
                                    </tbody>
                                  </table>
                                </div>
                              )
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
              {activeSection === "reviews" && (
                <>
                  <div className="profile-main-header">
                    <h1>My Reviews</h1>
                    <p>View and manage your product reviews</p>
                  </div>
                  <div className="profile-section">
                    {userReviews.length === 0 ? (
                      <div className="text-center py-5">
                        <Star size={64} className="custom-text-primary mb-3" />
                        <h4>No Reviews Yet</h4>
                        <p className="custom-text-primary">You haven't submitted any reviews yet.</p>
                      </div>
                    ) : (
                      <>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <div>
                            <h4>Your Reviews</h4>
                            <p className="custom-text-primary">Submitted Reviews: {userReviews.length}</p>
                          </div>
                          <button className="toggle-btn" onClick={toggleReviewTable}>
                            <i className={`fa-solid ${showReviewTable ? "fa-angle-up" : "fa-angle-down"}`}></i>
                          </button>
                        </div>
                        {showReviewTable && (
                          <ReviewHistory userId={userId} />
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
              {activeSection === "wishlist" && (
                <>
                  <div className="profile-main-header">
                    <h1>My Wishlist</h1>
                    <p>Manage your saved products and favorites</p>
                  </div>
                  <div className="profile-section">
                    {wishlistLoading ? (
                      <Loader />
                    ) : wishlistError ? (
                      <div className="alert alert-danger" role="alert">
                        Error loading wishlist: {wishlistError}
                      </div>
                    ) : wishlistItems.length === 0 ? (
                      <div className="text-center py-5">
                        <Heart size={64} className="custom-text-primary mb-3" />
                        <h4>Your wishlist is empty</h4>
                        <p className="custom-text-primary mb-4">
                          Browse our products and add items to your wishlist
                        </p>
                        <Link to="/shop" className="btn-outline-primary btn" style={{ textDecoration: "none" }}>
                          Continue Shopping
                        </Link>
                      </div>
                    ) : (
                      <div className="row py-3">
                        <div className="col-12">
                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <h4>Saved Items ({wishlistItems.length})</h4>
                          </div>
                          <div className="table-responsive">
                            <table className="data-table">
                              <thead>
                                <tr>
                                  <th scope="col">Image</th>
                                  <th scope="col">Name</th>
                                  <th scope="col">SKU</th>
                                  <th scope="col">Price</th>
                                  <th scope="col">Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {wishlistItems.map((item: WishlistItem) => (
                                  <tr key={item.id || item.variantId}>
                                    <td>
                                      <div className="d-flex align-items-center gap-3 py-2">
                                        <img
                                          src={getWishlistProductImage(item)}
                                          alt={getWishlistProductName(item)}
                                          className="img-fluid"
                                          style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "8px" }}
                                        />
                                      </div>
                                    </td>
                                    <td className="align-middle">
                                      <div>
                                        <h6 className="mb-1">{getWishlistProductName(item)}</h6>
                                        <p className="card-text custom-text-primary small mb-0">
                                          {(item.variant?.detailDescription && item.variant.detailDescription.length > 30)
                                            ? item.variant.detailDescription.slice(0, 30) + "..."
                                            : item.variant?.detailDescription || "-"}
                                        </p>
                                      </div>
                                    </td>
                                    <td className="align-middle">
                                      {item.variant?.sku || item.variantSku}
                                    </td>
                                    <td className="align-middle">
                                      <span className="fw-bold fs-6">
                                        USD ${getWishlistProductPrice(item)}
                                      </span>
                                      {getWishlistOriginalPrice(item) > getWishlistProductPrice(item) && (
                                        <span className="custom-text-primary text-decoration-line-through ms-2 small">
                                          USD ${getWishlistOriginalPrice(item)}
                                        </span>
                                      )}
                                    </td>
                                    <td className="align-middle">
                                      <div className="d-flex gap-2">
                                        <button
                                          className="btn-primary"
                                          onClick={() => handleAddToCartFromWishlist(item)}
                                        >
                                          <i className="bi bi-cart-plus me-1"></i>
                                          Add to Cart
                                        </button>
                                        <Link
                                          to={`/shop-detail/${item.variant?.product?.id || item.variantId}`}
                                          className="btn btn-outline-secondary btn-sm"
                                          title="View Details"
                                        >
                                          <i className="bi bi-eye"></i>
                                        </Link>
                                        <button
                                          className="btn btn-outline-danger btn-sm"
                                          onClick={() => handleRemoveFromWishlist(item)}
                                          title="Remove from Wishlist"
                                        >
                                          <i className="bi bi-trash"></i>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
              {activeSection === "returns" && (
                <>
                  <div className="profile-main-header">
                    <h1>My Returns & Refunds</h1>
                    <p>Track and manage your return requests</p>
                  </div>
                  <div className="profile-section">
                    {returnsLoading ? (
                      <Loader />
                    ) : returnError ? (
                      <div className="alert alert-danger" role="alert">
                        Error loading returns: {returnError}
                      </div>
                    ) : userReturns.length === 0 ? (
                      <div className="text-center py-5">
                        <Package size={64} className="custom-text-primary mb-3" />
                        <h4>No returns found</h4>
                        <p className="custom-text-primary mb-4">
                          You haven't made any return requests yet
                        </p>
                        <Link to="/return" className="btn-outline-primary btn" style={{ textDecoration: "none" }}>
                          Create Return Request
                        </Link>
                      </div>
                    ) : (
                      <div className="row py-3">
                        <div className="col-12">
                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <h4>Return Requests ({userReturns.length})</h4>
                            <Link to="/return" className="btn-outline-primary btn" style={{ textDecoration: "none" }}>
                              New Return Request
                            </Link>
                          </div>
                          <div className="table-responsive">
                            <table className="data-table">
                              <thead>
                                <tr>
                                  <th scope="col">Return ID</th>
                                  <th scope="col">Order ID</th>
                                  <th scope="col">Items</th>
                                  <th scope="col">Reason</th>
                                  <th scope="col">Status</th>
                                  <th scope="col">Refund Status</th>
                                  <th scope="col">Request Date</th>
                                  <th scope="col">Amount</th>
                                </tr>
                              </thead>
                              <tbody>
                                {userReturns.map((returnItem: any) => (
                                  <tr key={returnItem.id}>
                                    <td className="align-middle">
                                      <span className="fw-bold text-primary">
                                        #{returnItem.id}
                                      </span>
                                    </td>
                                    <td className="align-middle">
                                      <span className="fw-bold">
                                        #{returnItem.orderId}
                                      </span>
                                    </td>
                                    <td className="align-middle">
                                      <div>
                                        <div className="fw-bold">{returnItem.items?.length || 0} item(s)</div>
                                        {returnItem.items && returnItem.items.length > 0 && (
                                          <small className="custom-text-primary">
                                            {returnItem.items[0].productName}
                                            {returnItem.items.length > 1 && ` +${returnItem.items.length - 1} more`}
                                          </small>
                                        )}
                                      </div>
                                    </td>
                                    <td className="align-middle">
                                      <span className="badge bg-secondary">
                                        {returnItem.reason || 'N/A'}
                                      </span>
                                    </td>
                                    <td className="align-middle">
                                      <span className={`badge ${returnItem.status === 'approved' ? 'bg-success' :
                                          returnItem.status === 'rejected' ? 'bg-danger' :
                                            returnItem.status === 'processing' ? 'bg-warning' :
                                              'bg-secondary'
                                        }`}>
                                        {returnItem.status || 'Pending'}
                                      </span>
                                    </td>
                                    <td className="align-middle">
                                      {returnItem.refunds && returnItem.refunds.length > 0 ? (
                                        <span className={`badge ${returnItem.refunds.some((r: any) => r.status === 'COMPLETED') ? 'bg-success' :
                                            returnItem.refunds.some((r: any) => r.status === 'PROCESSING') ? 'bg-warning' :
                                              returnItem.refunds.some((r: any) => r.status === 'FAILED') ? 'bg-danger' :
                                                'bg-secondary'
                                          }`}>
                                          {returnItem.refunds.some((r: any) => r.status === 'COMPLETED') ? 'Refunded' :
                                            returnItem.refunds.some((r: any) => r.status === 'PROCESSING') ? 'Processing' :
                                              returnItem.refunds.some((r: any) => r.status === 'FAILED') ? 'Failed' :
                                                'Pending'}
                                        </span>
                                      ) : (
                                        <span className="badge bg-secondary">
                                          {returnItem.returnType === 'REFUND' ? 'No Refund' : 'N/A'}
                                        </span>
                                      )}
                                    </td>
                                    <td className="align-middle">
                                      {returnItem.createdAt ? new Date(returnItem.createdAt).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="align-middle">
                                      <span className="fw-bold">
                                        USD ${returnItem.totalAmount || '0.00'}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Review Modal - Clean Implementation */}
      {showReviewModal && (
        <div className="success-popup-overlay" onClick={handleCloseReviewModal}>
          <div className="success-popup-modal" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="success-icon-container">
              <div className="review-icon">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="30" cy="30" r="30" fill="var(--color-accent)" fillOpacity="0.1" />
                  <circle cx="30" cy="30" r="20" fill="var(--color-accent)" />
                  <path d="M22 26h16m-16 4h12m-8 4h8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <h2 className="success-title">Write a Review</h2>
            <p className="success-subtitle">Share your experience with this product</p>

            {/* Content */}
            <div className="modal-content-custom">
              {selectedItem && (
                <form onSubmit={(e) => { e.preventDefault(); submitReview(); }}>
                  <div className="text-center mb-4">
                    <img
                      // @ts-ignore
                      src={selectedItem.image || "/placeholder.svg"}
                      // @ts-ignore
                      alt={selectedItem.name}
                      className="img-fluid mb-3"
                      style={{ maxHeight: "150px", borderRadius: "12px" }}
                    />
                    {/*@ts-ignore */}
                    <h5>{selectedItem?.name}</h5>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Your Rating <span className="text-danger">*</span>
                    </label>
                    <div className="rating-input">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <i
                          key={val}
                          className={`bi ${val <= reviewRating ? "bi-star-fill" : "bi-star"
                            } rating-star`}
                          onClick={() => setReviewRating(val)}
                          style={{
                            color: val <= reviewRating ? 'var(--color-accent)' : '#ddd',
                            cursor: 'pointer',
                            fontSize: '1.5rem',
                            marginRight: '5px'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">
                      Your Review <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className="form-control"
                      rows={4}
                      placeholder="Share your experience with this product..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      required
                    />
                  </div>

                  <div className="d-flex gap-3 justify-content-end">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowReviewModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="continue-shopping-btn"
                      disabled={isSubmittingReview || reviewRating === 0 || !reviewComment.trim()}
                    >
                      {isSubmittingReview ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send me-2"></i>
                          Submit Review
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Close Button */}
            <button
              type="button"
              className="btn-close position-absolute top-0 end-0 m-3"
              onClick={handleCloseReviewModal}
              aria-label="Close"
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.5rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
