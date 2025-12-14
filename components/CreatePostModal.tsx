'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image, Link as LinkIcon, Type } from 'lucide-react';
import { Post, PostType, BoardType } from '@/types';
import { savePost } from '@/lib/storage';
import { useUser } from '@/contexts/UserContext';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  board?: BoardType;
  onPostCreated?: () => void;
}

export default function CreatePostModal({
  isOpen,
  onClose,
  board,
  onPostCreated,
}: CreatePostModalProps) {
  const [postType, setPostType] = useState<PostType>('text');
  const [selectedBoard, setSelectedBoard] = useState<BoardType>(board || 'academics');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [flair, setFlair] = useState('');
  const [tags, setTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user: currentUser } = useUser();

  const boards: BoardType[] = ['academics', 'confessions', 'placements', 'rants', 'memes', 'events'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (!currentUser) {
      alert('Please log in to create a post');
      return;
    }

    setIsSubmitting(true);

    const newPost: Post = {
      id: `post_${Date.now()}`,
      board: selectedBoard,
      type: postType,
      title: title.trim(),
      content: content.trim(),
      author: currentUser.username,
      authorId: currentUser.id,
      upvotes: 0,
      downvotes: 0,
      score: 0,
      flair: flair.trim() || undefined,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      imageUrl: postType === 'image' ? imageUrl.trim() : undefined,
      linkUrl: postType === 'link' ? linkUrl.trim() : undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      commentCount: 0,
      reports: 0,
      isCollapsed: false,
      isHot: false,
      boostUntil: (tags.toLowerCase().includes('exam') || tags.toLowerCase().includes('placement'))
        ? Date.now() + 86400000 * 2 // 2 days boost
        : undefined,
    };

    savePost(newPost);
    
    // Reset form
    setTitle('');
    setContent('');
    setImageUrl('');
    setLinkUrl('');
    setFlair('');
    setTags('');
    setPostType('text');
    
    setIsSubmitting(false);
    onPostCreated?.();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-full max-w-2xl bg-dark-card border-t-2 border-cyan-500 rounded-t-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 bg-dark-card border-b border-gray-800 p-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Create Post</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Board Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Board
              </label>
              <div className="grid grid-cols-3 gap-2">
                {boards.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSelectedBoard(b)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      selectedBoard === b
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white scale-105'
                        : 'bg-dark-hover text-gray-400 hover:text-white'
                    }`}
                  >
                    {b.charAt(0).toUpperCase() + b.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Post Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Post Type
              </label>
              <div className="flex gap-2">
                {(['text', 'image', 'link'] as PostType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setPostType(type)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      postType === type
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500'
                        : 'bg-dark-hover text-gray-400 hover:text-white'
                    }`}
                  >
                    {type === 'text' && <Type size={16} />}
                    {type === 'image' && <Image size={16} />}
                    {type === 'link' && <LinkIcon size={16} />}
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter post title..."
                className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            {/* Content / Image / Link */}
            {postType === 'text' && (
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What's on your mind?"
                  rows={6}
                  className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>
            )}

            {postType === 'image' && (
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            {postType === 'link' && (
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Link URL
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            {/* Flair */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Flair (optional)
              </label>
              <input
                type="text"
                value={flair}
                onChange={(e) => setFlair(e.target.value)}
                placeholder="e.g., Study Group, Rant, Meme"
                className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Tags (comma-separated, optional)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., CS301, Exam, Placement"
                className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={isSubmitting || !title.trim()}
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Posting...' : 'Create Post'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 bg-gray-700 text-white font-semibold py-3 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

