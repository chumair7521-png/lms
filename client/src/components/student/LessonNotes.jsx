import { useState, useEffect, useRef } from 'react';
import { FileText, Save, Check } from 'lucide-react';
import Button from '../common/Button';
import './LessonNotes.scss';

const LessonNotes = ({
  progressId,
  initialNotes = '',
  onSave,
  disabled = false
}) => {
  const [notes, setNotes] = useState(initialNotes);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    setNotes(initialNotes);
    setHasChanges(false);
  }, [initialNotes, progressId]);

  useEffect(() => {
    // Cleanup timeout on unmount
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const newNotes = e.target.value;
    setNotes(newNotes);
    setHasChanges(newNotes !== initialNotes);

    // Auto-save after 2 seconds of inactivity
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    if (newNotes !== initialNotes && onSave && progressId) {
      saveTimeoutRef.current = setTimeout(() => {
        handleSave(newNotes);
      }, 2000);
    }
  };

  const handleSave = async (notesToSave = notes) => {
    if (!onSave || !progressId || isSaving) return;

    setIsSaving(true);
    try {
      await onSave(progressId, notesToSave);
      setLastSaved(new Date());
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving notes:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleBlur = () => {
    if (hasChanges && onSave && progressId) {
      // Clear any pending auto-save
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      handleSave();
    }
  };

  const formatLastSaved = () => {
    if (!lastSaved) return '';
    const now = new Date();
    const diff = Math.floor((now - lastSaved) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="lesson-notes">
      <div className="lesson-notes__header">
        <div className="header-left">
          <FileText size={18} />
          <h3>My Notes</h3>
        </div>
        <div className="header-right">
          {lastSaved && (
            <span className="saved-status">
              <Check size={14} />
              Saved {formatLastSaved()}
            </span>
          )}
          {hasChanges && !isSaving && (
            <span className="unsaved-status">Unsaved changes</span>
          )}
        </div>
      </div>

      <div className="lesson-notes__content">
        <textarea
          value={notes}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Take notes while watching the lesson..."
          disabled={disabled || !progressId}
          rows={6}
        />
        <div className="lesson-notes__footer">
          <span className="char-count">{notes.length} characters</span>
          <Button
            variant="outline"
            size="small"
            onClick={() => handleSave()}
            disabled={disabled || !hasChanges || isSaving || !progressId}
          >
            <Save size={14} />
            {isSaving ? 'Saving...' : 'Save Notes'}
          </Button>
        </div>
      </div>

      {!progressId && (
        <div className="lesson-notes__overlay">
          <p>Mark this lesson as started to enable notes</p>
        </div>
      )}
    </div>
  );
};

export default LessonNotes;
