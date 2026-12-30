import axios from "axios";
import API_BASE_URL from "./api";

const API_URL = API_BASE_URL;

// Upload an attachment
export const uploadAttachment = (noteId, userId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  return axios.post(
    `${API_URL}/notes/${noteId}/attachments?userId=${userId}`,
    formData,
  );
};

// Get attachments for a note
export const getAttachments = (noteId, userId) => {
  return axios.get(`${API_URL}/notes/${noteId}/attachments?userId=${userId}`);
};

// Download an attachment
export const downloadAttachment = (attachmentId, userId) => {
  return axios.get(
    `${API_URL}/attachments/${attachmentId}/download?userId=${userId}`,
    { responseType: "blob" },
  );
};

// Delete an attachment
export const deleteAttachment = (attachmentId, userId) => {
  return axios.delete(
    `${API_URL}/attachments/${attachmentId}?userId=${userId}`,
  );
};
