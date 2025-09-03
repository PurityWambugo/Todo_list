import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"; //fetchBaseQuery is a recommended way to define the base query logic for an API slice in RTKQ

// TypeScript definition for a Todo item
export type Todo = { id: number; title: string; completed: boolean; userId?: number };

export const todosApi = createApi({
  reducerPath: "todosApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://jsonplaceholder.typicode.com/" }),
  tagTypes: ["Todos"],// used for cache invalidation and refetching
  //builder to define the various endpoints (operations) you can perform on the API
  endpoints: (builder) => ({
    // READ
    getTodos: builder.query<Todo[], void>({
      query: () => "todos?_limit=10",
      providesTags: ["Todos"],
    }),

    // ADD
    addTodo: builder.mutation<Todo, { title: string } & Partial<Todo>>({
      query: (body) => ({
        url: "todos",
        method: "POST",
        body: { title: body.title, completed: false, userId: 1 },
      }),
      //optimistic update
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        const tempId = Date.now();
        const patch = dispatch(
          todosApi.util.updateQueryData("getTodos", undefined, (draft) => {
            draft.unshift({ id: tempId, title: arg.title, completed: false });
          })
        );
        try {
          const { data } = await queryFulfilled;
          // replacing temp with server item
          dispatch(
            todosApi.util.updateQueryData("getTodos", undefined, (draft) => {
              const i = draft.findIndex((t) => t.id === tempId);
              if (i !== -1) draft[i] = data as Todo;
            })
          );
        } catch {
          patch.undo();
        }
      },
      //invalidatesTags: ["Todos"],
    }),

    // UPDATE 
    updateTodo: builder.mutation<Todo, { id: number } & Partial<Todo>>({
      query: ({ id, ...patch }) => ({
        url: `todos/${id}`,
        method: "PATCH",
        body: patch,
      }),
      // optimistic update
      async onQueryStarted({ id, ...patch }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          todosApi.util.updateQueryData("getTodos", undefined, (draft) => {
            const todo = draft.find((t) => t.id === id);
            if (todo) Object.assign(todo, patch);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
     // invalidatesTags: ["Todos"],
    }),

    // DELETE
    deleteTodo: builder.mutation<{ success: boolean; id: number }, number>({
      query: (id) => ({
        url: `todos/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          todosApi.util.updateQueryData("getTodos", undefined, (draft) => {
            const idx = draft.findIndex((t) => t.id === id);
            if (idx !== -1) draft.splice(idx, 1);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      //invalidatesTags: ["Todos"],
    }),
  }),
});

// Auto-generated hooks for the defined endpoints
export const {
  useGetTodosQuery,
  useAddTodoMutation,
  useUpdateTodoMutation,
  useDeleteTodoMutation,
} = todosApi;
