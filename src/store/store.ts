import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "@/store/features/usersSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      users: usersReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
