import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import EmployeeActivity from "@/pages/employee/EmployeeActivity";
import "./index.css";

declare global {
  interface Window {
    ERP_PAGE?: string;
  }
}

const erpPage = window.ERP_PAGE;

createRoot(document.getElementById("root")!).render(
  erpPage === "employee_activity" ? <EmployeeActivity /> : <App />
);
