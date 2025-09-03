// Utility functions to load and save state to localStorage

// Function to load state from localStorage
export const loadState = () => {
  // Ensure this code only runs in the browser
  if (typeof window === "undefined") return undefined;
  try {
    // Retrieve the serialized state from localStorage either string or null
    const serialized = localStorage.getItem("reduxState");
    // checks if serialized is not null, then parse(return it back to an object) it back into an object and return it, otherwise return undefined
    return serialized ? JSON.parse(serialized) : undefined;
  } catch {
    return undefined;
  }
};

// Function to save state to localStorage
export const saveState = (state: any) => {
  if (typeof window === "undefined") return;
  try {
    // Only persist UI state, not API cache
    const stateToPersist = {
      ui: state.ui, // Keep filter preferences
      // Don't persist: todosApi cache
    };
    // Convert the state object to a JSON string and save it in localStorage under the key "reduxState"
    localStorage.setItem("reduxState", JSON.stringify(stateToPersist));
  } catch {}
};