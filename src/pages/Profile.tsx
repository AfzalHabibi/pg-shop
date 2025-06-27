import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { fetchOrdersByUserId } from "../redux/slices/orderSlice"; // Ensure createReview is defined in orderSlice
import { createReview } from "../redux/slices/reviewSlice"
import { RootState } from "../redux/store";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/ui/Loader";
import { useForm } from "react-hook-form";
import api from "../api/axiosInstance";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { Star } from "lucide-react"; // Assuming you're using lucide-react for the Star icon
import * as bootstrap from "bootstrap"; // Import bootstrap for modal control
import { addToCart, clearCart } from "../redux/slices/cartSlice";
import ReviewHistory from "../components/ReviewHistory";
import { fetchReviews } from "../redux/slices/reviewSlice"
interface ProfileFormInputs {
  first_name: string;
  last_name: string;
  email: string;
  address: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  dob: string;
}

interface OrderItem {
  id: number;
  drone_id?: number;
  part_id?: number;
  drone?: { name: string; main_image: string; description?: string };
  part?: { name: string; main_image: string; description?: string };
  price: number;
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
  const { userInformation } = useAuth();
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

  const toggleOrderTable = () => setShowOrderTable((prev) => !prev);
  const toggleReviewTable = () => setShowReviewTable((prev) => !prev);
  const toggleReviewItemTable = () => setShowReviewItemTable((prev) => !prev);

  const user = userInformation() as any;
  const userId = user?.id;
  const userReviews = reviews.filter((review: any) => review.user_id === userId)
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
    formState: { errors },
  } = useForm<ProfileFormInputs>({
    defaultValues: {
      first_name: user?.first_name || "",
      last_name: user?.last_name || "",
      email: user?.email?.toLowerCase() || "",
      address: user?.address?.toLowerCase() || "",
      phone: user?.phone || "",
      city: user?.city || "",
      state: user?.state || "",
      country: user?.country || "",
      dob: formatDateToYYYYMMDD(user?.dob),
    },
  });

  const onSubmit = async (data: ProfileFormInputs) => {
    try {
      const formattedData = {
        ...data,
        dob: data.dob ? formatDateToDDMMYYYY(data.dob) : null,
      };
      const response = await api.put("auth/update_profile", formattedData);
      if (response.status === 200) {
        toast.success("Profile Updated!");
      }
    } catch (error: any) {
      toast.error(error.response?.data.msg || "Something Went Wrong.");
    }
  };

  const handleReview = (orderId: number) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || !order.order_items || order.order_items.length === 0) {
      toast.error("No items found in this order.");
      return;
    }

    // If the same order is clicked, toggle the table visibility
    if (selectedOrderId === orderId) {
      toggleReviewItemTable();
    } else {
      // For a different order, set the items and show the table
      setSelectedOrderItems(order.order_items);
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
        order.order_items.map((item) => {
          // @ts-ignore
          if (item?.drone_id) {
            dispatch(
              addToCart({
                // @ts-ignore
                id: item?.drone_id,
                // @ts-ignore
                name: item.drone?.name,
                // @ts-ignore
                discount: item.drone?.discount,
                // @ts-ignore
                price: item.price,
                type: "drone",
                // @ts-ignore
                quantity: item.quantity,
                // @ts-ignore
                image: item.drone?.main_image || "/images/ProductsDescription/image15.png",
              })
            );
            // @ts-ignore
          } else if (item?.part_id) {
            dispatch(
              addToCart({
                // @ts-ignore
                id: item?.part_id,
                // @ts-ignore
                name: item.part?.name,
                // @ts-ignore
                discount: item.part?.discount,
                // @ts-ignore
                price: item.price,
                type: "drone",
                // @ts-ignore
                quantity: item.quantity,
                // @ts-ignore
                image: item.part?.main_image || "/images/ProductsDescription/image15.png",
              } as any)
            );
          } else {
            toast.error("Unable to reorder due to non existing item.");
          }
        })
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
          .put(`order/${orderId}`, { status: "Cancelled" })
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
    let itemDetails = {
      name: item?.drone_id ? item.drone?.name : item.part?.name,
      image: item?.drone_id ? item.drone?.main_image : item.part?.main_image,
      description: item?.drone_id ? item.drone?.description : item.part?.description,
      type: item?.drone_id ? "Drone" : "Part",
    };

    // Fetch drone or part details
    if (item?.drone_id) {
      try {
        const response = await api.get(`drone/${item?.drone_id}`);
        if (response.data.success) {
          const droneData = response.data.data;
          itemDetails = {
            ...itemDetails,
            name: droneData.name || itemDetails.name,
            image: droneData.image || itemDetails.image,
            description: droneData.description || itemDetails.description,
          };
        }
      } catch (error) {
        console.error("Error fetching drone details:", error);
      }
    } else if (item?.part_id) {
      try {
        const response = await api.get(`part/${item?.part_id}`);
        if (response.data.success) {
          const partData = response.data.data;
          itemDetails = {
            ...itemDetails,
            name: partData.name || itemDetails.name,
            image: partData.image || itemDetails.image,
            description: partData.description || itemDetails.description,
          };
        }
      } catch (error) {
        console.error("Error fetching part details:", error);
      }
    }

    // Set the selected item with enhanced details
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
      drone_id: selectedItem.drone_id || null,
      part_id: selectedItem.part_id || null,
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
                (review: any) =>
                  (item?.drone_id && review.drone_id === item?.drone_id) ||
                  (item?.part_id && review.part_id === item?.part_id)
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
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSLU5_eUUGBfxfxRd4IquPiEwLbt4E_6RYMw&s"
              alt="Profile"
              className="m-0 profie-img"
            />
            <div className="profile-info w-100">
              <h1 className="text-center">
                {user?.first_name?.toUpperCase() || "GUEST"}{" "}
                {user?.last_name?.toUpperCase() || ""}
              </h1>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  <div className="mb-2 col-md-6">
                    <label htmlFor="first_name">First Name:</label>
                    <input
                      type="text"
                      id="first_name"
                      className="form-control custom-input"
                      {...register("first_name")}
                    />
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="last_name">Last Name:</label>
                    <input
                      type="text"
                      id="last_name"
                      className="form-control custom-input"
                      {...register("last_name")}
                    />
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="email">Email:</label>
                    <input
                      type="email"
                      id="email"
                      className="form-control custom-input"
                      {...register("email")}
                    />
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="address">Address:</label>
                    <input
                      type="text"
                      id="address"
                      className="form-control custom-input"
                      {...register("address")}
                    />
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="phone">Phone:</label>
                    <input
                      type="text"
                      id="phone"
                      className="form-control custom-input"
                      {...register("phone")}
                    />
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="city">City:</label>
                    <input
                      type="text"
                      id="city"
                      className="form-control custom-input"
                      {...register("city")}
                    />
                  </div>
                 
                  <div className="mb-2 col-md-6">
                    <label htmlFor="country">Country:</label>
                     <select className="form-control custom-select" id="state" name="state" {...register("country")}>
                      <option value="" disabled selected>Select Country </option>
                      <option value="Pakistan">Pakistan</option>
                    </select>
                  </div>
                  <div className="mb-2 col-md-6">
                    <label htmlFor="country">State/Province:</label>
                    <select className="form-control custom-select" id="state" name="state" {...register("state")}>
                      <option value="" disabled selected>Select  State/Province </option>
                      <option value="Punjab">Punjab</option>
                      <option value="Sindh">Sindh</option>
                      <option value="KPK">KPK</option>
                      <option value="Balochistan">Balochistan</option>
                    </select>
                  </div>
                  <div className="mb-3 col-12">
                    <label htmlFor="dob">Date of Birth:</label>
                    <input
                      type="date"
                      id="dob"
                      className="form-control custom-input"
                      {...register("dob")}
                    />
                  </div>
                  <div className="mb-3 col-12 text-end">
                    <button type="submit" className="btn btn-primary">
                      Update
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
                      <strong>Completd Orders: </strong>
                      <span>{orders.filter((order) =>
                        ["Delivered", "Refunded", "Cancelled"].includes(order.status)
                      ).length}
                      </span>
                    </div>
                    <div className="col-md-6">
                      <strong>Pending Orders: </strong>
                      <span>
                        {
                          orders.filter((order) =>
                            ["Received", "Processing", "On Delivery"].includes(order.status)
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
                              className={`nav-link tab-link ${activeTab === "pendingOrder" ? "active" : ""}`}
                              onClick={() => setActiveTab("pendingOrder")}
                            >
                              Pending Orders
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              className={`nav-link tab-link ${activeTab === "completedOrder" ? "active" : ""}`}
                              onClick={() => setActiveTab("completedOrder")}
                            >
                              Completed Orders
                            </button>
                          </li>
                        </ul>
                      </div>
                      {activeTab === "pendingOrder" &&
                        (orders.filter((order) =>
                          ["Received", "Processing", "On Delivery"].includes(order.status)
                        ).length === 0 ? (
                          <p className="text-center">You have no orders yet.</p>
                        ) : (
                          <table className="order-table  table-sm table table-borderedless table-striped">
                            <thead className="table-dark">
                              <tr>
                                <th>Tracking Number</th>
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
                                  ["Received", "Processing", "On Delivery"].includes(order.status)
                                )
                                .map((order) => (
                                  <tr key={order.id}>
                                    <td>{order.tracking_number}</td>
                                    <td>{new Date(order.order_date).toLocaleDateString()}</td>
                                    <td>{order.total_amount.toFixed(2)}</td>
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
                                        {(order.status === "Received" ||
                                          order.status === "Processing" ||
                                          order.status === "On Delivery") && (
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
                          ["Delivered", "Refunded", "Cancelled"].includes(order.status)
                        ).length === 0 ? (
                          <p className="text-center">You have no orders Completed yet.</p>
                        ) : (
                          <table className="order-table table-sm table table-borderedless table-striped">
                            <thead className="table-dark">
                              <tr>
                                <th>Tracking Number</th>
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
                                  ["Delivered", "Refunded", "Cancelled"].includes(order.status)
                                )
                                .map((order) => (
                                  <React.Fragment key={order.id}>
                                    <tr>
                                      <td>{order.tracking_number}</td>
                                      <td>{new Date(order.order_date).toLocaleDateString()}</td>
                                      <td>{order.total_amount.toFixed(2)}</td>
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
                                                <th>Type</th>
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
                                                        item?.drone_id
                                                          ? item.drone?.main_image
                                                          : item.part?.main_image
                                                      }
                                                      alt=""
                                                      style={{ width: "50px" }}
                                                    />
                                                  </td>
                                                  <td>{item?.drone_id ? item.drone?.name : item.part?.name}</td>
                                                  <td>{item?.drone_id ? "Drone" : "Part"}</td>
                                                  <td>Rs {item.price.toFixed(2)}</td>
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