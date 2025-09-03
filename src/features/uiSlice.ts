import { createSlice, PayloadAction } from "@reduxjs/toolkit";

//typescript definition for UI state property name filter can be one of three string values
type UIState = {
  filter: "all" | "active" | "completed";
};

const initialState: UIState = { filter: "all" };

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<UIState["filter"]>) => {
      state.filter = action.payload;
    },
  },
});

//actions to change the filter state that are generated from the reducers to be stored in the Redux store
export const { setFilter } = uiSlice.actions;

//default export of the reducer function to be used in the Redux store
export default uiSlice.reducer;

// selectors
export const selectFilter = (state: any) => state.ui.filter;
