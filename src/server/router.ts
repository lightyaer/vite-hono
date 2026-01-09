import { os, ORPCError } from "@orpc/server";
import { z } from "zod";
import {
  createTodoSchema,
  deleteTodoSchema,
  todoSchema,
  toggleTodoSchema,
  updateTodoSchema,
} from "../shared/contract";

// In-memory store for todos
const todos: z.infer<typeof todoSchema>[] = [
  {
    id: "1",
    text: "Learn oRPC",
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    text: "Build a todo app",
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

// Base procedure
const pub = os;

export const router = pub.router({
  todo: pub.router({
    list: pub.output(z.array(todoSchema)).handler(async () => {
      console.log("list");
      return todos;
    }),

    create: pub
      .input(createTodoSchema)
      .output(todoSchema)
      .handler(async ({ input }) => {
        const newTodo = {
          id: crypto.randomUUID(),
          text: input.text,
          completed: false,
          createdAt: new Date().toISOString(),
        };
        todos.push(newTodo);
        return newTodo;
      }),

    update: pub
      .input(updateTodoSchema)
      .output(todoSchema)
      .handler(async ({ input }) => {
        const todo = todos.find((t) => t.id === input.id);
        if (!todo) {
          throw new ORPCError("NOT_FOUND");
        }
        if (input.text !== undefined) todo.text = input.text;
        if (input.completed !== undefined) todo.completed = input.completed;
        return todo;
      }),

    toggle: pub
      .input(toggleTodoSchema)
      .output(todoSchema)
      .handler(async ({ input }) => {
        const todo = todos.find((t) => t.id === input.id);
        if (!todo) {
          throw new ORPCError("NOT_FOUND");
        }
        todo.completed = !todo.completed;
        return todo;
      }),

    delete: pub
      .input(deleteTodoSchema)
      .output(z.object({ success: z.boolean() }))
      .handler(async ({ input }) => {
        const index = todos.findIndex((t) => t.id === input.id);
        if (index === -1) {
          throw new ORPCError("NOT_FOUND");
        }
        todos.splice(index, 1);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof router;
