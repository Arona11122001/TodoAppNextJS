'use client';

import { Check, Edit2, Trash2, Share2, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Todo {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  user_role: 'owner' | 'view' | 'edit';
  owner_username: string;
}

interface TodoItemProps {
  todo: Todo;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onShare: () => void;
}

export default function TodoItem({ todo, onToggle, onEdit, onDelete, onShare }: TodoItemProps) {
  const canEdit = todo.user_role === 'owner' || todo.user_role === 'edit';
  const isOwner = todo.user_role === 'owner';

  return (
    <div className={`card hover:shadow-md transition-all duration-200 ${todo.completed ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          disabled={!canEdit}
          className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
            todo.completed
              ? 'bg-green-500 border-green-500'
              : 'border-gray-300 hover:border-primary-500'
          } ${!canEdit ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {todo.completed && <Check className="w-4 h-4 text-white" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className={`text-lg font-semibold ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                {todo.title}
              </h3>
              {todo.description && (
                <p className="text-gray-600 mt-1 text-sm">{todo.description}</p>
              )}

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-3 mt-3">
                {/* Priority Badge */}
                <span className={`badge ${
                  todo.priority === 'high' ? 'badge-high' :
                  todo.priority === 'medium' ? 'badge-medium' :
                  'badge-low'
                }`}>
                  {todo.priority === 'high' ? 'Haute' :
                   todo.priority === 'medium' ? 'Moyenne' :
                   'Basse'}
                </span>

                {/* Due Date */}
                {todo.due_date && (
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(todo.due_date), 'dd MMM yyyy', { locale: fr })}
                  </div>
                )}

                {/* Owner Badge */}
                {!isOwner && (
                  <div className="flex items-center gap-1 text-sm text-purple-600">
                    <User className="w-4 h-4" />
                    Par {todo.owner_username}
                  </div>
                )}

                {/* Role Badge */}
                {!isOwner && (
                  <span className="badge bg-purple-100 text-purple-800">
                    {todo.user_role === 'edit' ? 'Édition' : 'Lecture'}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {isOwner && (
                <button
                  onClick={onShare}
                  className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  title="Partager"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              )}

              {canEdit && (
                <button
                  onClick={onEdit}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Modifier"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
              )}

              {isOwner && (
                <button
                  onClick={onDelete}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Supprimer"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
