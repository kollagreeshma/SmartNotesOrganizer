import axios from "axios";

const API_URL = "http://localhost:8080/api";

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
