import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { RootState, AppDispatch } from "../redux/store";
import { useAuth } from "../context/AuthContext";
import {
  addToWishlist,
  removeFromWishlistByVariant,
  fetchWishlistCount,
  WishlistItem,
} from "../redux/slices/wishlistSlice";

export const useWishlist = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, userInformation } = useAuth();
  const { items: wishlistItems, loading, count } = useSelector(
    (state: RootState) => state.wishlist
  );

  const user = userInformation() as any;

  // Check if item is in wishlist
  const isInWishlist = (variantId: number): boolean => {
    return wishlistItems.some((item: WishlistItem) => item.variantId === variantId);
  };

  // Add item to wishlist
  const addItemToWishlist = async (variantId: number) => {
    if (!isAuthenticated) {
      toast.error("Please login to add items to wishlist");
      return;
    }

    try {
      await dispatch(addToWishlist(variantId)).unwrap();
      toast.success("Item added to wishlist!");
      
      // Update wishlist count
      if (user?.id) {
        dispatch(fetchWishlistCount(user.id));
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to add item to wishlist");
    }
  };

  // Remove item from wishlist
  const removeItemFromWishlist = async (variantId: number) => {
    if (!isAuthenticated) {
      return;
    }

    try {
      await dispatch(removeFromWishlistByVariant(variantId)).unwrap();
      toast.success("Item removed from wishlist!");
      
      // Update wishlist count
      if (user?.id) {
        dispatch(fetchWishlistCount(user.id));
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to remove item from wishlist");
    }
  };

  // Toggle wishlist status
  const toggleWishlist = async (variantId: number) => {
    if (isInWishlist(variantId)) {
      await removeItemFromWishlist(variantId);
    } else {
      await addItemToWishlist(variantId);
    }
  };

  return {
    wishlistItems,
    wishlistCount: count,
    loading,
    isInWishlist,
    addItemToWishlist,
    removeItemFromWishlist,
    toggleWishlist,
  };
};
