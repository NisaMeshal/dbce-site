import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { CloudUpdateArticle } from '../types';

interface ArticleClassifierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onArticlePublished: (article: CloudUpdateArticle) => void;
}

interface ClassificationPreview {
  isDatabaseRelated: boolean;
  products: string[];
  contentType: string;
}

export const ArticleClassifierModal: React.FC<ArticleClassifierModalProps> = ({
  isOpen,
  onClose,
  onArticlePublished,
}) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('https://cloud.google.com/blog/products/databases/');
  const [summary, setSummary] = useState('');
  const [preview, setPreview] = useState<ClassificationPreview | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleRunClassifier = async (publish: boolean) => {
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/classify-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, url, summary, publish }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Failed to classify article.');
        setIsSubmitting(false);
        return;
      }

      setPreview(data.classification);
      if (publish && data.publishedArticle) {
        onArticlePublished(data.publishedArticle);
        onClose();
      }
    } catch {
      setErrorMsg('Network error communicating with classifier service.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title-group">
            <Sparkles size={18} />
            <h3 id="modal-title">Database Article Scanner & Classifier</h3>
          </div>
          <button
            id="btn-close-modal"
            type="button"
            className="icon-link-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-subtitle">
          Test our daily article classifier or publish a new Google Cloud blog post from{' '}
          <strong>Cloud Updates 📢</strong> directly to the site feed.
        </p>

        <div className="form-group">
          <label htmlFor="input-article-title">Article Headline</label>
          <input
            id="input-article-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Accelerating AlloyDB vector search with ScaNN and Gemini"
          />
        </div>

        <div className="form-group">
          <label htmlFor="input-article-url">Official Google Cloud URL (https://cloud.google.com/...)</label>
          <input
            id="input-article-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://cloud.google.com/blog/products/databases/..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="input-article-summary">Short Summary (Optional)</label>
          <textarea
            id="input-article-summary"
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief technical takeaway for Customer Engineers..."
          />
        </div>

        {errorMsg && (
          <div className="modal-alert error">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {preview && (
          <div className={`modal-alert ${preview.isDatabaseRelated ? 'success' : 'warning'}`}>
            <CheckCircle2 size={16} />
            <div>
              <strong>
                {preview.isDatabaseRelated
                  ? 'Classified as Database Article!'
                  : 'Not detected as a Database article.'}
              </strong>
              {preview.isDatabaseRelated && (
                <div>
                  Products: <strong>{preview.products.join(', ')}</strong> • Type:{' '}
                  <strong>{preview.contentType}</strong>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button
            id="btn-test-classify"
            type="button"
            className="btn-secondary"
            disabled={isSubmitting}
            onClick={() => handleRunClassifier(false)}
          >
            Scan & Test Relevance
          </button>
          <button
            id="btn-publish-article"
            type="button"
            className="btn-primary"
            disabled={isSubmitting}
            onClick={() => handleRunClassifier(true)}
          >
            Classify & Publish to Feed
          </button>
        </div>
      </div>
    </div>
  );
};
