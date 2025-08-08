"use client"

import type React from "react"

import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchReviews } from "../redux/slices/reviewSlice"
import { Star } from "lucide-react"
import { toast } from "react-toastify"
import * as bootstrap from "bootstrap"
import { useState } from "react"
import type { RootState } from "../redux/store"
import Swal from "sweetalert2"

interface ReviewHistoryProps {
  userId: number
}

const ReviewHistory: React.FC<ReviewHistoryProps> = ({ userId }) => {
  const dispatch = useDispatch()
  const { reviews, loading } = useSelector((state: RootState) => state.reviews)

  useEffect(() => {
    // @ts-ignore
    dispatch(fetchReviews())
  }, [dispatch])

  
  // Filter reviews by the current user
  const userReviews = reviews.filter((review: any) => review.user_id === userId)

  if (loading) {
    return <div className="loading-container">
              <div className="spinner"></div>
          </div>
  }

  return (
    <div className="review-history mt-4">
      {userReviews.length === 0 ? (
        <p className="text-center">You haven't submitted any reviews yet.</p>
      ) : (
        <div className="row">
          {userReviews.map((review: any) => (
            <div className="col-md-12 mb-2" key={review.id}>
              <div className="" style={{ background: "#272727", color: "#B6B2B2" }}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title">
                      {review.drone_id ? review.drone?.name : review.part?.name}
                    </h5>
                    <div className="d-flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className="w-8 h-8"
                        fill={star <= Number.parseInt(review.rating) ? "#ED602D" : "none"}
                        stroke={star <= Number.parseInt(review.rating) ? "#ED602D" : "#B6B2B2"}
                      />
                    ))}
                    </div>
                  </div>
                  <p className="card-text">{review.comment}</p>
                  <div className="custom-text-primary small mb-3">
                    Submitted on {new Date(review.created_at).toLocaleDateString()}
                  </div>
                 
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ReviewHistory
