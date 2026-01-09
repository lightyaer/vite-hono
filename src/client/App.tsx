import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { client } from './orpc'

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  )
}

function ClipboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

export default function App() {
  const [newTodo, setNewTodo] = useState('')
  const queryClient = useQueryClient()

  // Use direct client call for the query
  const { data: todos, isLoading, error } = useQuery({
    queryKey: ['todos'],
    queryFn: () => client.todo.list(),
  })

  const createMutation = useMutation({
    mutationFn: (text: string) => client.todo.create({ text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      setNewTodo('')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => client.todo.toggle({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => client.todo.delete({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newTodo.trim()) {
      createMutation.mutate(newTodo.trim())
    }
  }

  const completedCount = todos?.filter((t) => t.completed).length ?? 0
  const totalCount = todos?.length ?? 0

  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>todos</h1>
          <p className="subtitle">vite + hono + orpc</p>
        </header>

        <form className="add-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="What needs to be done?"
            disabled={createMutation.isPending}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!newTodo.trim() || createMutation.isPending}
          >
            <PlusIcon />
            Add
          </button>
        </form>

        {isLoading && (
          <div className="loading">
            <div className="spinner" />
          </div>
        )}

        {error && (
          <div className="error">
            Failed to load todos. Please try again.
          </div>
        )}

        {!isLoading && !error && todos?.length === 0 && (
          <div className="empty-state">
            <ClipboardIcon />
            <p>No todos yet. Add one above!</p>
          </div>
        )}

        {!isLoading && !error && todos && todos.length > 0 && (
          <>
            <div className="todo-list">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className={`todo-item ${todo.completed ? 'completed' : ''}`}
                >
                  <button
                    className={`checkbox ${todo.completed ? 'checked' : ''}`}
                    onClick={() => toggleMutation.mutate(todo.id)}
                    disabled={toggleMutation.isPending}
                  >
                    <CheckIcon />
                  </button>
                  <span className="todo-text">{todo.text}</span>
                  <div className="todo-actions">
                    <button
                      className="btn btn-icon danger"
                      onClick={() => deleteMutation.mutate(todo.id)}
                      disabled={deleteMutation.isPending}
                      title="Delete todo"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="stats">
              <div className="stat">
                <div className="stat-value">{totalCount}</div>
                <div className="stat-label">Total</div>
              </div>
              <div className="stat">
                <div className="stat-value">{completedCount}</div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="stat">
                <div className="stat-value">{totalCount - completedCount}</div>
                <div className="stat-label">Remaining</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
