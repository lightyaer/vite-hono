import { z } from 'zod'

export const todoSchema = z.object({
  id: z.string(),
  text: z.string(),
  completed: z.boolean(),
  createdAt: z.string(),
})

export const createTodoSchema = z.object({
  text: z.string().min(1, 'Todo text is required'),
})

export const updateTodoSchema = z.object({
  id: z.string(),
  text: z.string().optional(),
  completed: z.boolean().optional(),
})

export const deleteTodoSchema = z.object({
  id: z.string(),
})

export const toggleTodoSchema = z.object({
  id: z.string(),
})

