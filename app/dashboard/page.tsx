'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { todoService, listService } from '@/lib/api';
import { Plus, CheckCircle2, LogOut, Menu, X, List, Share2, Calendar, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import TodoItem from '@/components/TodoItem';
import TodoForm from '@/components/TodoForm';
import ShareModal from '@/components/ShareModal';

interface Todo {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  user_role: 'owner' | 'view' | 'edit';
  owner_username: string;
  created_at: string;
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [shareModalTodo, setShareModalTodo] = useState<Todo | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'shared'>('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      const data = await todoService.getAll();
      setTodos(data);
    } catch (error: any) {
      toast.error('Erreur lors du chargement des tâches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTodo = async (data: any) => {
    try {
      await todoService.create(data);
      toast.success('Tâche créée!');
      setShowForm(false);
      loadTodos();
    } catch (error) {
      toast.error('Erreur lors de la création');
    }
  };

  const handleUpdateTodo = async (data: any) => {
    if (!editingTodo) return;

    try {
      await todoService.update(editingTodo.id, data);
      toast.success('Tâche modifiée!');
      setEditingTodo(null);
      setShowForm(false);
      loadTodos();
    } catch (error) {
      toast.error('Erreur lors de la modification');
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    try {
      await todoService.update(todo.id, { completed: !todo.completed });
      loadTodos();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleDeleteTodo = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) return;

    try {
      await todoService.delete(id);
      toast.success('Tâche supprimée!');
      loadTodos();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleEditClick = (todo: Todo) => {
    setEditingTodo(todo);
    setShowForm(true);
  };

  const handleShareClick = (todo: Todo) => {
    setShareModalTodo(todo);
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    if (filter === 'shared') return todo.user_role !== 'owner';
    return true;
  });

  const stats = {
    total: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
    shared: todos.filter((t) => t.user_role !== 'owner').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <CheckCircle2 className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-gray-900">TodoApp</h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:block text-sm text-gray-600">
                Bonjour, <span className="font-semibold">{user?.username}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className={`lg:col-span-1 ${sidebarOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="card space-y-6">
              {/* Stats */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Statistiques</h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total</span>
                    <span className="font-semibold text-gray-900">{stats.total}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Actives</span>
                    <span className="font-semibold text-blue-600">{stats.active}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Terminées</span>
                    <span className="font-semibold text-green-600">{stats.completed}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Partagées</span>
                    <span className="font-semibold text-purple-600">{stats.shared}</span>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtres</h2>
                <div className="space-y-2">
                  <button
                    onClick={() => setFilter('all')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      filter === 'all' ? 'bg-primary-100 text-primary-700' : 'hover:bg-gray-100'
                    }`}
                  >
                    Toutes les tâches
                  </button>
                  <button
                    onClick={() => setFilter('active')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      filter === 'active' ? 'bg-primary-100 text-primary-700' : 'hover:bg-gray-100'
                    }`}
                  >
                    Actives
                  </button>
                  <button
                    onClick={() => setFilter('completed')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      filter === 'completed' ? 'bg-primary-100 text-primary-700' : 'hover:bg-gray-100'
                    }`}
                  >
                    Terminées
                  </button>
                  <button
                    onClick={() => setFilter('shared')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      filter === 'shared' ? 'bg-primary-100 text-primary-700' : 'hover:bg-gray-100'
                    }`}
                  >
                    Partagées avec moi
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {filter === 'all' && 'Toutes les tâches'}
                {filter === 'active' && 'Tâches actives'}
                {filter === 'completed' && 'Tâches terminées'}
                {filter === 'shared' && 'Tâches partagées'}
              </h2>
              <button
                onClick={() => {
                  setEditingTodo(null);
                  setShowForm(true);
                }}
                className="btn btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Nouvelle tâche
              </button>
            </div>

            {/* Todo Form */}
            {showForm && (
              <div className="mb-6">
                <TodoForm
                  todo={editingTodo}
                  onSubmit={editingTodo ? handleUpdateTodo : handleCreateTodo}
                  onCancel={() => {
                    setShowForm(false);
                    setEditingTodo(null);
                  }}
                />
              </div>
            )}

            {/* Todos List */}
            <div className="space-y-4">
              {filteredTodos.length === 0 ? (
                <div className="card text-center py-12">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune tâche</h3>
                  <p className="text-gray-600 mb-4">
                    {filter === 'all' ? 'Créez votre première tâche pour commencer!' : 'Aucune tâche ne correspond à ce filtre.'}
                  </p>
                  {filter === 'all' && (
                    <button
                      onClick={() => setShowForm(true)}
                      className="btn btn-primary inline-flex items-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Créer une tâche
                    </button>
                  )}
                </div>
              ) : (
                filteredTodos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={() => handleToggleComplete(todo)}
                    onEdit={() => handleEditClick(todo)}
                    onDelete={() => handleDeleteTodo(todo.id)}
                    onShare={() => handleShareClick(todo)}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {shareModalTodo && (
        <ShareModal
          todo={shareModalTodo}
          onClose={() => setShareModalTodo(null)}
          onShared={loadTodos}
        />
      )}
    </div>
  );
}
