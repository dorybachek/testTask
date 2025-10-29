import { Routes, Route, Navigate } from "react-router-dom";
import LoginForm from "./components/LoginForm/LoginForm";
import ItemsList from "./components/ItemsList/ItemsList";
import RequireAuth from "./routes/RequireAuth";
import ItemDetails from "./components/ItemDetails/ItemDetails";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route
        path="/items"
        element={
          <RequireAuth>
            <ItemsList />
          </RequireAuth>
        }
      />
      <Route
        path="/items/:id"
        element={
          <RequireAuth>
            <ItemDetails />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/items" replace />} />
    </Routes>
  );
}
