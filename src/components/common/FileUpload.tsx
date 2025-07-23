import React, { useState } from "react";
import api from "../../api/axiosInstance";
import { Image, Loader } from "lucide-react";
import { toast } from "react-toastify";

interface FileUploadProps {
  fieldTitle: string;
  fieldName: string;
  type: string;
  sub_type: string;
  acceptFileType?: string[];
  sub_type_2?: string;
  asset_url: string;
  register: any;
  setValue: any;
  showPreview?: boolean;
  labelWidth?: string | number;
  labelHeight?: string | number;
  labelPadding?: string | number;
  labelText?: string | number;
  imageWidth?: string | number;
  imageHeight?: string | number;
  multiple?: boolean;
  onMultipleImagesUpload?: (urls: string[]) => void;
  existingImages?: string[];
  onImageRemove?: (imageUrl: string, index: number) => Promise<void>;
  productVariantImages?: Array<{ id: number; url: string }>;
  onRefreshData?: () => Promise<void>; // Callback to refresh parent data
}

const FileUpload: React.FC<FileUploadProps> = (props) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedasset_url, setUploadedasset_url] = useState(props.asset_url);
  const [uploadedImages, setUploadedImages] = useState<string[]>(
    Array.isArray(props.existingImages) ? props.existingImages : []
  );
  const fileUploadId = Math.random().toString(36).substring(2, 15);

  // Update uploaded images when existingImages prop changes
  React.useEffect(() => {
    if (
      props.productVariantImages &&
      Array.isArray(props.productVariantImages)
    ) {
      // Use productVariantImages URLs if available
      const imageUrls = props.productVariantImages.map((img) => img.url);
      setUploadedImages(imageUrls);
    } else if (props.existingImages && Array.isArray(props.existingImages)) {
      setUploadedImages(props.existingImages);
    } else {
      setUploadedImages([]);
    }
  }, [props.existingImages, props.productVariantImages]);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);

        const baseUrl = `/media/upload?type=${props.type}&sub_type=${props.sub_type}`;
        const uploadUrl = props.sub_type_2
          ? `${baseUrl}&sub_type_2=${props.sub_type_2}`
          : baseUrl;

        const response = await api.post(uploadUrl, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        const asset_url = response.data.data.url || response.data.data;
        uploadedUrls.push(asset_url);
      }

      if (props.multiple) {
        const currentImages = Array.isArray(uploadedImages)
          ? uploadedImages
          : [];
        const allImages = [...currentImages, ...uploadedUrls];
        setUploadedImages(allImages);
        if (props.onMultipleImagesUpload) {
          props.onMultipleImagesUpload(uploadedUrls);
        }
      } else {
        const singleUrl = uploadedUrls[0];
        if (props.showPreview !== false) {
          setUploadedasset_url(singleUrl);
        }
        props.setValue(props.fieldName, singleUrl);
      }
    } catch (error) {
      console.error("File upload failed:", error);
      toast.error("File upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (index: number) => {
    if (!Array.isArray(uploadedImages)) return;

    const imageToRemove = uploadedImages[index];

    try {
      // Call custom remove handler if provided
      if (props.onImageRemove) {
        await props.onImageRemove(imageToRemove, index);
      } else {
        // Find media ID from productVariantImages
        let mediaId: number | null = null;
        if (
          props.productVariantImages &&
          Array.isArray(props.productVariantImages)
        ) {
          const matchingImage = props.productVariantImages.find(
            (img) => img.url === imageToRemove
          );
          mediaId = matchingImage?.id || null;
        }

        if (mediaId) {
          await removeImageFromBackend(imageToRemove, mediaId);
        } else {
          console.log(
            "No media ID found for image, removing from local state only"
          );
        }
      }

      const newImages = uploadedImages.filter((_, i) => i !== index);
      setUploadedImages(newImages);

      if (props.onMultipleImagesUpload) {
        props.onMultipleImagesUpload(newImages);
      }
      // Also update the parent component with the new array
      if (props.setValue && props.multiple) {
        props.setValue(props.fieldName, newImages);
      }

      // Refresh parent data if callback is provided
      if (props.onRefreshData) {
        await props.onRefreshData();
      }
    } catch (error) {
      console.error("Error removing image:", error);
      toast.error("Failed to remove image");
    }
  };

  const removeImageFromBackend = async (imageUrl: string, mediaId: number) => {
    try {
      console.log(
        "Removing image from backend:",
        imageUrl,
        "Media ID:",
        mediaId
      );

      const response = await api.delete(`/media/delete/${mediaId}`);
      if (response.data.success) {
        toast.success("Image removed successfully!");
        return true;
      } else {
        throw new Error("Failed to delete image from server");
      }
    } catch (error) {
      console.error("Error removing image from backend:", error);
      toast.error("Failed to remove image from server");
      throw error;
    }
  };

  // Default dimensions
  const defaultLabelWidth = "100%";
  const defaultLabelHeight = 300;
  const defaultImageWidth = "100%";
  const defaultImageHeight = "100%";
  const defaultLabelPadding = "20px";
  const defaultLabelText = "Click to Upload or drag and drop";

  return (
    <div>
      <label
        htmlFor={fileUploadId}
        style={{
          display: "flex",
          width: props.labelWidth || defaultLabelWidth,
          height: props.labelHeight || defaultLabelHeight,
          padding: props.labelPadding || defaultLabelPadding,
          border: "1px dashed lightgrey",
          borderRadius: "10px",
          textAlign: "center",
          cursor: "pointer",
          backgroundColor: "transparent",
          color: "#7239ea",
          position: "relative",
        }}
      >
        {uploading && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              borderRadius: "10px",
              zIndex: 1,
            }}
          >
            <Loader className="revolving-loader" size={48} color="#fff" />
          </div>
        )}
        {props.showPreview !== false && uploadedasset_url && !props.multiple ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {(() => {
              if (
                uploadedasset_url?.endsWith(".mp4") ||
                uploadedasset_url?.includes("video")
              ) {
                // Video preview
                return (
                  <video
                    controls
                    src={uploadedasset_url}
                    style={{
                      width: props.imageWidth || defaultImageWidth,
                      height: props.imageHeight || defaultImageHeight,
                      objectFit: "cover",
                      borderRadius: "10px",
                    }}
                  />
                );
              } else if (
                uploadedasset_url?.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i) ||
                uploadedasset_url?.includes("image")
              ) {
                // Image preview
                return (
                  <img
                    src={uploadedasset_url}
                    alt="Uploaded"
                    style={{
                      borderRadius: "10px",
                      width: props.imageWidth || defaultImageWidth,
                      height: props.imageHeight || defaultImageHeight,
                      objectFit: "cover",
                    }}
                  />
                );
              } else if (uploadedasset_url) {
                // Other file types
                return (
                  <a
                    href={uploadedasset_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "#fff",
                      textDecoration: "underline",
                      wordBreak: "break-all",
                    }}
                  >
                    {uploadedasset_url.split("/").pop()}
                  </a>
                );
              }
              return null;
            })()}
          </div>
        ) : null}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Image size={48} />
          <p style={{ margin: 0, color: "#6c757d" }}>
            {props.labelText || defaultLabelText}
          </p>
          {props.multiple && (
            <p
              style={{
                margin: "5px 0 0 0",
                fontSize: "12px",
                color: "#6c757d",
              }}
            >
              You can upload multiple files
            </p>
          )}
        </div>
      </label>

      {/* Display multiple uploaded files */}
      {props.multiple &&
        Array.isArray(uploadedImages) &&
        uploadedImages.length > 0 && (
          <div style={{ marginTop: "15px" }}>
            <div
              style={{ fontSize: "14px", marginBottom: "10px", color: "#fff" }}
            >
              Uploaded Files ({uploadedImages.length}):
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {uploadedImages.map((url, index) => {
                let content;
                if (url?.endsWith(".mp4") || url?.includes("video")) {
                  content = (
                    <video
                      controls
                      src={url}
                      style={{
                        width: "100px",
                        height: "100px",
                        objectFit: "cover",
                        borderRadius: "5px",
                        border: "2px solid #007bff",
                      }}
                    />
                  );
                } else if (
                  url?.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i) ||
                  url?.includes("image")
                ) {
                  content = (
                    <img
                      src={url}
                      alt={`Upload ${index + 1}`}
                      style={{
                        width: "100px",
                        height: "100px",
                        objectFit: "cover",
                        borderRadius: "5px",
                        border: "2px solid #007bff",
                      }}
                    />
                  );
                } else {
                  content = (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "#fff",
                        textDecoration: "underline",
                        wordBreak: "break-all",
                        width: "100px",
                        height: "100px",
                        background: "#222",
                        borderRadius: "5px",
                        border: "2px solid #007bff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        fontSize: "12px",
                        padding: "5px",
                      }}
                    >
                      {url.split("/").pop()}
                    </a>
                  );
                }
                return (
                  <div key={index} style={{ position: "relative" }}>
                    {content}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      style={{
                        position: "absolute",
                        top: "-5px",
                        right: "-5px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "50%",
                        width: "20px",
                        height: "20px",
                        cursor: "pointer",
                        fontSize: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      <input
        id={fileUploadId}
        type="file"
        accept={
          Array.isArray(props.acceptFileType)
            ? props.acceptFileType
                .map((type) =>
                  type === "video"
                    ? "video/*"
                    : type === "image"
                    ? "image/*"
                    : type
                )
                .join(",")
            : props.acceptFileType
        }
        multiple={props.multiple}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
    </div>
  );
};

export default FileUpload;
