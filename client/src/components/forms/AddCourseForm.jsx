import { useState } from 'react';
import { Image, Upload } from 'lucide-react';
import Button from '../common/Button';
import Input from '../common/Input';
import './AddCourseForm.scss';

const AddCourseForm = ({ onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'beginner',
    duration: '',
    thumbnail: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="add-course-form">
      <Input
        label="Course Title"
        type="text"
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="Enter course title"
        required
        fullWidth
      />

      <div className="input-group">
        <label htmlFor="description" className="input-label">
          Description <span className="input-required">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter course description"
          className="input-field"
          rows="4"
          required
        />
      </div>

      <div className="form-row">
        <Input
          label="Category"
          type="text"
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="e.g., Programming, Design"
          fullWidth
        />
        <div className="input-group">
          <label htmlFor="difficulty" className="input-label">
            Difficulty Level <span className="input-required">*</span>
          </label>
          <select
            id="difficulty"
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      <Input
        label="Duration (hours)"
        type="number"
        name="duration"
        value={formData.duration}
        onChange={handleChange}
        placeholder="e.g., 10"
        fullWidth
      />

      <div className="input-group">
        <label className="input-label">
          Course Thumbnail
        </label>
        <div className="image-upload-placeholder">
          <Image size={48} className="placeholder-icon" />
          <p className="placeholder-text">Image upload will be available soon</p>
          <p className="placeholder-subtext">For now, a default placeholder will be used</p>
          <div className="upload-button-placeholder">
            <Upload size={16} />
            <span>Choose Image</span>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={loading}>
          Create Course
        </Button>
      </div>
    </form>
  );
};

export default AddCourseForm;
