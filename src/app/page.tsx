"use client";
import { useState } from "react";// React hook for local state management
import {
  useGetTodosQuery,
  useAddTodoMutation,
  useUpdateTodoMutation,
  useDeleteTodoMutation,
} from "@/features/api/todosApi";// RTKQ hooks for API interactions
import { useDispatch, useSelector } from "react-redux";
import { selectFilter, setFilter } from "../features/uiSlice";// Redux slice for UI state (filter) set filter creates an action to change the filter state.
import type { RootState } from "../store/store";

export default function Page() {
  const { data: todos = [], isLoading, isError } = useGetTodosQuery();// RTKQ hook to fetch todos from the API -are tou loading or is there an error.

  // RTKQ hooks for mutations
  const [addTodo] = useAddTodoMutation();//returns an array where the first element is the trigger function to call the mutation.
  const [updateTodo] = useUpdateTodoMutation();
  const [deleteTodo] = useDeleteTodoMutation();

  // creates an empty string state(title) for the new todo title setTitle is the function to update it
  const [title, setTitle] = useState("");

  // editing state
  const [editingId, setEditingId] = useState<number | null>(null);//id of the todo being edited, or null if none
  const [editingTitle, setEditingTitle] = useState("");//temporary title while editing

  // Redux state and dispatch
  const filter = useSelector((s: RootState) => selectFilter(s));//get the current filter state from Redux store
  const dispatch = useDispatch();//get the dispatch function to send actions to the Redux store

  // derived list that creates new array, shows based on filter state (all, active, completed)  
  const filtered = todos.filter((t) =>
    filter === "all" ? true : filter === "completed" ? t.completed : !t.completed
  );

  //Event handlers
      // Add
  const handleAdd = async () => {
    if (!title.trim()) return;
    // optimistic handled in onQueryStarted
    await addTodo({ title: title.trim() });
    setTitle("");
  };

    // Toggle (completed)   
  const handleToggle = async (id: number, current: boolean) => {
    await updateTodo({ id, completed: !current });
  };

    // Start Edit 
  const handleStartEdit = (id: number, currentTitle: string) => {
    setEditingId(id);
    setEditingTitle(currentTitle);
  };

    // Save Edit
  const handleSaveEdit = async () => {
    if (!editingTitle.trim() || editingId == null) {
      setEditingId(null);
      setEditingTitle("");
      return;
    }
    await updateTodo({ id: editingId, title: editingTitle.trim() });
    setEditingId(null);
    setEditingTitle("");
  };

    // Delete
  const handleDelete = async (id: number) => {
    await deleteTodo(id);
  };

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-4 font-sans bg-gray-50 rounded-lg shadow-lg">
      <h1 className="text-4xl font-bold text-gray-800 text-center pb-4" >Todo List </h1>

      {/* Add */}
      <div className="flex gap-2">
        <input
          className="border-b-2 border-blue-500 p-2 flex-1 focus:outline-none focus:border-black-500"
          placeholder="Add a new todo..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}//update title state on input change
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button className="px-4  bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 py-2 border" onClick={handleAdd}>
          Add
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2  items-center justify-center ">
        {(["all", "active", "completed"] as const).map((f) => (
          <button
            key={f}
            onClick={() => dispatch(setFilter(f))}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${filter === f ? "bg-blue-500 text-white shadow-sm" : ""}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading && <p>Loading…</p>}
      {isError && <p className="text-red-600">Failed to load todos.</p>}
        {filtered.length === 0 && !isLoading && <p className="text-gray-600 text-center">No todos.</p>}
        {/* Each todo item  the map function iterates over the filtered todos list and renders each one */}
      <ul className="space-y-2">
        {filtered.map((t) => (
          <li key={t.id} className="flex items-center justify-between bg-white border-b border-l-2 border-blue-100 p-2 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={t.completed}
                onChange={() => handleToggle(t.id, t.completed)}
                 className="accent-black"
              />
              {editingId === t.id ? (
                <input
                  className="border-b border-blue-400  p-1 focus:outline-none"
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveEdit()}
                  autoFocus
                />
              ) : (
                <span className={t.completed ? "line-through text-gray-500" : ""}>
                  {t.title}
                </span>
              )}
            </div>

            <div className="flex gap-2">
              {editingId === t.id ? (
                <button className="px-2 border" onClick={handleSaveEdit}>
                  Save
                </button>
              ) : (
                <button className="px-2 border text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors" onClick={() => handleStartEdit(t.id, t.title)}>
                  Edit
                </button>
              )}
              <button className="px-2 py-1 border rounded-sm text-grey-600
              hover:bg-red-400
              transition-colors
              hover:text-white"
               onClick={() => handleDelete(t.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
