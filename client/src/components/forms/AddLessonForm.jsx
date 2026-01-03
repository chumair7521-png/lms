import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Button from '../common/Button';
import './AddLessonForm.scss';

const AddLessonForm = ({ onSubmit, onCancel, loading, initialData = null, lessonCount = 0 }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    content: initialData?.content || '',
    videoUrl: initialData?.videoUrl || '',
    duration: initialData?.duration || 0,
    order: initialData?.order ?? lessonCount + 1,
    resources: initialData?.resources || []
  });

  const [resourceInput, setResourceInput] = useState({ name: '', url: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'duration' || name === 'order' ? parseInt(value) || 0 : value
    }));
  };

  const handleAddResource = () => {
    if (resourceInput.name && resourceInput.url) {
      setFormData((prev) => ({
        ...prev,
        resources: [...prev.resources, { ...resourceInput }]
      }));
      setResourceInput({ name: '', url: '' });
    }
  };

  const handleRemoveResource = (index) => {
    setFormData((prev) => ({
      ...prev,
      resources: prev.resources.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form className="add-lesson-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        {/* Title */}
        <div className="form-group full-width">
          <label htmlFor="title">
            Lesson Title <span className="required">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter lesson title"
            required
          />
        </div>

        {/* Description */}
        <div className="form-group full-width">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter lesson description"
            rows="3"
          />
        </div>

        {/* Content */}
        <div className="form-group full-width">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder="Enter lesson content (markdown supported)"
            rows="6"
          />
        </div>

        {/* Video URL */}
        <div className="form-group full-width">
          <label htmlFor="videoUrl">Video URL</label>
          <input
            type="url"
            id="videoUrl"
            name="videoUrl"
            value={formData.videoUrl}
            onChange={handleChange}
            placeholder="https://youtube.com/watch?v=..."
          />
        </div>

        {/* Duration */}
        <div className="form-group">
          <label htmlFor="duration">Duration (minutes)</label>
          <input
            type="number"
            id="duration"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            placeholder="30"
            min="0"
          />
        </div>

        {/* Order */}
        <div className="form-group">
          <label htmlFor="order">Lesson Order</label>
          <input
            type="number"
            id="order"
            name="order"
            value={formData.order}
            onChange={handleChange}
            placeholder="1"
            min="1"
          />
        </div>

        {/* Resources Section */}
        <div className="form-group full-width">
          <label>Resources</label>
          <div className="resources-section">
            {/* Existing Resources */}
            {formData.resources.length > 0 && (
              <div className="resources-list">
                {formData.resources.map((resource, index) => (
                  <div key={index} className="resource-item">
                    <div className="resource-info">
                      <span className="resource-name">{resource.name}</span>
                      <span className="resource-url">{resource.url}</span>
                    </div>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => handleRemoveResource(index)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Resource */}
            <div className="add-resource">
              <input
                type="text"
                placeholder="Resource name"
                value={resourceInput.name}
                onChange={(e) => setResourceInput({ ...resourceInput, name: e.target.value })}
              />
              <input
                type="url"
                placeholder="Resource URL"
                value={resourceInput.url}
                onChange={(e) => setResourceInput({ ...resourceInput, url: e.target.value })}
              />
              <button
                type="button"
                className="add-resource-btn"
                onClick={handleAddResource}
                disabled={!resourceInput.name || !resourceInput.url}
              >
                <Plus size={16} />
                Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="form-actions">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update Lesson' : 'Create Lesson'}
        </Button>
      </div>
    </form>
  );
};

export default AddLessonForm;
