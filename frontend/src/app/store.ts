import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';
import { api } from './api';

const notice = createSlice({
  name: 'notice',
  initialState: { message: '' },
  reducers: {
    notify: (s, a: PayloadAction<string>) => { s.message = a.payload; },
  },
});
export const { notify } = notice.actions;

export const store = configureStore({
  reducer: { notice: notice.reducer, [api.reducerPath]: api.reducer },
  middleware: (d) => d().concat(api.middleware),
});
export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = () => useDispatch<typeof store.dispatch>();

export const errorText = (e: any): string => String(e?.data?.message ?? 'Cannot reach the API. Is the backend running?');
