'use client';

import { useState, useEffect } from 'react';
import { X, Share2, Loader2, Trash2 } from 'lucide-react';
import { todoService } from '@/lib/api';
import toast from 'react-hot-toast';

interface Todo {
  id: number;
  title: string;
}

interface ShareModalProps {
  todo: Todo;
  onClose: () => void;
  onShared: () => void;
}

interface SharedUser {
  id: number;
  username: string;
  email: string;
  permission: 'view' | 'edit';
  shared_at: string;
}

export default function ShareModal({ todo, onClose, onShared }: ShareModalProps) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'view' | 'edit'>('view');
  const [loading, setLoading] = useState(false);
  const [sharedUsers, setSharedUsers] = useState<SharedUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    loadSharedUsers();
  }, []);

  const loadSharedUsers = async () => {
    try {
      const users = await todoService.getShared(todo.id);
      setSharedUsers(users);
    } catch (error) {
      console.error('Error loading shared users:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await todoService.share(todo.id, email, permission);
      toast.success('Tâche partagée avec succès!');
      setEmail('');
      loadSharedUsers();
      onShared();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors du partage');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveShare = async (userId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir retirer l\'accès à cet utilisateur ?')) return;

    try {
      await todoService.removeShare(todo.id, userId);
      toast.success('Accès retiré avec succès!');
      loadSharedUsers();
      onShared();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-slide-up">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Share2 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Partager</h3>
                <p className="text-sm text-gray-600">{todo.title}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Share Form */}
          <form onSubmit={handleShare} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email de l'utilisateur
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                placeholder="utilisateur@exemple.com"
              />
            </div>

            <div>
              <label htmlFor="permission" className="block text-sm font-medium text-gray-700 mb-2">
                Permission
              </label>
              <select
                id="permission"
                value={permission}
                onChange={(e) => setPermission(e.target.value as 'view' | 'edit')}
                className="input"
              >
                <option value="view">Lecture seule</option>
                <option value="edit">Lecture et édition</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {permission === 'view' 
                  ? 'L\'utilisateur pourra seulement voir cette tâche' 
                  : 'L\'utilisateur pourra voir et modifier cette tâche'}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Partage en cours...
                </>
              ) : (
                <>
                  <Share2 className="w-5 h-5" />
                  Partager
                </>
              )}
            </button>
          </form>

          {/* Shared Users List */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">
              Personnes ayant accès ({sharedUsers.length})
            </h4>

            {loadingUsers ? (
              <div className="text-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-primary-600 mx-auto" />
              </div>
            ) : sharedUsers.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">
                Cette tâche n'est partagée avec personne
              </div>
            ) : (
              <div className="space-y-2">
                {sharedUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{user.username}</div>
                      <div className="text-sm text-gray-600">{user.email}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${
                        user.permission === 'edit' ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-800'
                      }`}>
                        {user.permission === 'edit' ? 'Édition' : 'Lecture'}
                      </span>
                      <button
                        onClick={() => handleRemoveShare(user.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Retirer l'accès"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
