'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import { getReports, deletePost, deleteComment } from '@/lib/storage';
import { Report } from '@/types';
import BottomNav from '@/components/BottomNav';
import { Trash2, Eye, Shield } from 'lucide-react';
import Link from 'next/link';

export default function ModeratorPage() {
  const { user } = useUser();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setLoading(true);
    const allReports = await getReports();
    setReports(allReports);
    setLoading(false);
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    await deletePost(postId);
    await loadReports();
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    await deleteComment(commentId);
    await loadReports();
  };

  // Check if user is moderator (in real app, check database)
  const isModerator = user && (user as any).isModerator;

  if (!isModerator) {
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="text-center">
          <Shield size={64} className="mx-auto mb-4 text-gray-400" />
          <p className="text-gray-400 text-lg mb-2">Moderator Access Required</p>
          <p className="text-gray-500 text-sm">You need moderator privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
            Moderator Dashboard
          </h1>
          <p className="text-gray-400">Manage reports and content</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg mb-2">No reports</p>
            <p className="text-gray-500 text-sm">All clear! 🎉</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-dark-card rounded-xl p-6 border border-gray-800"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 rounded text-xs bg-red-500/20 text-red-400 border border-red-500/30">
                        {report.postId ? 'Post' : 'Comment'}
                      </span>
                      <span className="text-sm text-gray-400">
                        Reason: {report.reason}
                      </span>
                    </div>
                    <p className="text-sm text-gray-300 mb-2">
                      Reported by user: {report.userId.slice(0, 8)}...
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(report.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {report.postId && (
                      <>
                        <Link
                          href={`/post/${report.postId}`}
                          className="p-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          onClick={() => handleDeletePost(report.postId!)}
                          className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                    {report.commentId && (
                      <button
                        onClick={() => handleDeleteComment(report.commentId!)}
                        className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}


