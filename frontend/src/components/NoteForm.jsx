import { DEFAULT_FOLDERS } from "../constants";
function NoteForm({
  title,
  setTitle,
  description,
  setDescription,
  folder,
  setFolder,
  category,
  setCategory,
  tags,
  setTags,
  reminderDate,
  setReminderDate,
  reminderTime,
  setReminderTime,
  editId,
  onSave,
  onUpdate,
  onClose,
}) {
  const isEditing = editId !== null;

  return (
    <div className="note-form">
      <div className="note-form-header">
        <div>
          <h2>{isEditing ? "Edit Note" : "Create New Note"}</h2>
          <p>
            {isEditing
              ? "Make changes to your existing note."
              : "Capture your thoughts and ideas."}
          </p>
        </div>

        <button className="close-form-button" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="note-form-fields">
        <label>Note Title</label>
        <input
          type="text"
          placeholder="Enter note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label>Note Description</label>
        <textarea
          placeholder="Write your thoughts here..."
          rows="6"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label>Select Folder</label>
        <select value={folder} onChange={(e) => setFolder(e.target.value)}>
          {DEFAULT_FOLDERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label>Category</label>
        <input
          type="text"
          placeholder="Enter category..."
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <label>Tags</label>
        <input
          type="text"
          placeholder="Enter tags separated by commas..."
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        <div className="reminder-form-group">
          <label>Reminder Date</label>
          <input
            type="date"
            value={reminderDate}
            onChange={(e) => setReminderDate(e.target.value)}
          />

          <label>Reminder Time</label>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
          />
        </div>
      </div>

      <div className="note-form-actions">
        <button
          className="save-note-button"
          onClick={isEditing ? onUpdate : onSave}
        >
          {isEditing ? "Update Note" : "Save Note"}
        </button>

        <button className="cancel-note-button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default NoteForm;
