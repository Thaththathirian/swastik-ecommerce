import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import EmployeeActivity from "@/pages/employee/EmployeeActivity";
import EmployeeList from "@/pages/employee/EmployeeList";
import "./index.css";

declare global {
  interface Window {
    ERP_PAGE?: string;
  }
}

const erpPage = window.ERP_PAGE;

const root =
  erpPage === "employee_activity" ? <EmployeeActivity /> :
  erpPage === "employee_list"     ? <EmployeeList />     :
  <App />;

createRoot(document.getElementById("root")!).render(root);
